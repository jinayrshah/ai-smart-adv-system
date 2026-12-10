"""Leaf photo check."""

import logging

from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from app.core.auth import optional_caller
from app.core.config import get_settings
from app.data.farmer.repository import FarmerRepository
from app.domain.advisory.disease_detector import get_disease_detector
from app.schemas.advisory import (
    DiseaseCheckResponse,
)
from app.api.routes.advisory.deps import (
    DiseaseDetector, assert_farm_owner,
    get_farmer_repo,
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/disease-check", response_model=DiseaseCheckResponse)
async def check_crop_disease(
    file: UploadFile = File(..., description="Uploaded leaf photograph (JPEG/PNG/WebP)"),
    crop: str | None = Form(None, description="Optional crop hint (e.g. Tomato, Wheat, Maize)"),
    farm_id: int | None = Form(None, description="Optional farm ID to retrieve registered crop"),
    caller: UUID | None = Depends(optional_caller),
    farmer_repo: FarmerRepository = Depends(get_farmer_repo),
    disease_detector: DiseaseDetector = Depends(get_disease_detector),
):
    """
    Analyzes crop leaf photo for disease identification and automatically retrieves
    verified scientific treatments from ICAR and State Agricultural University guides.
    Architecture §11, §14.
    """
    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="Upload a photo (JPEG, PNG or WebP).")
    if farm_id is not None:
        assert_farm_owner(farmer_repo, caller, farm_id)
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
