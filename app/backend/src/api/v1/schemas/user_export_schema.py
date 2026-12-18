from datetime import datetime, timezone
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, Field
from src.api.v1.schemas.meal_schema import MealResponse
from src.api.v1.schemas.weight_schema import WeightResponse


class ExportUserResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    name: str
    kcal_objective: Annotated[Decimal, Field(ge=0)]
    protein_objective: Annotated[Decimal, Field(ge=0)]
    carbs_objective: Annotated[Decimal, Field(ge=0)]
    fat_objective: Annotated[Decimal, Field(ge=0)]
    created_at: datetime
    updated_at: datetime


class ExportFoodResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    name: str
    kcal: Annotated[Decimal, Field(ge=0)]
    protein: Annotated[Decimal, Field(ge=0)]
    carbs: Annotated[Decimal, Field(ge=0)]
    fat: Annotated[Decimal, Field(ge=0)]
    deleted_at: datetime | None
    created_at: datetime
    updated_at: datetime


class ExportMealResponse(MealResponse):
    created_at: datetime
    updated_at: datetime


class ExportWeightResponse(WeightResponse):
    created_at: datetime
    updated_at: datetime


class ExportConsentResponse(BaseModel):
    purpose: str
    text_version: str
    accepted_at: datetime
    withdrawn_at: datetime | None


class UserExportResponse(BaseModel):
    schema_version: Literal[1] = 1
    exported_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    user: ExportUserResponse
    foods: list[ExportFoodResponse]
    meals: list[ExportMealResponse]
    weights: list[ExportWeightResponse]
    consents: list[ExportConsentResponse] = Field(default_factory=list)
