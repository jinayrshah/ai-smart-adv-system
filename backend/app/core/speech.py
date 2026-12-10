"""
Speech-to-text for voice questions, using Groq's hosted Whisper (whisper-large-v3),
which handles Hindi, Marathi, Gujarati, Kannada, Telugu and English.
Uses the same GROQ_API_KEY(S) as answer generation; no extra service to sign up for.
"""

import logging

import httpx

from app.core.config import get_settings

logger = logging.getLogger(__name__)

GROQ_TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
WHISPER_MODEL = "whisper-large-v3"
SUPPORTED_LANGUAGES = {"en", "hi", "mr", "gu", "kn", "te"}


class SpeechUnavailable(RuntimeError):
    """No key configured, or every key failed."""


def transcribe(audio: bytes, filename: str, content_type: str, language: str | None = None) -> str:
    keys = get_settings().groq_api_keys
    if not keys:
        raise SpeechUnavailable("Voice input needs GROQ_API_KEY on the server.")
    lang = (language or "").split("-")[0].lower()
    data = {"model": WHISPER_MODEL, "response_format": "json", "temperature": "0"}
    if lang in SUPPORTED_LANGUAGES:
        data["language"] = lang
    last = ""
    for key in keys:
        try:
            with httpx.Client(timeout=30.0) as client:
                r = client.post(GROQ_TRANSCRIBE_URL, headers={"Authorization": f"Bearer {key}"},
                                data=data, files={"file": (filename, audio, content_type)})
        except (httpx.TimeoutException, httpx.ConnectError) as exc:
            last = str(exc)
            continue
        if r.status_code == 200:
            return (r.json().get("text") or "").strip()
        last = f"{r.status_code} {r.text[:200]}"
        if r.status_code not in (401, 403, 429) and r.status_code < 500:
            break  # a bad file will fail with every key
    logger.warning(f"Transcription failed: {last}")
    raise SpeechUnavailable("Could not convert the recording to text.")
