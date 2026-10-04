from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.food_deps import get_food_service
from src.domain.errors import EntityNotFoundError
from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodListOut,
    FoodSortField,
    FoodUpdateIn,
    SortDirection,
)
from src.services.food_service import FoodService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def food() -> Food:
    return Food(
        id=10,
        name="Oats",
        kcal=Decimal("389"),
        protein=Decimal("16.9"),
        carbs=Decimal("66.3"),
        fat=Decimal("6.9"),
    )


@pytest.fixture
def food_service(app: FastAPI) -> Mock:
    service = create_autospec(FoodService, instance=True, spec_set=True)
    app.dependency_overrides[get_food_service] = lambda: service
    return service


def assert_food_response(payload: dict[str, object], food: Food) -> None:
    assert payload == {
        "id": food.id,
        "name": food.name,
        "kcal": str(food.kcal),
        "protein": str(food.protein),
        "carbs": str(food.carbs),
        "fat": str(food.fat),
        "is_deleted": food.is_deleted,
    }


# === AUTHENTICATION ===


@pytest.mark.without_auth_override
class TestFoodAuthentication:
    @pytest.mark.parametrize(
        ("method", "path", "payload"),
        [
            (
                "POST",
                "/api/v1/foods",
                {
                    "name": "Oats",
                    "kcal": 389,
                    "protein": 16.9,
                    "carbs": 66.3,
                    "fat": 6.9,
                },
            ),
            ("GET", "/api/v1/foods", None),
            ("GET", "/api/v1/foods/1", None),
            ("PATCH", "/api/v1/foods/1", {"name": "Rolled oats"}),
            ("DELETE", "/api/v1/foods/1", None),
        ],
    )
    def test_requires_authentication(
        self,
        client: TestClient,
        food_service: Mock,
        method: str,
        path: str,
        payload: dict[str, object] | None,
    ) -> None:
        response = client.request(method, path, json=payload)

        assert response.status_code == 401
        assert food_service.method_calls == []


# === POST /api/v1/foods ===


class TestCreateFood:
    def test_creates_food(
        self,
        client: TestClient,
        food_service: Mock,
        food: Food,
    ) -> None:
        food_service.create.return_value = food
        payload = {
            "name": "Oats",
            "kcal": 389,
            "protein": 16.9,
            "carbs": 66.3,
            "fat": 6.9,
        }

        response = client.post("/api/v1/foods", json=payload)

        assert response.status_code == 201
        assert response.headers["location"] == (
            f"http://testserver/api/v1/foods/{food.id}"
        )
        assert_food_response(response.json(), food)
        food_service.create.assert_called_once_with(
            USER_ID,
            FoodCreateIn(
                name="Oats",
                kcal=Decimal("389"),
                protein=Decimal("16.9"),
                carbs=Decimal("66.3"),
                fat=Decimal("6.9"),
            ),
        )

    def test_rejects_out_of_range_macros(
        self,
        client: TestClient,
        food_service: Mock,
    ) -> None:
        response = client.post(
            "/api/v1/foods",
            json={
                "name": "Invalid food",
                "kcal": 100,
                "protein": 101,
                "carbs": 0,
                "fat": 0,
            },
        )

        assert response.status_code == 422
        assert response.headers["content-type"].startswith("application/problem+json")
        food_service.create.assert_not_called()


# === GET /api/v1/foods ===


class TestListFoods:
    def test_lists_foods_with_default_filters(
        self,
        client: TestClient,
        food_service: Mock,
        food: Food,
    ) -> None:
        food_service.list_foods.return_value = FoodListOut(
            items=[food],
            page=1,
            per_page=20,
            total=1,
        )

        response = client.get("/api/v1/foods")

        assert response.status_code == 200
        assert response.json()["page"] == 1
        assert response.json()["per_page"] == 20
        assert response.json()["total"] == 1
        assert_food_response(response.json()["items"][0], food)
        food_service.list_foods.assert_called_once_with(
            USER_ID,
            FoodFilters(sort_by=FoodSortField.NAME, direction=SortDirection.ASC),
        )

    @pytest.mark.parametrize("sort_by", [FoodSortField.PROTEIN, FoodSortField.NAME])
    def test_maps_custom_filters(
        self,
        client: TestClient,
        food_service: Mock,
        sort_by: FoodSortField,
    ) -> None:
        food_service.list_foods.return_value = FoodListOut(
            items=[],
            page=2,
            per_page=10,
            total=0,
        )

        response = client.get(
            "/api/v1/foods",
            params={
                "page": 2,
                "per_page": 10,
                "sort_by": sort_by.value,
                "direction": "desc",
                "include_deleted": "true",
                "name": "  rice  ",
                "min_word_similarity": 0.8,
            },
        )

        assert response.status_code == 200
        assert response.json() == {
            "items": [],
            "page": 2,
            "per_page": 10,
            "total": 0,
        }
        food_service.list_foods.assert_called_once_with(
            USER_ID,
            FoodFilters(
                page=2,
                per_page=10,
                sort_by=sort_by,
                direction=SortDirection.DESC,
                include_deleted=True,
                name="rice",
                min_word_similarity=0.8,
            ),
        )

    @pytest.mark.parametrize("threshold", [None, 0.0, 1.0])
    def test_maps_search_threshold_default_and_boundaries(
        self,
        client: TestClient,
        food_service: Mock,
        threshold: float | None,
    ) -> None:
        food_service.list_foods.return_value = FoodListOut(
            items=[], page=1, per_page=20, total=0
        )
        params = {"name": "rice"}
        if threshold is not None:
            params["min_word_similarity"] = str(threshold)

        response = client.get("/api/v1/foods", params=params)

        assert response.status_code == 200
        food_service.list_foods.assert_called_once_with(
            USER_ID,
            FoodFilters(
                name="rice",
                min_word_similarity=0.3 if threshold is None else threshold,
            ),
        )

    @pytest.mark.parametrize(
        "params",
        [
            {"per_page": 101},
            {"name": ""},
            {"name": "   "},
            {"min_word_similarity": -0.1},
            {"min_word_similarity": 1.1},
        ],
    )
    def test_rejects_invalid_filters(
        self,
        client: TestClient,
        food_service: Mock,
        params: dict[str, str | int | float],
    ) -> None:
        response = client.get("/api/v1/foods", params=params)

        assert response.status_code == 422
        food_service.list_foods.assert_not_called()


# === GET /api/v1/foods/{food_id} ===


class TestGetFood:
    def test_returns_food(
        self,
        client: TestClient,
        food_service: Mock,
        food: Food,
    ) -> None:
        food_service.get_by_id.return_value = food

        response = client.get(f"/api/v1/foods/{food.id}")

        assert response.status_code == 200
        assert_food_response(response.json(), food)
        food_service.get_by_id.assert_called_once_with(USER_ID, food.id)

    def test_returns_not_found(
        self,
        client: TestClient,
        food_service: Mock,
    ) -> None:
        food_service.get_by_id.side_effect = EntityNotFoundError("Food", 999)

        response = client.get("/api/v1/foods/999")

        assert response.status_code == 404
        assert response.headers["content-type"].startswith("application/problem+json")
        food_service.get_by_id.assert_called_once_with(USER_ID, 999)

    @pytest.mark.parametrize("food_id", ["not-an-id", "0"])
    def test_rejects_invalid_food_id(
        self,
        client: TestClient,
        food_service: Mock,
        food_id: str,
    ) -> None:
        response = client.get(f"/api/v1/foods/{food_id}")

        assert response.status_code == 422
        food_service.get_by_id.assert_not_called()


# === PATCH /api/v1/foods/{food_id} ===


class TestUpdateFood:
    def test_updates_food(
        self,
        client: TestClient,
        food_service: Mock,
        food: Food,
    ) -> None:
        updated_food = Food(
            id=food.id,
            name="Rolled oats",
            kcal=food.kcal,
            protein=food.protein,
            carbs=food.carbs,
            fat=food.fat,
        )
        food_service.update.return_value = updated_food

        response = client.patch(
            f"/api/v1/foods/{food.id}",
            json={"name": "Rolled oats"},
        )

        assert response.status_code == 200
        assert_food_response(response.json(), updated_food)
        food_service.update.assert_called_once_with(
            USER_ID,
            food.id,
            FoodUpdateIn(name="Rolled oats"),
        )

    def test_rejects_invalid_values(
        self,
        client: TestClient,
        food_service: Mock,
    ) -> None:
        response = client.patch("/api/v1/foods/10", json={"kcal": 901})

        assert response.status_code == 422
        food_service.update.assert_not_called()

    def test_returns_not_found(
        self,
        client: TestClient,
        food_service: Mock,
    ) -> None:
        food_service.update.side_effect = EntityNotFoundError("Food", 999)

        response = client.patch("/api/v1/foods/999", json={"name": "Oats"})

        assert response.status_code == 404
        food_service.update.assert_called_once_with(
            USER_ID,
            999,
            FoodUpdateIn(name="Oats"),
        )


# === DELETE /api/v1/foods/{food_id} ===


class TestDeleteFood:
    def test_deletes_food(
        self,
        client: TestClient,
        food_service: Mock,
        food: Food,
    ) -> None:
        response = client.delete(f"/api/v1/foods/{food.id}")

        assert response.status_code == 204
        assert response.content == b""
        food_service.soft_delete.assert_called_once_with(USER_ID, food.id)

    def test_returns_not_found(
        self,
        client: TestClient,
        food_service: Mock,
    ) -> None:
        food_service.soft_delete.side_effect = EntityNotFoundError("Food", 999)

        response = client.delete("/api/v1/foods/999")

        assert response.status_code == 404
        food_service.soft_delete.assert_called_once_with(USER_ID, 999)
