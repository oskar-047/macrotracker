from decimal import Decimal
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


class FoodSortField(str, Enum):
    NAME = "name"
    KCAL = "kcal"
    PROTEIN = "protein"
    CARBS = "carbs"
    FAT = "fat"


class SortDirection(str, Enum):
    ASC = "asc"
    DESC = "desc"


class FoodCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Annotated[str, Field(min_length=1)]
    kcal: Annotated[Decimal, Field(ge=0, le=900)]
    protein: Annotated[Decimal, Field(ge=0, le=100)]
    carbs: Annotated[Decimal, Field(ge=0, le=100)]
    fat: Annotated[Decimal, Field(ge=0, le=100)]


class FoodUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Annotated[str, Field(min_length=1)] | None = None
    kcal: Annotated[Decimal, Field(ge=0, le=900)] | None = None
    protein: Annotated[Decimal, Field(ge=0, le=100)] | None = None
    carbs: Annotated[Decimal, Field(ge=0, le=100)] | None = None
    fat: Annotated[Decimal, Field(ge=0, le=100)] | None = None


class FoodResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    name: str
    kcal: Annotated[Decimal, Field(ge=0)]
    protein: Annotated[Decimal, Field(ge=0)]
    carbs: Annotated[Decimal, Field(ge=0)]
    fat: Annotated[Decimal, Field(ge=0)]
    is_deleted: bool


class FoodListResponse(BaseModel):
    items: list[FoodResponse]
    page: Annotated[int, Field(ge=1)]
    per_page: Annotated[int, Field(ge=1)]
    total: Annotated[int, Field(ge=0)]


class FoodListFilters(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: (
        Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)] | None
    ) = None
    min_word_similarity: Annotated[float, Field(ge=0, le=1)] = 0.3
    page: Annotated[int, Field(ge=1)] = 1
    per_page: Annotated[int, Field(ge=1, le=100)] = 20
    sort_by: FoodSortField = FoodSortField.NAME
    direction: SortDirection = SortDirection.ASC
    include_deleted: bool = False
