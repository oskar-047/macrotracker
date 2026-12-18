from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query
from src.api.deps.day_deps import get_day_service
from src.api.deps.session_deps import AuthenticatedUserId
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES
from src.api.v1.schemas.day_schema import (
    DayMealResponse,
    DayMealsResponse,
    DaySummaryListFilters,
    DaySummaryListResponse,
    DaySummaryResponse,
    NutritionResponse,
)
from src.api.v1.schemas.food_schema import FoodResponse
from src.api.v1.schemas.meal_schema import MealType
from src.domain.models.day_model import (
    DayMeal,
    DaySummary,
    DaySummaryFilters,
    Nutrition,
)
from src.services.day_service import DayService

router = APIRouter(prefix="/days", tags=["days"])

TargetDate = Annotated[date, Path()]

SUMMARY_DESCRIPTION = (
    "Daily totals include all recorded meals, regardless of the `consumed` flag."
)


@router.get(
    "/summaries",
    response_model=DaySummaryListResponse,
    description=SUMMARY_DESCRIPTION,
    response_description="Daily nutrition totals for the date range",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def list_day_summaries(
    filters: Annotated[DaySummaryListFilters, Query()],
    user_id: AuthenticatedUserId,
    service: Annotated[DayService, Depends(get_day_service)],
) -> DaySummaryListResponse:
    summaries = service.list_summaries(
        user_id,
        map_summary_filters_to_domain(filters),
    )
    return map_day_summaries_to_response(summaries)


@router.get(
    "/{target_date}/meals",
    response_model=DayMealsResponse,
    response_description="Detailed meals for the day",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def list_day_meals(
    target_date: TargetDate,
    user_id: AuthenticatedUserId,
    service: Annotated[DayService, Depends(get_day_service)],
) -> DayMealsResponse:
    meals = service.list_meals(user_id, target_date)
    return map_day_meals_to_response(target_date, meals)


@router.get(
    "/{target_date}/summary",
    response_model=DaySummaryResponse,
    description=SUMMARY_DESCRIPTION,
    response_description="Nutrition totals for the day",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def get_day_summary(
    target_date: TargetDate,
    user_id: AuthenticatedUserId,
    service: Annotated[DayService, Depends(get_day_service)],
) -> DaySummaryResponse:
    summary = service.get_summary(user_id, target_date)
    return map_day_summary_to_response(summary)


def map_nutrition_to_response(nutrition: Nutrition) -> NutritionResponse:
    return NutritionResponse(
        kcal=nutrition.kcal,
        protein=nutrition.protein,
        carbs=nutrition.carbs,
        fat=nutrition.fat,
    )


def map_day_meal_to_response(meal: DayMeal) -> DayMealResponse:
    return DayMealResponse(
        id=meal.id,
        quantity=meal.quantity,
        meal_date=meal.meal_date,
        meal_type=MealType(meal.meal_type.value),
        consumed=meal.consumed,
        food=FoodResponse.model_validate(meal.food, from_attributes=True),
        nutrition=map_nutrition_to_response(meal.nutrition),
    )


def map_day_meals_to_response(
    target_date: date,
    meals: list[DayMeal],
) -> DayMealsResponse:
    return DayMealsResponse(
        date=target_date,
        items=[map_day_meal_to_response(meal) for meal in meals],
    )


def map_day_summary_to_response(summary: DaySummary) -> DaySummaryResponse:
    return DaySummaryResponse(
        date=summary.date,
        nutrition=map_nutrition_to_response(summary.nutrition),
    )


def map_day_summaries_to_response(
    summaries: list[DaySummary],
) -> DaySummaryListResponse:
    return DaySummaryListResponse(
        items=[map_day_summary_to_response(summary) for summary in summaries],
    )


def map_summary_filters_to_domain(
    filters: DaySummaryListFilters,
) -> DaySummaryFilters:
    return DaySummaryFilters(**filters.model_dump())
