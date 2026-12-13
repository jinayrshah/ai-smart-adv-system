"""Agronomy engines: crops, growth stage, water, soil, climate, crop fit and the farm diagnostic."""

from concurrent.futures import ThreadPoolExecutor
from datetime import date
import logging
import re
from typing import Any

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.auth import assert_owner, optional_caller
from app.core.timeutil import today_ist
from app.data.advisory.reference_repo import get_agronomy_repo
from app.data.farmer.repository import FarmerRepository
from app.data.locations.grid import snap_to_grid
from app.data.weather.repository import WeatherRepository
from app.data.weather.service import WeatherService
from app.data.mandi.repository import MandiRepository
from app.domain.advisory.alerts import build_alerts
from app.domain.advisory.climate_suitability_engine import check_climate_suitability
from app.domain.advisory.growth_stage_engine import current_growth_stage
from app.domain.advisory.soil_suitability_engine import check_soil_suitability
from app.domain.advisory.water_requirement_engine import calculate_irrigation_need
from app.schemas.advisory import (
    AgronomyDiagnosticResponse,
    ClimateVerdict,
    CropStageNorm,
    IrrigationAdvice,
    SoilCheckRequest,
    SoilFlag,
    StageResult,
)
from app.api.routes.advisory.deps import (
    AgronomyReferenceRepository, get_farmer_repo, get_weather_repo, get_weather_service,
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/crops", response_model=list[str])
def list_crops(
    agronomy_repo: AgronomyReferenceRepository = Depends(get_agronomy_repo),
):
    """Return all supported agronomic deep-advisory crops."""
    return agronomy_repo.get_supported_crops()


@router.get("/crops/{crop}/stages", response_model=list[CropStageNorm])
def get_crop_stages(crop: str,
    agronomy_repo: AgronomyReferenceRepository = Depends(get_agronomy_repo),
):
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
    weather_service: WeatherService = Depends(get_weather_service),
    weather_repo: WeatherRepository = Depends(get_weather_repo),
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
    weather_service: WeatherService = Depends(get_weather_service),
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

    # Climate normals and the soil map are separate slow services: fetch them at the same time.
    with ThreadPoolExecutor(max_workers=2) as pool:
        normals_job = pool.submit(load_normals, lat, lon)
        soil_job = pool.submit(soil_estimate, lat, lon) if soil_ph is None else None
        normals, period = normals_job.result()
        est = soil_job.result() if soil_job else None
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
    weather_service: WeatherService = Depends(get_weather_service),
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
    weather_service: WeatherService = Depends(get_weather_service),
    weather_repo: WeatherRepository = Depends(get_weather_repo),
    agronomy_repo: AgronomyReferenceRepository = Depends(get_agronomy_repo),
    farmer_repo: FarmerRepository = Depends(get_farmer_repo),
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
