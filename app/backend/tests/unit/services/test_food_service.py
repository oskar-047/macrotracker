from dataclasses import replace
from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from src.domain.errors import EntityNotFoundError
from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodListOut,
    FoodUpdateIn,
)
from src.interfaces.protocols.food_repo_interface import FoodRepo
from src.services.food_service import FoodService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def food_repo() -> Mock:
    return create_autospec(FoodRepo, instance=True, spec_set=True)


@pytest.fixture
def food_service(food_repo: Mock) -> FoodService:
    return FoodService(food_repo=food_repo)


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


# === CREATE ===


class TestCreateFood:
    def test_creates_food(
        self,
        food_service: FoodService,
        food_repo: Mock,
        food: Food,
    ) -> None:
        data = FoodCreateIn(
            name=food.name,
            kcal=food.kcal,
            protein=food.protein,
            carbs=food.carbs,
            fat=food.fat,
        )
        food_repo.create.return_value = food

        result = food_service.create(USER_ID, data)

        assert result == food
        food_repo.create.assert_called_once_with(USER_ID, data)


# === GET BY ID ===


class TestGetFoodById:
    def test_returns_food(
        self,
        food_service: FoodService,
        food_repo: Mock,
        food: Food,
    ) -> None:
        food_repo.get_by_id.return_value = food

        result = food_service.get_by_id(USER_ID, food.id)

        assert result == food
        food_repo.get_by_id.assert_called_once_with(USER_ID, food.id)

    def test_raises_not_found(
        self,
        food_service: FoodService,
        food_repo: Mock,
    ) -> None:
        food_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            food_service.get_by_id(USER_ID, 999)

        assert exc_info.value.entity == "Food"
        assert exc_info.value.entity_id == 999
        food_repo.get_by_id.assert_called_once_with(USER_ID, 999)


# === LIST ===


class TestListFoods:
    def test_lists_foods(
        self,
        food_service: FoodService,
        food_repo: Mock,
        food: Food,
    ) -> None:
        filters = FoodFilters()
        expected = FoodListOut(items=[food], page=1, per_page=20, total=1)
        food_repo.list_foods.return_value = expected

        result = food_service.list_foods(USER_ID, filters)

        assert result == expected
        food_repo.list_foods.assert_called_once_with(USER_ID, filters)


# === UPDATE ===


class TestUpdateFood:
    def test_updates_food(
        self,
        food_service: FoodService,
        food_repo: Mock,
        food: Food,
    ) -> None:
        data = FoodUpdateIn(name="Rolled oats")
        updated_food = replace(food, name="Rolled oats")
        food_repo.update.return_value = updated_food

        result = food_service.update(USER_ID, food.id, data)

        assert result == updated_food
        food_repo.update.assert_called_once_with(USER_ID, food.id, data)

    def test_raises_not_found(
        self,
        food_service: FoodService,
        food_repo: Mock,
    ) -> None:
        data = FoodUpdateIn(name="Rolled oats")
        food_repo.update.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            food_service.update(USER_ID, 999, data)

        assert exc_info.value.entity == "Food"
        assert exc_info.value.entity_id == 999
        food_repo.update.assert_called_once_with(USER_ID, 999, data)


# === SOFT DELETE ===


class TestSoftDeleteFood:
    def test_soft_deletes_food(
        self,
        food_service: FoodService,
        food_repo: Mock,
        food: Food,
    ) -> None:
        food_repo.soft_delete.return_value = True

        result = food_service.soft_delete(USER_ID, food.id)

        assert result is None
        food_repo.soft_delete.assert_called_once_with(USER_ID, food.id)

    def test_raises_not_found(
        self,
        food_service: FoodService,
        food_repo: Mock,
    ) -> None:
        food_repo.soft_delete.return_value = False

        with pytest.raises(EntityNotFoundError) as exc_info:
            food_service.soft_delete(USER_ID, 999)

        assert exc_info.value.entity == "Food"
        assert exc_info.value.entity_id == 999
        food_repo.soft_delete.assert_called_once_with(USER_ID, 999)
