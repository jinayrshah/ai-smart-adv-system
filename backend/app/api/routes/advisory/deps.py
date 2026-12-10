"""Shared dependencies for the advisory routes (injected with FastAPI `Depends`, so tests
can swap any of them with `app.dependency_overrides`)."""

from functools import lru_cache
from uuid import UUID

from app.core.auth import assert_owner
from app.data.advisory.query_repo import AdvisoryQueryRepository as QueryRepository, get_query_repo  # noqa: F401  (re-exported)
from app.data.advisory.reference_repo import AgronomyReferenceRepository, get_agronomy_repo  # noqa: F401
from app.data.farmer.repository import FarmerRepository
from app.data.weather.repository import WeatherRepository
from app.data.weather.service import WeatherService
from app.domain.advisory.disease_detector import DiseaseDetector, get_disease_detector  # noqa: F401


@lru_cache
def get_weather_service() -> WeatherService:
    return WeatherService()


@lru_cache
def get_weather_repo() -> WeatherRepository:
    return WeatherRepository()


@lru_cache
def get_farmer_repo() -> FarmerRepository:
    return FarmerRepository()


def assert_farm_owner(farmer_repo: FarmerRepository, caller: UUID | None, farm_id: int) -> None:
    """A named farm must belong to the signed-in caller (sign-in is still required when
    the farm does not exist, so ids cannot be probed)."""
    farm = farmer_repo.get_farm(farm_id)
    if farm is None:
        assert_owner(caller, None)
        return
    assert_owner(caller, getattr(farm, "farmer_id", None))
