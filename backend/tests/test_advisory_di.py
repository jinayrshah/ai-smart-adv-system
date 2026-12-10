"""Advisory routes take their repositories through Depends, so tests can swap them."""

from fastapi.testclient import TestClient

from app.api.routes.advisory.deps import get_farmer_repo
from app.main import app


class NoFarms:
    def get_farm(self, farm_id):
        return None


def test_diagnostic_uses_injected_farmer_repo():
    app.dependency_overrides[get_farmer_repo] = lambda: NoFarms()
    try:
        r = TestClient(app).get("/api/advisory/diagnostic", params={"farm_id": 999})
        assert r.status_code == 404
    finally:
        app.dependency_overrides.pop(get_farmer_repo, None)
