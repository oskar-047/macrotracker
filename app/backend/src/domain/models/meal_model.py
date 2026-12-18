from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from enum import Enum


class MealType(str, Enum):
    BREAKFAST = "breakfast"
    MID_MORNING = "mid_morning"
    LUNCH = "lunch"
    SNACK = "snack"
    DINNER = "dinner"


@dataclass(frozen=True, slots=True)
class Meal:
    id: int
    food_id: int
    quantity: int
    meal_date: date
    meal_type: MealType
    # Visual reminder only. All recorded meals count toward nutrition totals.
    consumed: bool


@dataclass(frozen=True, slots=True)
class MealCreateIn:
    food_id: int
    quantity: int
    meal_date: date
    meal_type: MealType


@dataclass(frozen=True, slots=True)
class MealUpdateIn:
    quantity: int | None = None
    meal_date: date | None = None
    meal_type: MealType | None = None
    consumed: bool | None = None


@dataclass(frozen=True, slots=True)
class MealFilters:
    page: int = 1
    per_page: int = 20
    from_date: date | None = None
    to_date: date | None = None


@dataclass(frozen=True, slots=True)
class MealListOut:
    items: list[Meal]
    page: int
    per_page: int
    total: int
