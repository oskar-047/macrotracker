from datetime import date
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

CONSUMED_DESCRIPTION = (
    "Whether the user has marked the meal as eaten. This is a visual reminder only. "
    "The meal counts toward nutrition totals even when `consumed` is false."
)


class MealType(str, Enum):
    BREAKFAST = "breakfast"
    MID_MORNING = "mid_morning"
    LUNCH = "lunch"
    SNACK = "snack"
    DINNER = "dinner"


class MealCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    food_id: Annotated[int, Field(ge=1)]
    quantity: Annotated[int, Field(ge=1, le=10000)]
    meal_date: date
    meal_type: MealType


class MealUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    quantity: Annotated[int, Field(ge=1, le=10000)] | None = None
    meal_date: date | None = None
    meal_type: MealType | None = None
    consumed: Annotated[bool | None, Field(description=CONSUMED_DESCRIPTION)] = None


class MealResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    food_id: Annotated[int, Field(ge=1)]
    quantity: Annotated[int, Field(ge=1)]
    meal_date: date
    meal_type: MealType
    consumed: Annotated[bool, Field(description=CONSUMED_DESCRIPTION)]


class MealListResponse(BaseModel):
    items: list[MealResponse]
    page: Annotated[int, Field(ge=1)]
    per_page: Annotated[int, Field(ge=1)]
    total: Annotated[int, Field(ge=0)]


class MealListFilters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    page: Annotated[int, Field(ge=1)] = 1
    per_page: Annotated[int, Field(ge=1, le=100)] = 20
    from_date: date | None = None
    to_date: date | None = None
