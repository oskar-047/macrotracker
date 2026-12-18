from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class UserCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Annotated[str, Field(min_length=1)]


class UserUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Annotated[str, Field(min_length=1)] | None = None
    kcal_objective: Annotated[Decimal, Field(ge=0, le=99999)] | None = None
    protein_objective: Annotated[Decimal, Field(ge=0, le=5000)] | None = None
    carbs_objective: Annotated[Decimal, Field(ge=0, le=5000)] | None = None
    fat_objective: Annotated[Decimal, Field(ge=0, le=5000)] | None = None


class UserResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    name: str
    kcal_objective: Annotated[Decimal, Field(ge=0)]
    protein_objective: Annotated[Decimal, Field(ge=0)]
    carbs_objective: Annotated[Decimal, Field(ge=0)]
    fat_objective: Annotated[Decimal, Field(ge=0)]
    default_foods_imported: bool
