from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from decimal import Decimal


@dataclass(frozen=True, slots=True)
class Weight:
    id: int
    date: date
    weight: Decimal


@dataclass(frozen=True, slots=True)
class WeightCreateIn:
    date: date
    weight: Decimal


@dataclass(frozen=True, slots=True)
class WeightFilters:
    page: int = 1
    per_page: int = 20
    from_date: date | None = None
    to_date: date | None = None


@dataclass(frozen=True, slots=True)
class WeightListOut:
    items: list[Weight]
    page: int
    per_page: int
    total: int
