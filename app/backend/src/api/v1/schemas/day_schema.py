from datetime import date
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, model_validator
from src.api.v1.schemas.food_schema import FoodResponse
from src.api.v1.schemas.meal_schema import CONSUMED_DESCRIPTION, MealType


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
    consumed: Annotated[bool, Field(description=CONSUMED_DESCRIPTION)]
    food: FoodResponse
    nutrition: NutritionResponse


class DayMealsResponse(BaseModel):
    date: date
    items: list[DayMealResponse]


class DaySummaryResponse(BaseModel):
    date: date
    nutrition: NutritionResponse


class DaySummaryListResponse(BaseModel):
    items: list[DaySummaryResponse]


class DaySummaryListFilters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    from_date: date
    to_date: date

    @model_validator(mode="after")
    def validate_date_range(self) -> "DaySummaryListFilters":
        if self.to_date < self.from_date:
            raise ValueError("to_date must be greater than or equal to from_date")
        if (self.to_date - self.from_date).days + 1 > 366:
            raise ValueError("date range cannot exceed 366 days")
        return self
