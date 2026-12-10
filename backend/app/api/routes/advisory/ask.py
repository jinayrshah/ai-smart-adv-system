"""The advisor: knowledge retrieval, grounded answers and answer feedback."""

import logging

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request
from app.core.auth import assert_owner, optional_caller
from app.core.rate_limit import client_ip_from_request as client_ip
from app.data.advisory.query_repo import get_query_repo
from app.data.farmer.repository import FarmerRepository
from app.data.weather.repository import WeatherRepository
from app.data.weather.service import WeatherService
from app.domain.advisory.context import UnsupportedCropError, assemble_advisory_context
from app.domain.advisory.generator import generate_advisory_response
from app.domain.advisory.ratelimit import advisory_rate_limiter
from app.domain.advisory.retrieve import retrieve
from app.schemas.advisory import (
    AdvisoryAskRequest,
    AdvisoryAskResponse,
    AdvisoryFeedbackRequest,
    AdvisoryFeedbackResponse,
)
from app.schemas.rag import RetrievalRequest, RetrievedChunk
from app.api.routes.advisory.deps import (
    QueryRepository, assert_farm_owner,
    get_farmer_repo, get_weather_repo, get_weather_service,
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/retrieve", response_model=list[RetrievedChunk])
def retrieve_knowledge_chunks(payload: RetrievalRequest):
    """
    RAG semantic search: matches query embedding against ICAR & agronomy knowledge chunks.
    Architecture §10.3.
    """
    return retrieve(
        query=payload.query,
        crop=payload.crop,
        stage_name=payload.stage_name,
        disease_label=payload.disease_label,
        doc_types=payload.doc_types,
        top_k=payload.top_k,
    )


def _retrieval_query(payload: AdvisoryAskRequest) -> str:
    """Short follow-ups ("and for the next stage?") are searched together with the farmer's previous question."""
    prev = next((t.text for t in reversed(payload.history) if t.role == "user"), None)
    if prev and len(payload.query.split()) <= 8:
        return f"{prev.strip()[:300]} {payload.query}"
    return payload.query


def _build_context(payload: AdvisoryAskRequest, retrieval_query: str, crop: str | None, **deps):
    return assemble_advisory_context(
        query=retrieval_query,
        farm_id=payload.farm_id,
        crop=crop,
        farmer_id=payload.farmer_id,
        language=payload.language,
        sowing_date_str=payload.sowing_date,
        soil_type_str=payload.soil_type,
        lat=payload.lat,
        lon=payload.lon,
        disease_label=payload.disease_label,
        **deps,
    )


@router.post("/ask", response_model=AdvisoryAskResponse)
def ask_crop_advisory(
    payload: AdvisoryAskRequest,
    request: Request,
    caller: UUID | None = Depends(optional_caller),
    weather_service: WeatherService = Depends(get_weather_service),
    weather_repo: WeatherRepository = Depends(get_weather_repo),
    farmer_repo: FarmerRepository = Depends(get_farmer_repo),
    query_repo: QueryRepository = Depends(get_query_repo),
):
    """
    Main Personalized Advisory pipeline:
    Assembles AdvisoryContext (profile, weather history, GDD stage, ETc deficit, soil & climate),
    executes RAG retrieval, invokes grounded generation, performs safety audit, and logs query.
    Architecture §4, §12, §14.
    """
    # A named farm or farmer must belong to the signed-in caller.
    if payload.farmer_id:
        assert_owner(caller, payload.farmer_id, "profile")
    if payload.farm_id is not None:
        assert_farm_owner(farmer_repo, caller, payload.farm_id)

    # Rate limit check per farmer / farm / anonymous caller (Architecture §18, Phase 7)
    # Anonymous callers are keyed by client IP — a single shared "anonymous" bucket let
    # one visitor exhaust the quota for every other logged-out user.
    rate_key = payload.farmer_id or (
        f"farm_{payload.farm_id}" if payload.farm_id else f"ip_{client_ip(request)}"
    )
    allowed, remaining, retry_after = advisory_rate_limiter.is_allowed(rate_key)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Too many advisory requests. Please retry in {retry_after} seconds.",
        )

    retrieval_query = _retrieval_query(payload)
    deps = dict(weather_service=weather_service, weather_repo=weather_repo, farmer_repo=farmer_repo)
    try:
        ctx = _build_context(payload, retrieval_query, payload.crop, **deps)
    except UnsupportedCropError as exc:
        # The engines don't know this crop; still answer, without crop-specific numbers.
        logger.info(f"Unsupported crop '{exc.crop}'; retrying without crop parameter")
        try:
            ctx = _build_context(payload, retrieval_query, None, **deps)
        except Exception as inner_exc:
            logger.error(f"Advisory context assembly failed on retry: {inner_exc}")
            raise HTTPException(status_code=503, detail=f"Advisory temporarily unavailable ({type(inner_exc).__name__})")

    # Generate response
    try:
        response = generate_advisory_response(
            ctx=ctx,
            user_query=payload.query,
            query_id=0,
            history=payload.history,
        )
    except Exception as exc:
        logger.error(f"Advisory generation failed: {exc}")
        raise HTTPException(
            status_code=503,
            detail=f"Advisory generation temporarily unavailable. Please try again in a few seconds. ({type(exc).__name__})",
        )

    # Persist auditable snapshot in advisory_queries (§13)
    try:
        logged_id = query_repo.log_query(
            user_query=payload.query,
            context_snapshot=ctx.to_snapshot(),
            response_text=response.response,
            retrieved_chunk_ids=response.retrieved_chunk_ids,
            confidence=response.confidence,
            farmer_id=ctx.farmer_id,
            farm_id=ctx.farm_id,
        )
        response.id = logged_id
    except Exception as exc:
        logger.warning(f"Failed to persist advisory query log: {exc}")
        # Non-fatal: return the response even if logging fails
    return response


@router.post("/queries/{query_id}/feedback", response_model=AdvisoryFeedbackResponse)
def record_query_feedback(
    query_id: int,
    payload: AdvisoryFeedbackRequest,
    caller: UUID | None = Depends(optional_caller),
    query_repo: QueryRepository = Depends(get_query_repo),
):
    """
    Records farmer feedback (+1 thumbs-up, -1 thumbs-down) for an advisory response.
    Architecture §2 idea 3, §14.
    """
    val = payload.feedback
    if val is None and payload.up is not None:
        val = 1 if payload.up else -1
    if val not in (1, -1):
        raise HTTPException(status_code=400, detail="Feedback must be 1 (thumbs-up) or -1 (thumbs-down).")

    if caller is not None:
        row = query_repo.get_query(query_id)
        if row is None:
            raise HTTPException(status_code=404, detail="Answer not found.")
        assert_owner(caller, row.get("farmer_id"), "answer")

    success = query_repo.record_feedback(query_id=query_id, feedback=val)
    if not success:
        logger.warning(f"Failed to record feedback for query_id {query_id}")

    return AdvisoryFeedbackResponse(id=query_id, feedback=val, status="recorded")
