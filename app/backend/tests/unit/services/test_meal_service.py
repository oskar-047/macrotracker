from dataclasses import replace
from datetime import date
from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from src.domain.errors import EntityNotFoundError
from src.domain.models.food_model import Food
from src.domain.models.meal_model import (
    Meal,
    MealCreateIn,
    MealFilters,
    MealListOut,
    MealType,
    MealUpdateIn,
)
from src.interfaces.protocols.food_repo_interface import FoodRepo
from src.interfaces.protocols.meal_repo_interface import MealRepo
from src.services.meal_service import MealService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def meal_repo() -> Mock:
    return create_autospec(MealRepo, instance=True, spec_set=True)


@pytest.fixture
def food_repo() -> Mock:
    return create_autospec(FoodRepo, instance=True, spec_set=True)


@pytest.fixture
def meal_service(meal_repo: Mock, food_repo: Mock) -> MealService:
    return MealService(meal_repo=meal_repo, food_repo=food_repo)


@pytest.fixture
def food() -> Food:
    return Food(
        id=20,
        name="Oats",
        kcal=Decimal("389"),
        protein=Decimal("16.9"),
        carbs=Decimal("66.3"),
        fat=Decimal("6.9"),
    )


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


# === CREATE ===


class TestCreateMeal:
    def test_creates_meal(
        self,
        meal_service: MealService,
        meal_repo: Mock,
        food_repo: Mock,
        meal: Meal,
        food: Food,
    ) -> None:
        data = MealCreateIn(
            food_id=food.id,
            quantity=meal.quantity,
            meal_date=meal.meal_date,
            meal_type=meal.meal_type,
        )
        food_repo.get_by_id.return_value = food
        meal_repo.create.return_value = meal

        result = meal_service.create(USER_ID, data)

        assert result == meal
        food_repo.get_by_id.assert_called_once_with(USER_ID, food.id)
        meal_repo.create.assert_called_once_with(USER_ID, data)

    def test_raises_not_found_when_food_is_unavailable_to_user(
        self, meal_service: MealService, meal_repo: Mock, food_repo: Mock
    ) -> None:
        data = MealCreateIn(
            food_id=999,
            quantity=100,
            meal_date=date(2026, 9, 17),
            meal_type=MealType.BREAKFAST,
        )
        food_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            meal_service.create(USER_ID, data)

        assert exc_info.value.entity == "Food"
        assert exc_info.value.entity_id == data.food_id
        food_repo.get_by_id.assert_called_once_with(USER_ID, data.food_id)
        meal_repo.create.assert_not_called()


# === GET BY ID ===


class TestGetMealById:
    def test_returns_meal(
        self, meal_service: MealService, meal_repo: Mock, meal: Meal
    ) -> None:
        meal_repo.get_by_id.return_value = meal

        result = meal_service.get_by_id(USER_ID, meal.id)

        assert result == meal
        meal_repo.get_by_id.assert_called_once_with(USER_ID, meal.id)

    def test_raises_not_found(self, meal_service: MealService, meal_repo: Mock) -> None:
        meal_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            meal_service.get_by_id(USER_ID, 999)

        assert exc_info.value.entity == "Meal"
        assert exc_info.value.entity_id == 999
        meal_repo.get_by_id.assert_called_once_with(USER_ID, 999)


# === LIST ===


class TestListMeals:
    def test_lists_meals(
        self, meal_service: MealService, meal_repo: Mock, meal: Meal
    ) -> None:
        filters = MealFilters(
            page=2,
            per_page=5,
            from_date=date(2026, 9, 1),
            to_date=date(2026, 9, 30),
        )
        expected = MealListOut(items=[meal], page=2, per_page=5, total=6)
        meal_repo.list_meals.return_value = expected

        result = meal_service.list_meals(USER_ID, filters)

        assert result == expected
        meal_repo.list_meals.assert_called_once_with(USER_ID, filters)


# === UPDATE ===


class TestUpdateMeal:
    def test_updates_meal(
        self, meal_service: MealService, meal_repo: Mock, meal: Meal
    ) -> None:
        data = MealUpdateIn(quantity=150, meal_type=MealType.DINNER, consumed=True)
        updated_meal = replace(
            meal, quantity=150, meal_type=MealType.DINNER, consumed=True
        )
        meal_repo.update.return_value = updated_meal

        result = meal_service.update(USER_ID, meal.id, data)

        assert result == updated_meal
        meal_repo.update.assert_called_once_with(USER_ID, meal.id, data)

    def test_raises_not_found(self, meal_service: MealService, meal_repo: Mock) -> None:
        data = MealUpdateIn(consumed=True)
        meal_repo.update.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            meal_service.update(USER_ID, 999, data)

        assert exc_info.value.entity == "Meal"
        assert exc_info.value.entity_id == 999
        meal_repo.update.assert_called_once_with(USER_ID, 999, data)


# === DELETE ===


class TestDeleteMeal:
    def test_deletes_meal(
        self, meal_service: MealService, meal_repo: Mock, meal: Meal
    ) -> None:
        meal_repo.delete.return_value = True

        result = meal_service.delete(USER_ID, meal.id)

        assert result is None
        meal_repo.delete.assert_called_once_with(USER_ID, meal.id)

    def test_raises_not_found(self, meal_service: MealService, meal_repo: Mock) -> None:
        meal_repo.delete.return_value = False

        with pytest.raises(EntityNotFoundError) as exc_info:
            meal_service.delete(USER_ID, 999)

        assert exc_info.value.entity == "Meal"
        assert exc_info.value.entity_id == 999
        meal_repo.delete.assert_called_once_with(USER_ID, 999)
