from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal


@dataclass(frozen=True, slots=True)
class User:
    id: int
    name: str
    kcal_objective: Decimal
    protein_objective: Decimal
    carbs_objective: Decimal
    fat_objective: Decimal
    default_foods_imported: bool = False


@dataclass(frozen=True, slots=True)
class UserCreateIn:
    name: str


@dataclass(frozen=True, slots=True)
class UserUpdateIn:
    name: str | None = None
    kcal_objective: Decimal | None = None
    protein_objective: Decimal | None = None
    carbs_objective: Decimal | None = None
    fat_objective: Decimal | None = None
