"""
API endpoints for Agronomy Computation Engines (GDD, Water Deficit, Soil & Climate).
Architecture_Advisory.md §7, §8, §9, §9b.
"""

from datetime import date
import logging
import re
from typing import Any

from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile
from app.core.auth import assert_owner, optional_caller
from app.core.config import get_settings
from app.core.rate_limit import client_ip_from_request as client_ip
from app.core.speech import SpeechUnavailable, transcribe
from app.core.timeutil import today_ist
from app.data.advisory.query_repo import get_query_repo
from app.data.advisory.reference_repo import get_agronomy_repo
from app.data.farmer.repository import FarmerRepository
from app.data.locations.grid import snap_to_grid
from app.data.weather.repository import WeatherRepository
from app.data.weather.service import WeatherService
from app.data.mandi.repository import MandiRepository
from app.domain.advisory.alerts import build_alerts
from app.domain.advisory.climate_suitability_engine import check_climate_suitability
from app.domain.advisory.context import UnsupportedCropError, assemble_advisory_context
from app.domain.advisory.disease_detector import get_disease_detector
from app.domain.advisory.generator import generate_advisory_response
from app.domain.advisory.growth_stage_engine import current_growth_stage
from app.domain.advisory.ratelimit import SlidingWindowRateLimiter, advisory_rate_limiter
from app.domain.advisory.schemes import answer_scheme_query, get_all_schemes
from app.domain.advisory.soil_suitability_engine import check_soil_suitability
from app.domain.advisory.water_requirement_engine import calculate_irrigation_need
from app.domain.advisory.retrieve import retrieve
from app.schemas.advisory import (
    AdvisoryAskRequest,
    AdvisoryAskResponse,
    AdvisoryFeedbackRequest,
    AdvisoryFeedbackResponse,
    AgronomyDiagnosticResponse,
    ClimateVerdict,
    CropStageNorm,
    DiseaseCheckResponse,
    GovernmentScheme,
    IrrigationAdvice,
    SchemeAskRequest,
    SchemeAskResponse,
    SoilCheckRequest,
    SoilFlag,
    StageResult,
)
from app.schemas.rag import RetrievalRequest, RetrievedChunk

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/advisory", tags=["Advisory Engines"])

weather_service = WeatherService()
weather_repo = WeatherRepository()
agronomy_repo = get_agronomy_repo()
farmer_repo = FarmerRepository()
query_repo = get_query_repo()
disease_detector = get_disease_detector()


def _assert_farm_owner(caller: UUID | None, farm_id: int) -> None:
    farm = farmer_repo.get_farm(farm_id)
    if farm is None:
        assert_owner(caller, None)  # still require sign-in when auth is on
        return
    assert_owner(caller, getattr(farm, "farmer_id", None))


@router.get("/crops", response_model=list[str])
def list_crops():
    """Return all supported agronomic deep-advisory crops."""
    return agronomy_repo.get_supported_crops()


@router.get("/crops/{crop}/stages", response_model=list[CropStageNorm])
def get_crop_stages(crop: str):
    """Return stage norms, GDD thresholds, and fallback days for a given crop."""
    try:
        return agronomy_repo.get_stages(crop)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.get("/stage", response_model=StageResult)
def compute_growth_stage(
    crop: str = Query(..., description="Crop name (e.g. Wheat, Rice, Cotton)"),
    sowing_date: str = Query(..., description="Sowing date (YYYY-MM-DD)"),
    lat: float | None = Query(None, description="Farm latitude"),
    lon: float | None = Query(None, description="Farm longitude"),
    as_of: str | None = Query(None, description="Calculation reference date (YYYY-MM-DD)"),
):
    """
    Compute current physiological growth stage using cumulative GDD over weather history.
    Degrades gracefully to calendar fallback if weather history is incomplete.
    """
    try:
        s_date = date.fromisoformat(sowing_date)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid sowing_date format. Use YYYY-MM-DD.")

    try:
        calc_as_of = date.fromisoformat(as_of) if as_of else today_ist()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid as_of format. Use YYYY-MM-DD.")
    if s_date > calc_as_of:
        raise HTTPException(status_code=400, detail="sowing_date is after the calculation date.")

    weather_history: list[dict[str, Any]] = []
    if lat is not None and lon is not None:
        grid_key = snap_to_grid(lat, lon).grid_key
        weather_service.ensure_grid_weather(grid_key, lat, lon)
        try:
            weather_history = weather_service.get_history_rows(grid_key, lat, lon, s_date, calc_as_of)
        except Exception as exc:
            logger.info(f"History backfill unavailable: {exc}")
            weather_history = weather_repo.get_fused_range(grid_key, s_date, calc_as_of)

    try:
        return current_growth_stage(
            crop=crop,
            sowing_date=s_date,
            weather_history=weather_history,
            as_of=calc_as_of,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.get("/water", response_model=IrrigationAdvice)
def compute_irrigation(
    crop: str = Query(..., description="Crop name"),
    stage_name: str = Query(..., description="Growth stage name"),
    lat: float | None = Query(None, description="Latitude"),
    lon: float | None = Query(None, description="Longitude"),
):
    """
    Compute crop evapotranspiration (ETc) and 7-day irrigation deficit.
    """
    eff_lat = lat if lat is not None else 20.0
    eff_lon = lon if lon is not None else 73.8

    try:
        weather_sum = weather_service.get_summary(lat=eff_lat, lon=eff_lon).model_dump()
        return calculate_irrigation_need(crop=crop, stage_name=stage_name, weather_summary=weather_sum)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/soil", response_model=list[SoilFlag])
def check_soil(payload: SoilCheckRequest):
    """
    Evaluate soil texture and Soil Health Card parameters against crop requirements.
    """
    try:
        soil_npk = {
            "n": payload.shc_n,
            "p": payload.shc_p,
            "k": payload.shc_k,
            "ph": payload.shc_ph,
        }
        return check_soil_suitability(
            crop=payload.crop,
            soil_type=payload.soil_type,
            soil_npk=soil_npk,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.get("/crop-suitability")
def crop_suitability(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    soil_type: str | None = Query(None),
    soil_ph: float | None = Query(None, ge=0, le=14),
    irrigation: str | None = Query(None),
    season: str | None = Query(None, pattern="^(kharif|rabi|zaid)$"),
) -> dict[str, Any]:
    """Which supported crops suit this field, per season, with the reason for each verdict."""
    from app.data.soil.soilgrids import soil_estimate
    from app.domain.advisory.crop_suitability import assess, load_normals

    normals, period = load_normals(lat, lon)
    est = soil_estimate(lat, lon) if soil_ph is None else None
    ph_source = None
    if est and est.get("ph") is not None:
        soil_ph, ph_source = est["ph"], est["source"]
    return {
        "soil_estimate": est,
        "soil_ph_source": ph_source or ("farmer" if soil_ph is not None else None),
        "as_of": today_ist().isoformat(),
        "grid_key": snap_to_grid(lat, lon).grid_key,
        "climate_normals": {"period": period, "source": "Open-Meteo ERA5-Land monthly normals"} if normals else None,
        "crops": assess(normals, soil_type=soil_type, soil_ph=soil_ph, irrigation=irrigation, season=season, ph_source=ph_source),
        "note": "Broad guidance from climate normals and crop references; check local varieties with your KVK.",
    }


@router.get("/agromet-bulletin")
def agromet_bulletin(district: str = Query(..., min_length=2), crop: str | None = Query(None)) -> dict[str, Any]:
    """Latest IMD district agromet advisory on file (ingested by jobs/ingest_imd_agromet.py)."""
    from app.data.advisory.rag_repo import get_rag_repo

    found = get_rag_repo().latest_district_document("agromet_advisory", district)
    if not found:
        raise HTTPException(status_code=404, detail=f"No IMD agromet bulletin on file for {district} yet.")
    doc, chunks = found
    c = (crop or "").lower()
    texts = [re.sub(r"^IMD agromet advisory for .*? issued \d{4}-\d{2}-\d{2}\.\s*", "", ch["chunk_text"]) for ch in chunks]
    ranked = sorted(texts, key=lambda t: 0 if c and c in t.lower() else 1)
    return {"title": doc.get("title"), "district": doc.get("district"), "published_on": doc.get("published_on"),
            "source_url": doc.get("source_url"), "passages": ranked[:4]}


@router.get("/soil-estimate")
def soil_estimate_endpoint(lat: float = Query(..., ge=-90, le=90), lon: float = Query(..., ge=-180, le=180)) -> dict[str, Any]:
    """Modelled soil properties for a field (SoilGrids) when there is no Soil Health Card."""
    from app.data.soil.soilgrids import soil_estimate

    est = soil_estimate(lat, lon)
    if est is None:
        raise HTTPException(status_code=502, detail="Soil map is unavailable for this location right now.")
    return est


@router.get("/climate", response_model=ClimateVerdict)
def check_climate(
    crop: str = Query(..., description="Crop name"),
    stage_name: str | None = Query(None, description="Growth stage name"),
    temp_c: float | None = Query(None, description="Ambient or IoT temperature (°C)"),
    humidity_pct: float | None = Query(None, description="Relative humidity (%)"),
    lat: float | None = Query(None, description="Farm latitude"),
    lon: float | None = Query(None, description="Farm longitude"),
):
    """
    Evaluate temperature & humidity suitability against crop thermal tolerances.
    """
    obs_temp = temp_c
    obs_hum = humidity_pct
    reading_src = "manual_input" if temp_c is not None else "weather_forecast"

    if obs_temp is None:
        eff_lat = lat if lat is not None else 20.0
        eff_lon = lon if lon is not None else 73.8
        w_sum = weather_service.get_summary(lat=eff_lat, lon=eff_lon)
        if w_sum.current and w_sum.current.temp_c is not None:
            obs_temp = w_sum.current.temp_c
            obs_hum = w_sum.current.rh_pct
        else:
            raise HTTPException(
                status_code=503,
                detail="No current temperature is available for this location; pass temp_c to check manually.",
            )

    try:
        return check_climate_suitability(
            crop=crop,
            stage_name=stage_name,
            observed_temp_c=obs_temp,
            observed_humidity_pct=obs_hum,
            reading_source=reading_src,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.get("/diagnostic", response_model=AgronomyDiagnosticResponse)
def get_farm_diagnostic(
    farm_id: int = Query(..., description="Farm ID"),
    crop_id: int | None = Query(None, description="Optional specific farm crop ID"),
    caller: UUID | None = Depends(optional_caller),
):
    """
    Complete 4-engine agronomic diagnostic for an onboarded farm and its active crop:
    growth stage (GDD), FAO-56 water balance, soil health and climate fit.
    """
    farm = farmer_repo.get_farm(farm_id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found.")
    assert_owner(caller, getattr(farm, "farmer_id", None))

    crops = farmer_repo.get_crops(farm_id, status="active") or farmer_repo.get_crops(farm_id)
    if not crops:
        raise HTTPException(status_code=400, detail="No active crops registered for this farm.")
    selected = next((c for c in crops if crop_id is not None and c.id == crop_id), None) or crops[0]

    today = today_ist()
    s_date = selected.sowing_date
    if s_date is None:
        # Planning stage: assume sown 35 days ago as a working estimate
        from datetime import timedelta
        s_date = today - timedelta(days=35)
    elif s_date > today:
        raise HTTPException(status_code=400, detail="Sowing date is in the future.")
    crop_name = selected.crop

    lat, lon = float(farm.lat), float(farm.lon)
    grid_key = farm.grid_key or snap_to_grid(lat, lon).grid_key

    weather_service.ensure_grid_weather(grid_key, lat, lon)
    w_sum = weather_service.get_summary(lat=lat, lon=lon)
    try:
        w_history = weather_service.get_history_rows(grid_key, lat, lon, s_date, today)
    except Exception as exc:
        logger.info(f"History backfill unavailable: {exc}")
        w_history = weather_repo.get_fused_range(grid_key, s_date, today)
    events = [e.model_dump() for e in farmer_repo.get_irrigation_events(farm_id, since=s_date)]

    # Climate: current observation, else today's fused mean; never an assumed value.
    temp = w_sum.current.temp_c if w_sum.current else None
    hum = w_sum.current.rh_pct if w_sum.current else None
    if temp is None:
        today_row = next((d for d in w_sum.days if d.phase == "today"), None)
        if today_row and today_row.tmax_c is not None and today_row.tmin_c is not None:
            temp = (today_row.tmax_c + today_row.tmin_c) / 2.0
            hum = hum if hum is not None else today_row.rh_mean_pct

    if agronomy_repo.has_crop(crop_name):
        stage_res = current_growth_stage(crop=crop_name, sowing_date=s_date, weather_history=w_history, as_of=today)
        irrigation_res = calculate_irrigation_need(
            crop=crop_name,
            stage_name=stage_res.stage_name,
            weather_summary=w_sum.model_dump(),
            history_rows=w_history,
            sowing_date=s_date,
            as_of=today,
            soil_type=farm.soil_type,
            irrigation_type=farm.irrigation_type,
            irrigation_events=events,
        )
        soil_flags = check_soil_suitability(crop=crop_name, soil_type=farm.soil_type, soil_npk=farm.soil_npk or {})
        climate_res = None
        if temp is not None:
            climate_res = check_climate_suitability(
                crop=crop_name,
                stage_name=stage_res.stage_name,
                observed_temp_c=temp,
                observed_humidity_pct=hum,
                reading_source="weather_forecast",
            )
    else:
        days = (today - s_date).days
        stage_res = StageResult(
            crop=crop_name,
            stage_name="Vegetative / Active Growth",
            stage_order=1,
            cumulative_gdd=None,
            days_since_sowing=days,
            method="calendar_fallback",
            source="General Agronomy Calendar",
            next_stage_name="Reproductive / Flowering",
            weather_coverage_pct=None,
            imputed_days=0,
            stage_progress_pct=None,
        )
        cur_t = float(temp) if temp is not None else 28.0
        etc_today = round(max(0.5, cur_t * 0.15), 1)
        etc_7d = round(etc_today * 7.0, 1)
        metrics = getattr(w_sum, "metrics", None)
        rain_7d = float(metrics.rain_7d_mm if metrics and hasattr(metrics, "rain_7d_mm") else 0.0)
        deficit = round(max(0.0, etc_7d - rain_7d), 1)
        irrigation_res = IrrigationAdvice(
            crop=crop_name,
            stage_name=stage_res.stage_name,
            kc=0.95,
            etc_today_mm=etc_today,
            etc_7d_mm=etc_7d,
            rain_7d_mm=rain_7d,
            deficit_mm=deficit,
            recommendation=f"Recent evapotranspiration ({etc_7d} mm) vs rainfall ({rain_7d} mm). Maintain adequate soil moisture." if deficit > 10 else "Adequate moisture level observed.",
            confidence="medium",
            source="FAO-56 General Evapotranspiration Guidelines",
            method="7day_deficit",
            data_available=True,
            action="irrigate_now" if deficit > 20 else "monitor",
        )
        soil_flags = []
        climate_res = None

    try:
        price_rows = MandiRepository().get_latest_prices(commodity=crop_name, state=getattr(farm, "state", None) or None, limit=300)
    except Exception as exc:
        logger.info(f"Prices unavailable for alerts: {exc}")
        price_rows = []
    alerts = build_alerts(w_sum.days, crop_name, stage_res.stage_name, today,
                          price_rows=price_rows, district=getattr(farm, "district", None))

    return AgronomyDiagnosticResponse(
        alerts=alerts,
        crop=crop_name,
        farm_id=str(farm.id),
        farm_name=farm.name,
        sowing_date=s_date.isoformat(),
        as_of=today.isoformat(),
        stage=stage_res,
        irrigation=irrigation_res,
        soil_flags=soil_flags,
        climate=climate_res,
        irrigation_events_logged=len(events),
    )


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


@router.get("/schemes", response_model=list[RetrievedChunk])
def search_government_schemes(
    query: str = Query("agricultural loan insurance subsidy welfare", description="Scheme topic or question"),
    top_k: int = Query(6, description="Max results to return"),
):
    """
    Search national agricultural government schemes (PM-KISAN, PMFBY, KCC, SHC, AIF, PKVY).
    Architecture §16.
    """
    return retrieve(
        query=query,
        crop=None,
        doc_types=["govt_scheme"],
        top_k=top_k,
    )


@router.get("/schemes/catalog", response_model=list[GovernmentScheme])
def list_government_schemes(
    query: str | None = Query(None, description="Optional search term"),
    category: str | None = Query(None, description="Optional category filter"),
):
    """
    List structured national agricultural welfare schemes with eligibility, benefits, and portals.
    Architecture §16.
    """
    return get_all_schemes(query=query, category=category)


@router.post("/schemes/ask", response_model=SchemeAskResponse)
def ask_government_scheme(payload: SchemeAskRequest):
    """
    RAG-grounded answering for farmer welfare and government subsidy queries.
    Architecture §16.
    """
    return answer_scheme_query(
        query=payload.query,
        scheme_code=payload.scheme_code,
        language=payload.language,
    )


def _retrieval_query(payload: AdvisoryAskRequest) -> str:
    """Short follow-ups ("and for the next stage?") are searched together with the farmer's previous question."""
    prev = next((t.text for t in reversed(payload.history) if t.role == "user"), None)
    if prev and len(payload.query.split()) <= 8:
        return f"{prev.strip()[:300]} {payload.query}"
    return payload.query


@router.post("/ask", response_model=AdvisoryAskResponse)
def ask_crop_advisory(
    payload: AdvisoryAskRequest,
    request: Request,
    caller: UUID | None = Depends(optional_caller),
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
        _assert_farm_owner(caller, payload.farm_id)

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
    try:
        ctx = assemble_advisory_context(
            query=retrieval_query,
            farm_id=payload.farm_id,
            crop=payload.crop,
            farmer_id=payload.farmer_id,
            language=payload.language,
            sowing_date_str=payload.sowing_date,
            soil_type_str=payload.soil_type,
            lat=payload.lat,
            lon=payload.lon,
            disease_label=payload.disease_label,
            weather_service=weather_service,
            weather_repo=weather_repo,
            farmer_repo=farmer_repo,
        )
    except UnsupportedCropError as exc:
        # Graceful fallback: retry without the specific crop so the LLM can still answer
        logger.info(f"Unsupported crop '{exc.crop}'; retrying without crop parameter")
        try:
            ctx = assemble_advisory_context(
                query=retrieval_query,
                farm_id=payload.farm_id,
                crop=None,  # Drop the unsupported crop
                farmer_id=payload.farmer_id,
                language=payload.language,
                sowing_date_str=payload.sowing_date,
                soil_type_str=payload.soil_type,
                lat=payload.lat,
                lon=payload.lon,
                disease_label=payload.disease_label,
                weather_service=weather_service,
                weather_repo=weather_repo,
                farmer_repo=farmer_repo,
            )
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


@router.post("/disease-check", response_model=DiseaseCheckResponse)
async def check_crop_disease(
    file: UploadFile = File(..., description="Uploaded leaf photograph (JPEG/PNG/WebP)"),
    crop: str | None = Form(None, description="Optional crop hint (e.g. Tomato, Wheat, Maize)"),
    farm_id: int | None = Form(None, description="Optional farm ID to retrieve registered crop"),
    caller: UUID | None = Depends(optional_caller),
):
    """
    Analyzes crop leaf photo for disease identification and automatically retrieves
    verified scientific treatments from ICAR and State Agricultural University guides.
    Architecture §11, §14.
    """
    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="Upload a photo (JPEG, PNG or WebP).")
    if farm_id is not None:
        _assert_farm_owner(caller, farm_id)
    if farm_id is not None and not crop:
        farm_crops = farmer_repo.get_crops(farm_id)
        if farm_crops:
            crop = farm_crops[0].crop

    max_bytes = get_settings().DISEASE_MAX_UPLOAD_BYTES
    content = await file.read(max_bytes + 1)
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail=f"Photo is too large (max {max_bytes // (1024 * 1024)} MB).")
    if not content or len(content) < 100:
        raise HTTPException(status_code=400, detail="Invalid or empty image file uploaded.")

    try:
        return disease_detector.diagnose(image_bytes=content, crop=crop)
    except Exception as exc:
        logger.error(f"Disease detection failed: {exc}")
        raise HTTPException(status_code=400, detail="Could not read this photo. Try another JPEG or PNG image.")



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
