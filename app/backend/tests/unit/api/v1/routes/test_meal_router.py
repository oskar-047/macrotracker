from datetime import date
from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.meal_deps import get_meal_service
from src.api.deps.session_deps import get_user_id_by_token
from src.domain.errors import EntityNotFoundError
from src.domain.models.meal_model import (
    Meal,
    MealCreateIn,
    MealFilters,
    MealListOut,
    MealType,
    MealUpdateIn,
)
from src.services.meal_service import MealService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def meal() -> Meal:
    return Meal(
        id=10,
        food_id=20,
        quantity=100,
        meal_date=date(2026, 9, 17),
        meal_type=MealType.BREAKFAST,
        consumed=False,
    )


@pytest.fixture(autouse=True)
def authenticated_user(request: pytest.FixtureRequest, app: FastAPI) -> None:
    if request.node.get_closest_marker("without_auth_override"):
        return

    app.dependency_overrides[get_user_id_by_token] = lambda: USER_ID


@pytest.fixture
def meal_service(app: FastAPI) -> Mock:
    service = create_autospec(MealService, instance=True, spec_set=True)
    app.dependency_overrides[get_meal_service] = lambda: service
    return service


def assert_meal_response(payload: dict[str, object], meal: Meal) -> None:
    assert payload == {
        "id": meal.id,
        "food_id": meal.food_id,
        "quantity": meal.quantity,
        "meal_date": meal.meal_date.isoformat(),
        "meal_type": meal.meal_type.value,
        "consumed": meal.consumed,
    }


# === AUTHENTICATION ===


@pytest.mark.without_auth_override
class TestMealAuthentication:
    @pytest.mark.parametrize(
        ("method", "path", "payload"),
        [
            (
                "POST",
                "/api/v1/meals",
                {
                    "food_id": 20,
                    "quantity": 100,
                    "meal_date": "2026-09-17",
                    "meal_type": "breakfast",
                },
            ),
            ("GET", "/api/v1/meals", None),
            ("GET", "/api/v1/meals/1", None),
            ("PATCH", "/api/v1/meals/1", {"consumed": True}),
            ("DELETE", "/api/v1/meals/1", None),
        ],
    )
    def test_requires_authentication(
        self,
        client: TestClient,
        meal_service: Mock,
        method: str,
        path: str,
        payload: dict[str, object] | None,
    ) -> None:
        response = client.request(method, path, json=payload)

        assert response.status_code == 401
        assert meal_service.method_calls == []


# === POST /api/v1/meals ===


class TestCreateMeal:
    def test_creates_meal(
        self,
        client: TestClient,
        meal_service: Mock,
        meal: Meal,
    ) -> None:
        meal_service.create.return_value = meal

        response = client.post(
            "/api/v1/meals",
            json={
                "food_id": 20,
                "quantity": 100,
                "meal_date": "2026-09-17",
                "meal_type": "breakfast",
            },
        )

        assert response.status_code == 201
        assert response.headers["location"] == (
            f"http://testserver/api/v1/meals/{meal.id}"
        )
        assert_meal_response(response.json(), meal)
        meal_service.create.assert_called_once_with(
            USER_ID,
            MealCreateIn(
                food_id=20,
                quantity=100,
                meal_date=date(2026, 9, 17),
                meal_type=MealType.BREAKFAST,
            ),
        )

    def test_rejects_invalid_quantity(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        response = client.post(
            "/api/v1/meals",
            json={
                "food_id": 20,
                "quantity": 0,
                "meal_date": "2026-09-17",
                "meal_type": "breakfast",
            },
        )

        assert response.status_code == 422
        meal_service.create.assert_not_called()

    def test_returns_not_found_when_food_does_not_exist(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        meal_service.create.side_effect = EntityNotFoundError("Food", 999)

        response = client.post(
            "/api/v1/meals",
            json={
                "food_id": 999,
                "quantity": 100,
                "meal_date": "2026-09-17",
                "meal_type": "lunch",
            },
        )

        assert response.status_code == 404
        meal_service.create.assert_called_once_with(
            USER_ID,
            MealCreateIn(
                food_id=999,
                quantity=100,
                meal_date=date(2026, 9, 17),
                meal_type=MealType.LUNCH,
            ),
        )


# === GET /api/v1/meals ===


class TestListMeals:
    def test_lists_meals_with_default_filters(
        self,
        client: TestClient,
        meal_service: Mock,
        meal: Meal,
    ) -> None:
        meal_service.list_meals.return_value = MealListOut(
            items=[meal],
            page=1,
            per_page=20,
            total=1,
        )

        response = client.get("/api/v1/meals")

        assert response.status_code == 200
        assert response.json()["page"] == 1
        assert response.json()["per_page"] == 20
        assert response.json()["total"] == 1
        assert_meal_response(response.json()["items"][0], meal)
        meal_service.list_meals.assert_called_once_with(USER_ID, MealFilters())

    def test_maps_custom_filters(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        meal_service.list_meals.return_value = MealListOut(
            items=[],
            page=2,
            per_page=10,
            total=0,
        )

        response = client.get(
            "/api/v1/meals",
            params={
                "page": 2,
                "per_page": 10,
                "from_date": "2026-09-01",
                "to_date": "2026-09-30",
            },
        )

        assert response.status_code == 200
        assert response.json() == {
            "items": [],
            "page": 2,
            "per_page": 10,
            "total": 0,
        }
        meal_service.list_meals.assert_called_once_with(
            USER_ID,
            MealFilters(
                page=2,
                per_page=10,
                from_date=date(2026, 9, 1),
                to_date=date(2026, 9, 30),
            ),
        )

    def test_rejects_invalid_page_size(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        response = client.get("/api/v1/meals", params={"per_page": 101})

        assert response.status_code == 422
        meal_service.list_meals.assert_not_called()


# === GET /api/v1/meals/{meal_id} ===


class TestGetMeal:
    def test_returns_meal(
        self,
        client: TestClient,
        meal_service: Mock,
        meal: Meal,
    ) -> None:
        meal_service.get_by_id.return_value = meal

        response = client.get(f"/api/v1/meals/{meal.id}")

        assert response.status_code == 200
        assert_meal_response(response.json(), meal)
        meal_service.get_by_id.assert_called_once_with(USER_ID, meal.id)

    def test_returns_not_found(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        meal_service.get_by_id.side_effect = EntityNotFoundError("Meal", 999)

        response = client.get("/api/v1/meals/999")

        assert response.status_code == 404
        meal_service.get_by_id.assert_called_once_with(USER_ID, 999)

    @pytest.mark.parametrize("meal_id", ["not-an-id", "0"])
    def test_rejects_invalid_meal_id(
        self,
        client: TestClient,
        meal_service: Mock,
        meal_id: str,
    ) -> None:
        response = client.get(f"/api/v1/meals/{meal_id}")

        assert response.status_code == 422
        meal_service.get_by_id.assert_not_called()


# === PATCH /api/v1/meals/{meal_id} ===


class TestUpdateMeal:
    def test_updates_meal(
        self,
        client: TestClient,
        meal_service: Mock,
        meal: Meal,
    ) -> None:
        updated_meal = Meal(
            id=meal.id,
            food_id=meal.food_id,
            quantity=150,
            meal_date=meal.meal_date,
            meal_type=MealType.DINNER,
            consumed=True,
        )
        meal_service.update.return_value = updated_meal

        response = client.patch(
            f"/api/v1/meals/{meal.id}",
            json={"quantity": 150, "meal_type": "dinner", "consumed": True},
        )

        assert response.status_code == 200
        assert_meal_response(response.json(), updated_meal)
        meal_service.update.assert_called_once_with(
            USER_ID,
            meal.id,
            MealUpdateIn(
                quantity=150,
                meal_type=MealType.DINNER,
                consumed=True,
            ),
        )

    def test_rejects_invalid_values(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        response = client.patch("/api/v1/meals/10", json={"quantity": 10001})

        assert response.status_code == 422
        meal_service.update.assert_not_called()

    def test_returns_not_found(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        meal_service.update.side_effect = EntityNotFoundError("Meal", 999)

        response = client.patch("/api/v1/meals/999", json={"consumed": True})

        assert response.status_code == 404
        meal_service.update.assert_called_once_with(
            USER_ID,
            999,
            MealUpdateIn(consumed=True),
        )


# === DELETE /api/v1/meals/{meal_id} ===


class TestDeleteMeal:
    def test_deletes_meal(
        self,
        client: TestClient,
        meal_service: Mock,
        meal: Meal,
    ) -> None:
        response = client.delete(f"/api/v1/meals/{meal.id}")

        assert response.status_code == 204
        assert response.content == b""
        meal_service.delete.assert_called_once_with(USER_ID, meal.id)

    def test_returns_not_found(
        self,
        client: TestClient,
        meal_service: Mock,
    ) -> None:
        meal_service.delete.side_effect = EntityNotFoundError("Meal", 999)

        response = client.delete("/api/v1/meals/999")

        assert response.status_code == 404
        meal_service.delete.assert_called_once_with(USER_ID, 999)
