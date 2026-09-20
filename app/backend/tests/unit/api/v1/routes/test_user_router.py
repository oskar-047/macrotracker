from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.session_deps import get_user_id_by_token
from src.api.deps.user_deps import get_user_service
from src.domain.errors import EntityNotFoundError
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


@pytest.fixture(autouse=True)
def authenticated_user(request: pytest.FixtureRequest, app: FastAPI) -> None:
    if request.node.get_closest_marker("without_auth_override"):
        return

    app.dependency_overrides[get_user_id_by_token] = lambda: USER_ID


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
    }


# === AUTHENTICATION ===


@pytest.mark.without_auth_override
class TestUserAuthentication:
    @pytest.mark.parametrize(
        ("method", "payload"),
        [("GET", None), ("PATCH", {"name": "Updated User"})],
    )
    def test_requires_authentication(
        self,
        client: TestClient,
        user_service: Mock,
        method: str,
        payload: dict[str, object] | None,
    ) -> None:
        response = client.request(method, "/api/v1/users/me", json=payload)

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
