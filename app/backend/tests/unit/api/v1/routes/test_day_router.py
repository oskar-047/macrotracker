from datetime import date
from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.day_deps import get_day_service
from src.domain.models.day_model import (
    DayMeal,
    DaySummary,
    DaySummaryFilters,
    Nutrition,
)
from src.domain.models.food_model import Food
from src.domain.models.meal_model import MealType
from src.services.day_service import DayService

USER_ID = 1
TARGET_DATE = date(2026, 9, 20)


@pytest.fixture
def day_service(app: FastAPI) -> Mock:
    service = create_autospec(DayService, instance=True, spec_set=True)
    app.dependency_overrides[get_day_service] = lambda: service
    return service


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
            is_deleted=False,
        ),
        nutrition=nutrition,
    )


@pytest.mark.without_auth_override
class TestDayAuthentication:
    @pytest.mark.parametrize(
        "path",
        [
            "2026-09-20/meals",
            "2026-09-20/summary",
            "summaries?from_date=2026-09-20&to_date=2026-09-21",
        ],
    )
    def test_requires_authentication(
        self,
        client: TestClient,
        day_service: Mock,
        path: str,
    ) -> None:
        response = client.get(f"/api/v1/days/{path}")

        assert response.status_code == 401
        assert day_service.method_calls == []


class TestListDaySummaries:
    def test_lists_daily_nutrition_summaries_for_date_range(
        self,
        client: TestClient,
        day_service: Mock,
        nutrition: Nutrition,
    ) -> None:
        filters = DaySummaryFilters(
            from_date=date(2026, 9, 20),
            to_date=date(2026, 9, 21),
        )
        day_service.list_summaries.return_value = [
            DaySummary(date=date(2026, 9, 20), nutrition=nutrition),
            DaySummary(
                date=date(2026, 9, 21),
                nutrition=Nutrition(
                    kcal=Decimal("0"),
                    protein=Decimal("0"),
                    carbs=Decimal("0"),
                    fat=Decimal("0"),
                ),
            ),
        ]

        response = client.get(
            "/api/v1/days/summaries",
            params={
                "from_date": "2026-09-20",
                "to_date": "2026-09-21",
            },
        )

        assert response.status_code == 200
        assert response.json() == {
            "items": [
                {
                    "date": "2026-09-20",
                    "nutrition": {
                        "kcal": "195.00",
                        "protein": "4.05",
                        "carbs": "42.00",
                        "fat": "0.45",
                    },
                },
                {
                    "date": "2026-09-21",
                    "nutrition": {
                        "kcal": "0",
                        "protein": "0",
                        "carbs": "0",
                        "fat": "0",
                    },
                },
            ]
        }
        day_service.list_summaries.assert_called_once_with(USER_ID, filters)

    @pytest.mark.parametrize(
        "params",
        [
            {"from_date": "2026-09-21", "to_date": "2026-09-20"},
            {"from_date": "2026-01-01", "to_date": "2027-01-02"},
        ],
        ids=["reversed-range", "range-exceeds-366-days"],
    )
    def test_rejects_invalid_date_range(
        self,
        client: TestClient,
        day_service: Mock,
        params: dict[str, str],
    ) -> None:
        response = client.get("/api/v1/days/summaries", params=params)

        assert response.status_code == 422
        day_service.list_summaries.assert_not_called()


class TestListDayMeals:
    def test_lists_detailed_meals_for_day(
        self,
        client: TestClient,
        day_service: Mock,
        day_meal: DayMeal,
    ) -> None:
        day_service.list_meals.return_value = [day_meal]

        response = client.get("/api/v1/days/2026-09-20/meals")

        assert response.status_code == 200
        assert response.json() == {
            "date": "2026-09-20",
            "items": [
                {
                    "id": 10,
                    "quantity": 150,
                    "meal_date": "2026-09-20",
                    "meal_type": "lunch",
                    "consumed": True,
                    "food": {
                        "id": 20,
                        "name": "Rice",
                        "kcal": "130.00",
                        "protein": "2.70",
                        "carbs": "28.00",
                        "fat": "0.30",
                        "is_deleted": False,
                    },
                    "nutrition": {
                        "kcal": "195.00",
                        "protein": "4.05",
                        "carbs": "42.00",
                        "fat": "0.45",
                    },
                }
            ],
        }
        day_service.list_meals.assert_called_once_with(USER_ID, TARGET_DATE)


class TestGetDaySummary:
    def test_gets_nutrition_summary_for_day(
        self,
        client: TestClient,
        day_service: Mock,
        nutrition: Nutrition,
    ) -> None:
        day_service.get_summary.return_value = DaySummary(
            date=TARGET_DATE,
            nutrition=nutrition,
        )

        response = client.get("/api/v1/days/2026-09-20/summary")

        assert response.status_code == 200
        assert response.json() == {
            "date": "2026-09-20",
            "nutrition": {
                "kcal": "195.00",
                "protein": "4.05",
                "carbs": "42.00",
                "fat": "0.45",
            },
        }
        day_service.get_summary.assert_called_once_with(USER_ID, TARGET_DATE)
