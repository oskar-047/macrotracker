from datetime import date
from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.session_deps import get_user_id_by_token
from src.api.deps.weight_deps import get_weight_service
from src.domain.errors import EntityNotFoundError
from src.domain.models.weight_model import (
    Weight,
    WeightCreateIn,
    WeightFilters,
    WeightListOut,
)
from src.services.weight_service import WeightService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def weight() -> Weight:
    return Weight(
        id=10,
        date=date(2026, 9, 17),
        weight=Decimal("80.5"),
    )


@pytest.fixture(autouse=True)
def authenticated_user(request: pytest.FixtureRequest, app: FastAPI) -> None:
    if request.node.get_closest_marker("without_auth_override"):
        return

    app.dependency_overrides[get_user_id_by_token] = lambda: USER_ID


@pytest.fixture
def weight_service(app: FastAPI) -> Mock:
    service = create_autospec(WeightService, instance=True, spec_set=True)
    app.dependency_overrides[get_weight_service] = lambda: service
    return service


def assert_weight_response(payload: dict[str, object], weight: Weight) -> None:
    assert payload == {
        "id": weight.id,
        "date": weight.date.isoformat(),
        "weight": str(weight.weight),
    }


# === AUTHENTICATION ===


@pytest.mark.without_auth_override
class TestWeightAuthentication:
    @pytest.mark.parametrize(
        ("method", "path", "payload"),
        [
            (
                "POST",
                "/api/v1/weights",
                {"date": "2026-09-17", "weight": 80.5},
            ),
            ("GET", "/api/v1/weights", None),
            ("GET", "/api/v1/weights/1", None),
            ("DELETE", "/api/v1/weights/1", None),
        ],
    )
    def test_requires_authentication(
        self,
        client: TestClient,
        weight_service: Mock,
        method: str,
        path: str,
        payload: dict[str, object] | None,
    ) -> None:
        response = client.request(method, path, json=payload)

        assert response.status_code == 401
        assert weight_service.method_calls == []


# === POST /api/v1/weights ===


class TestUpsertWeight:
    def test_upserts_weight(
        self,
        client: TestClient,
        weight_service: Mock,
        weight: Weight,
    ) -> None:
        weight_service.upsert.return_value = weight

        response = client.post(
            "/api/v1/weights",
            json={"date": "2026-09-17", "weight": 80.5},
        )

        assert response.status_code == 200
        assert_weight_response(response.json(), weight)
        weight_service.upsert.assert_called_once_with(
            USER_ID,
            WeightCreateIn(
                date=date(2026, 9, 17),
                weight=Decimal("80.5"),
            ),
        )

    @pytest.mark.parametrize("invalid_weight", [0, 1000])
    def test_rejects_invalid_weight(
        self,
        client: TestClient,
        weight_service: Mock,
        invalid_weight: int,
    ) -> None:
        response = client.post(
            "/api/v1/weights",
            json={"date": "2026-09-17", "weight": invalid_weight},
        )

        assert response.status_code == 422
        weight_service.upsert.assert_not_called()


# === GET /api/v1/weights ===


class TestListWeights:
    def test_lists_weights_with_default_filters(
        self,
        client: TestClient,
        weight_service: Mock,
        weight: Weight,
    ) -> None:
        weight_service.list_weights.return_value = WeightListOut(
            items=[weight],
            page=1,
            per_page=20,
            total=1,
        )

        response = client.get("/api/v1/weights")

        assert response.status_code == 200
        assert response.json()["page"] == 1
        assert response.json()["per_page"] == 20
        assert response.json()["total"] == 1
        assert_weight_response(response.json()["items"][0], weight)
        weight_service.list_weights.assert_called_once_with(USER_ID, WeightFilters())

    def test_maps_custom_filters(
        self,
        client: TestClient,
        weight_service: Mock,
    ) -> None:
        weight_service.list_weights.return_value = WeightListOut(
            items=[],
            page=2,
            per_page=10,
            total=0,
        )

        response = client.get(
            "/api/v1/weights",
            params={
                "page": 2,
                "per_page": 10,
                "from_date": "2026-09-01",
                "to_date": "2026-09-30",
            },
        )

        assert response.status_code == 200
        assert response.json() == {"items": [], "page": 2, "per_page": 10, "total": 0}
        weight_service.list_weights.assert_called_once_with(
            USER_ID,
            WeightFilters(
                page=2,
                per_page=10,
                from_date=date(2026, 9, 1),
                to_date=date(2026, 9, 30),
            ),
        )

    def test_rejects_invalid_page_size(
        self,
        client: TestClient,
        weight_service: Mock,
    ) -> None:
        response = client.get("/api/v1/weights", params={"per_page": 101})

        assert response.status_code == 422
        weight_service.list_weights.assert_not_called()


# === GET /api/v1/weights/{weight_id} ===


class TestGetWeight:
    def test_returns_weight(
        self,
        client: TestClient,
        weight_service: Mock,
        weight: Weight,
    ) -> None:
        weight_service.get_by_id.return_value = weight

        response = client.get(f"/api/v1/weights/{weight.id}")

        assert response.status_code == 200
        assert_weight_response(response.json(), weight)
        weight_service.get_by_id.assert_called_once_with(USER_ID, weight.id)

    def test_returns_not_found(
        self,
        client: TestClient,
        weight_service: Mock,
    ) -> None:
        weight_service.get_by_id.side_effect = EntityNotFoundError("Weight", 999)

        response = client.get("/api/v1/weights/999")

        assert response.status_code == 404
        weight_service.get_by_id.assert_called_once_with(USER_ID, 999)

    @pytest.mark.parametrize("weight_id", ["not-an-id", "0"])
    def test_rejects_invalid_weight_id(
        self,
        client: TestClient,
        weight_service: Mock,
        weight_id: str,
    ) -> None:
        response = client.get(f"/api/v1/weights/{weight_id}")

        assert response.status_code == 422
        weight_service.get_by_id.assert_not_called()


# === DELETE /api/v1/weights/{weight_id} ===


class TestDeleteWeight:
    def test_deletes_weight(
        self,
        client: TestClient,
        weight_service: Mock,
        weight: Weight,
    ) -> None:
        response = client.delete(f"/api/v1/weights/{weight.id}")

        assert response.status_code == 204
        assert response.content == b""
        weight_service.delete.assert_called_once_with(USER_ID, weight.id)

    def test_returns_not_found(
        self,
        client: TestClient,
        weight_service: Mock,
    ) -> None:
        weight_service.delete.side_effect = EntityNotFoundError("Weight", 999)

        response = client.delete("/api/v1/weights/999")

        assert response.status_code == 404
        weight_service.delete.assert_called_once_with(USER_ID, 999)
