from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
from enum import Enum


class FoodSortField(str, Enum):
    NAME = "name"
    KCAL = "kcal"
    PROTEIN = "protein"
    CARBS = "carbs"
    FAT = "fat"


class SortDirection(str, Enum):
    ASC = "asc"
    DESC = "desc"


@dataclass(frozen=True, slots=True)
class Food:
    id: int
    name: str
    kcal: Decimal
    protein: Decimal
    carbs: Decimal
    fat: Decimal
    is_deleted: bool = False


@dataclass(frozen=True, slots=True)
class FoodCreateIn:
    name: str
    kcal: Decimal
    protein: Decimal
    carbs: Decimal
    fat: Decimal


@dataclass(frozen=True, slots=True)
class FoodUpdateIn:
    name: str | None = None
    kcal: Decimal | None = None
    protein: Decimal | None = None
    carbs: Decimal | None = None
    fat: Decimal | None = None


@dataclass(frozen=True, slots=True)
class FoodFilters:
    page: int = 1
    per_page: int = 20
    sort_by: FoodSortField = FoodSortField.NAME
    direction: SortDirection = SortDirection.ASC
    include_deleted: bool = False
    name: str | None = None
    min_word_similarity: float = 0.3


@dataclass(frozen=True, slots=True)
class FoodListOut:
    items: list[Food]
    page: int
    per_page: int
    total: int
