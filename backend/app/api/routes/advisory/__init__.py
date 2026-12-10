"""
Advisory API (/api/advisory): agronomy engines, the advisor, schemes, leaf photos and voice.
Architecture_Advisory.md §7-§14. Split by area; shared dependencies live in `deps.py`.
"""

from fastapi import APIRouter

from app.api.routes.advisory import agronomy, ask, disease, schemes, voice
from app.api.routes.advisory.ask import _retrieval_query  # noqa: F401  (used by tests)

router = APIRouter(prefix="/api/advisory", tags=["Advisory Engines"])
for _module in (agronomy, ask, schemes, disease, voice):
    router.include_router(_module.router)
