from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal

from src.domain.models.meal_model import Meal
from src.domain.models.weight_model import Weight


@dataclass(frozen=True, slots=True)
class ExportUser:
    id: int
    name: str
    kcal_objective: Decimal
    protein_objective: Decimal
    carbs_objective: Decimal
    fat_objective: Decimal
    created_at: datetime
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class ExportFood:
    id: int
    name: str
    kcal: Decimal
    protein: Decimal
    carbs: Decimal
    fat: Decimal
    deleted_at: datetime | None
    created_at: datetime
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class ExportMeal(Meal):
    created_at: datetime
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class ExportWeight(Weight):
    created_at: datetime
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class ExportConsent:
    purpose: str
    text_version: str
    accepted_at: datetime
    withdrawn_at: datetime | None


@dataclass(frozen=True, slots=True)
class UserExportData:
    user: ExportUser
    foods: list[ExportFood]
    meals: list[ExportMeal]
    weights: list[ExportWeight]
    consents: list[ExportConsent] = field(default_factory=list)
