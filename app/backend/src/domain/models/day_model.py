from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from decimal import Decimal

from src.domain.models.food_model import Food
from src.domain.models.meal_model import MealType


@dataclass(frozen=True, slots=True)
class Nutrition:
    kcal: Decimal
    protein: Decimal
    carbs: Decimal
    fat: Decimal


@dataclass(frozen=True, slots=True)
class DayMeal:
    id: int
    quantity: int
    meal_date: date
    meal_type: MealType
    consumed: bool
    food: Food
    nutrition: Nutrition


@dataclass(frozen=True, slots=True)
class DaySummary:
    date: date
    nutrition: Nutrition


@dataclass(frozen=True, slots=True)
class DaySummaryFilters:
    from_date: date
    to_date: date
