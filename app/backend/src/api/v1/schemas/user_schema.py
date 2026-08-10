from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class UserCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str


class UserUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = None
    kcal_objective: Annotated[Decimal, Field(ge=0)] | None = None
    protein_objective: Annotated[Decimal, Field(ge=0)] | None = None
    carbs_objective: Annotated[Decimal, Field(ge=0)] | None = None
    fat_objective: Annotated[Decimal, Field(ge=0)] | None = None


class UserResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    name: str
    kcal_objective: Annotated[Decimal, Field(ge=0)]
    protein_objective: Annotated[Decimal, Field(ge=0)]
    carbs_objective: Annotated[Decimal, Field(ge=0)]
    fat_objective: Annotated[Decimal, Field(ge=0)]
