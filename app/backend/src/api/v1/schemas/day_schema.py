from datetime import date
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, Field
from src.api.v1.schemas.food_schema import FoodResponse
from src.api.v1.schemas.meal_schema import MealType


class NutritionResponse(BaseModel):
    kcal: Annotated[Decimal, Field(ge=0)]
    protein: Annotated[Decimal, Field(ge=0)]
    carbs: Annotated[Decimal, Field(ge=0)]
    fat: Annotated[Decimal, Field(ge=0)]


class DayMealResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    quantity: Annotated[int, Field(ge=1)]
    meal_date: date
    meal_type: MealType
    consumed: bool
    food: FoodResponse
    nutrition: NutritionResponse


class DayMealsResponse(BaseModel):
    date: date
    items: list[DayMealResponse]


class DaySummaryResponse(BaseModel):
    date: date
    nutrition: NutritionResponse
