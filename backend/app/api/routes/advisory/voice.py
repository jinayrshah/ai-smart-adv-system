"""Spoken questions to text."""

import logging

from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from app.core.auth import optional_caller
from app.core.rate_limit import client_ip_from_request as client_ip
from app.core.speech import SpeechUnavailable, transcribe
from app.domain.advisory.ratelimit import SlidingWindowRateLimiter

logger = logging.getLogger(__name__)

router = APIRouter()


_voice_limiter = SlidingWindowRateLimiter(max_requests=20, window_seconds=60)


MAX_AUDIO_BYTES = 4 * 1024 * 1024  # about 2 minutes of compressed speech; Vercel caps bodies at 4.5 MB


@router.post("/transcribe")
async def transcribe_voice_question(
    request: Request,
    file: UploadFile = File(..., description="Recorded voice question (webm/ogg/mp4/wav)"),
    language: str | None = Form(None, description="App language code, e.g. hi, mr, gu"),
    caller: UUID | None = Depends(optional_caller),
):
    """Turns a spoken question into text so the farmer can check it before sending."""
    allowed, _, retry_after = _voice_limiter.is_allowed(str(caller) if caller else f"ip_{client_ip(request)}")
    if not allowed:
        raise HTTPException(status_code=429, detail=f"Too many recordings. Please retry in {retry_after} seconds.")
    ctype = (file.content_type or "").split(";")[0]
    if ctype and not (ctype.startswith("audio/") or ctype == "video/webm"):
        raise HTTPException(status_code=415, detail="Send an audio recording.")
    audio = await file.read(MAX_AUDIO_BYTES + 1)
    if len(audio) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Recording is too long. Keep it under 2 minutes.")
    if len(audio) < 500:
        raise HTTPException(status_code=400, detail="Recording is empty. Hold the mic and speak.")
    try:
        text = transcribe(audio, file.filename or "question.webm", ctype or "audio/webm", language)
    except SpeechUnavailable as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    if not text:
        raise HTTPException(status_code=422, detail="Could not hear any words. Please try again closer to the phone.")
    return {"text": text}
