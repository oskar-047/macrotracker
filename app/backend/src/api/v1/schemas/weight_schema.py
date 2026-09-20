from datetime import date
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class WeightCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    date: date
    weight: Annotated[Decimal, Field(gt=0, le=Decimal("999.999"))]


class WeightResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    date: date
    weight: Annotated[Decimal, Field(gt=0)]


class WeightListResponse(BaseModel):
    items: list[WeightResponse]
    page: Annotated[int, Field(ge=1)]
    per_page: Annotated[int, Field(ge=1)]
    total: Annotated[int, Field(ge=0)]


class WeightListFilters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    page: Annotated[int, Field(ge=1)] = 1
    per_page: Annotated[int, Field(ge=1, le=100)] = 20
    from_date: date | None = None
    to_date: date | None = None
