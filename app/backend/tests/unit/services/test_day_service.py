from datetime import date
from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from src.domain.models.day_model import (
    DayMeal,
    DaySummary,
    DaySummaryFilters,
    Nutrition,
)
from src.domain.models.food_model import Food
from src.domain.models.meal_model import MealType
from src.interfaces.protocols.day_repo_interface import DayRepo
from src.services.day_service import DayService

USER_ID = 1
TARGET_DATE = date(2026, 9, 20)


@pytest.fixture
def day_repo() -> Mock:
    return create_autospec(DayRepo, instance=True, spec_set=True)


@pytest.fixture
def day_service(day_repo: Mock) -> DayService:
    return DayService(day_repo=day_repo)


@pytest.fixture
def nutrition() -> Nutrition:
    return Nutrition(
        kcal=Decimal("195.00"),
        protein=Decimal("4.05"),
        carbs=Decimal("42.00"),
        fat=Decimal("0.45"),
    )


@pytest.fixture
def day_meal(nutrition: Nutrition) -> DayMeal:
    return DayMeal(
        id=10,
        quantity=150,
        meal_date=TARGET_DATE,
        meal_type=MealType.LUNCH,
        consumed=True,
        food=Food(
            id=20,
            name="Rice",
            kcal=Decimal("130.00"),
            protein=Decimal("2.70"),
            carbs=Decimal("28.00"),
            fat=Decimal("0.30"),
        ),
        nutrition=nutrition,
    )


class TestListDayMeals:
    def test_lists_day_meals(
        self,
        day_service: DayService,
        day_repo: Mock,
        day_meal: DayMeal,
    ) -> None:
        day_repo.list_meals.return_value = [day_meal]

        result = day_service.list_meals(USER_ID, TARGET_DATE)

        assert result == [day_meal]
        day_repo.list_meals.assert_called_once_with(USER_ID, TARGET_DATE)


class TestGetDaySummary:
    def test_gets_day_summary(
        self,
        day_service: DayService,
        day_repo: Mock,
        nutrition: Nutrition,
    ) -> None:
        summary = DaySummary(date=TARGET_DATE, nutrition=nutrition)
        day_repo.get_summary.return_value = summary

        result = day_service.get_summary(USER_ID, TARGET_DATE)

        assert result == summary
        day_repo.get_summary.assert_called_once_with(USER_ID, TARGET_DATE)


class TestListDaySummaries:
    def test_lists_every_day_in_range_and_fills_missing_days_with_zero(
        self,
        day_service: DayService,
        day_repo: Mock,
        nutrition: Nutrition,
    ) -> None:
        filters = DaySummaryFilters(
            from_date=date(2026, 9, 19),
            to_date=date(2026, 9, 21),
        )
        day_repo.list_summaries.return_value = [
            DaySummary(date=TARGET_DATE, nutrition=nutrition)
        ]

        result = day_service.list_summaries(USER_ID, filters)

        assert [summary.date for summary in result] == [
            date(2026, 9, 19),
            date(2026, 9, 20),
            date(2026, 9, 21),
        ]
        assert result[0].nutrition == Nutrition(
            kcal=Decimal("0"),
            protein=Decimal("0"),
            carbs=Decimal("0"),
            fat=Decimal("0"),
        )
        assert result[1] == DaySummary(date=TARGET_DATE, nutrition=nutrition)
        assert result[2].nutrition == Nutrition(
            kcal=Decimal("0"),
            protein=Decimal("0"),
            carbs=Decimal("0"),
            fat=Decimal("0"),
        )
        day_repo.list_summaries.assert_called_once_with(USER_ID, filters)
