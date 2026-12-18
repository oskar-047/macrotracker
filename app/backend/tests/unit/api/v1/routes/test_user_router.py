import json
from base64 import b64encode
from dataclasses import replace
from datetime import date, datetime, timezone
from decimal import Decimal
from email.utils import parsedate_to_datetime
from http.cookies import SimpleCookie
from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from itsdangerous import TimestampSigner
from src.api.deps.user_deps import get_user_service
from src.core.config import Settings
from src.domain.errors import EntityNotFoundError
from src.domain.models.meal_model import MealType
from src.domain.models.user_export_model import (
    ExportFood,
    ExportMeal,
    ExportUser,
    ExportWeight,
    UserExportData,
)
from src.domain.models.user_model import User, UserUpdateIn
from src.services.user_service import UserService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def user() -> User:
    return User(
        id=USER_ID,
        name="Test User",
        kcal_objective=Decimal("2400"),
        protein_objective=Decimal("160"),
        carbs_objective=Decimal("280"),
        fat_objective=Decimal("75"),
    )


@pytest.fixture
def user_service(app: FastAPI) -> Mock:
    service = create_autospec(UserService, instance=True, spec_set=True)
    app.dependency_overrides[get_user_service] = lambda: service
    return service


def assert_user_response(payload: dict[str, object], user: User) -> None:
    assert payload == {
        "id": user.id,
        "name": user.name,
        "kcal_objective": str(user.kcal_objective),
        "protein_objective": str(user.protein_objective),
        "carbs_objective": str(user.carbs_objective),
        "fat_objective": str(user.fat_objective),
        "default_foods_imported": user.default_foods_imported,
    }


# === AUTHENTICATION ===


@pytest.mark.without_auth_override
class TestUserAuthentication:
    @pytest.mark.parametrize(
        ("method", "path", "payload"),
        [
            ("GET", "/api/v1/users/me", None),
            ("PATCH", "/api/v1/users/me", {"name": "Updated User"}),
            ("DELETE", "/api/v1/users/me", None),
            ("GET", "/api/v1/users/me/export", None),
        ],
    )
    def test_requires_authentication(
        self,
        client: TestClient,
        user_service: Mock,
        method: str,
        path: str,
        payload: dict[str, object] | None,
    ) -> None:
        response = client.request(method, path, json=payload)

        assert response.status_code == 401
        assert user_service.method_calls == []


# === GET /api/v1/users/me ===


class TestGetCurrentUser:
    def test_returns_current_user(
        self,
        client: TestClient,
        user_service: Mock,
        user: User,
    ) -> None:
        user_service.get_by_id.return_value = user

        response = client.get("/api/v1/users/me")

        assert response.status_code == 200
        assert_user_response(response.json(), user)
        user_service.get_by_id.assert_called_once_with(USER_ID)

    def test_returns_not_found(
        self,
        client: TestClient,
        user_service: Mock,
    ) -> None:
        user_service.get_by_id.side_effect = EntityNotFoundError("User", USER_ID)

        response = client.get("/api/v1/users/me")

        assert response.status_code == 404
        user_service.get_by_id.assert_called_once_with(USER_ID)


# === GET /api/v1/users/me/export ===


class TestExportCurrentUser:
    @pytest.mark.parametrize("with_records", [False, True], ids=["empty", "with-data"])
    def test_returns_downloadable_json_for_authenticated_user(
        self,
        client: TestClient,
        user_service: Mock,
        user: User,
        with_records: bool,
    ) -> None:
        now = datetime(2026, 10, 10, 12, tzinfo=timezone.utc)
        data = UserExportData(
            user=ExportUser(
                id=user.id,
                name="Álex",
                kcal_objective=user.kcal_objective,
                protein_objective=user.protein_objective,
                carbs_objective=user.carbs_objective,
                fat_objective=user.fat_objective,
                created_at=now,
                updated_at=now,
            ),
            foods=[
                ExportFood(
                    id=2,
                    name="Archived rice",
                    kcal=Decimal("130.25"),
                    protein=Decimal("2.70"),
                    carbs=Decimal("28.00"),
                    fat=Decimal("0.30"),
                    deleted_at=now,
                    created_at=now,
                    updated_at=now,
                )
            ],
            meals=[
                ExportMeal(
                    id=3,
                    food_id=2,
                    quantity=150,
                    meal_date=date(2026, 10, 10),
                    meal_type=MealType.LUNCH,
                    consumed=False,
                    created_at=now,
                    updated_at=now,
                )
            ],
            weights=[
                ExportWeight(
                    id=4,
                    date=date(2026, 10, 10),
                    weight=Decimal("80.123"),
                    created_at=now,
                    updated_at=now,
                )
            ],
        )
        if not with_records:
            data = replace(data, foods=[], meals=[], weights=[])
        user_service.get_export_data.return_value = data
        before = datetime.now(timezone.utc)

        response = client.get("/api/v1/users/me/export")

        after = datetime.now(timezone.utc)
        assert response.status_code == 200
        assert response.headers["content-type"] == "application/json"
        assert response.headers["content-disposition"] == (
            'attachment; filename="kcal-tracker-data.json"'
        )
        assert response.headers["cache-control"] == "no-store"
        payload = response.json()
        assert set(payload) == {
            "schema_version",
            "exported_at",
            "user",
            "foods",
            "meals",
            "weights",
            "consents",
        }
        assert payload["consents"] == []
        assert payload["schema_version"] == 1
        exported_at = datetime.fromisoformat(payload["exported_at"])
        assert exported_at.utcoffset() == timezone.utc.utcoffset(exported_at)
        assert before <= exported_at <= after
        assert payload["user"] == {
            "id": user.id,
            "name": "Álex",
            "kcal_objective": str(user.kcal_objective),
            "protein_objective": str(user.protein_objective),
            "carbs_objective": str(user.carbs_objective),
            "fat_objective": str(user.fat_objective),
            "created_at": "2026-10-10T12:00:00Z",
            "updated_at": "2026-10-10T12:00:00Z",
        }
        if with_records:
            assert payload["foods"] == [
                {
                    "id": 2,
                    "name": "Archived rice",
                    "kcal": "130.25",
                    "protein": "2.70",
                    "carbs": "28.00",
                    "fat": "0.30",
                    "deleted_at": "2026-10-10T12:00:00Z",
                    "created_at": "2026-10-10T12:00:00Z",
                    "updated_at": "2026-10-10T12:00:00Z",
                }
            ]
            assert payload["meals"] == [
                {
                    "id": 3,
                    "food_id": 2,
                    "quantity": 150,
                    "meal_date": "2026-10-10",
                    "meal_type": "lunch",
                    "consumed": False,
                    "created_at": "2026-10-10T12:00:00Z",
                    "updated_at": "2026-10-10T12:00:00Z",
                }
            ]
            assert payload["weights"] == [
                {
                    "id": 4,
                    "date": "2026-10-10",
                    "weight": "80.123",
                    "created_at": "2026-10-10T12:00:00Z",
                    "updated_at": "2026-10-10T12:00:00Z",
                }
            ]
        else:
            assert payload["foods"] == payload["meals"] == payload["weights"] == []
        user_service.get_export_data.assert_called_once_with(USER_ID)
        user_service.delete.assert_not_called()

    def test_returns_not_found(
        self,
        client: TestClient,
        user_service: Mock,
    ) -> None:
        user_service.get_export_data.side_effect = EntityNotFoundError("User", USER_ID)

        response = client.get("/api/v1/users/me/export")

        assert response.status_code == 404
        assert "content-disposition" not in response.headers
        user_service.get_export_data.assert_called_once_with(USER_ID)


# === DELETE /api/v1/users/me ===


class TestDeleteCurrentUser:
    @pytest.mark.parametrize(
        "oauth_session_data",
        [{}, {"_state_google_test": {"data": {"state": "test-state"}}}],
        ids=["empty-oauth-session", "oauth-session-with-state"],
    )
    def test_deletes_authenticated_user_and_clears_session_cookies(
        self,
        client: TestClient,
        user_service: Mock,
        test_settings: Settings,
        oauth_session_data: dict[str, object],
    ) -> None:
        signed_session = (
            TimestampSigner(test_settings.oauth_session_secret)
            .sign(b64encode(json.dumps(oauth_session_data).encode()))
            .decode()
        )
        client.cookies.set("session", "session-token")
        client.cookies.set("oauth_session", signed_session)

        response = client.delete("/api/v1/users/me")

        assert response.status_code == 204
        assert response.content == b""
        user_service.delete.assert_called_once_with(USER_ID)
        cleared_cookies = set()
        for header in response.headers.get_list("set-cookie"):
            cookies = SimpleCookie()
            cookies.load(header)
            for name, cookie in cookies.items():
                if name in {"session", "oauth_session"}:
                    assert cookie.value in {"", "null"}
                    if cookie["max-age"]:
                        assert cookie["max-age"] == "0"
                    else:
                        assert parsedate_to_datetime(cookie["expires"]) < datetime.now(
                            timezone.utc
                        )
                    assert cookie["path"] == "/"
                    cleared_cookies.add(name)
        assert cleared_cookies == {"session", "oauth_session"}

    def test_returns_not_found_when_user_does_not_exist(
        self,
        client: TestClient,
        user_service: Mock,
    ) -> None:
        user_service.delete.side_effect = EntityNotFoundError("User", USER_ID)

        response = client.delete("/api/v1/users/me")

        assert response.status_code == 404
        user_service.delete.assert_called_once_with(USER_ID)
        assert response.headers.get_list("set-cookie") == []


# === PATCH /api/v1/users/me ===


class TestUpdateCurrentUser:
    def test_updates_current_user(
        self,
        client: TestClient,
        user_service: Mock,
        user: User,
    ) -> None:
        updated_user = User(
            id=user.id,
            name="Updated User",
            kcal_objective=Decimal("2500"),
            protein_objective=user.protein_objective,
            carbs_objective=user.carbs_objective,
            fat_objective=user.fat_objective,
        )
        user_service.update.return_value = updated_user

        response = client.patch(
            "/api/v1/users/me",
            json={"name": "Updated User", "kcal_objective": 2500},
        )

        assert response.status_code == 200
        assert_user_response(response.json(), updated_user)
        user_service.update.assert_called_once_with(
            USER_ID,
            UserUpdateIn(
                name="Updated User",
                kcal_objective=Decimal("2500"),
            ),
        )

    def test_rejects_invalid_values(
        self,
        client: TestClient,
        user_service: Mock,
    ) -> None:
        response = client.patch(
            "/api/v1/users/me",
            json={"kcal_objective": 100000},
        )

        assert response.status_code == 422
        user_service.update.assert_not_called()

    def test_returns_not_found(
        self,
        client: TestClient,
        user_service: Mock,
    ) -> None:
        user_service.update.side_effect = EntityNotFoundError("User", USER_ID)

        response = client.patch("/api/v1/users/me", json={"name": "Updated"})

        assert response.status_code == 404
        user_service.update.assert_called_once_with(
            USER_ID,
            UserUpdateIn(name="Updated"),
        )
