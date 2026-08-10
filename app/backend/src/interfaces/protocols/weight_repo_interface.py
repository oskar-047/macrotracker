from datetime import date
from typing import Protocol

from src.domain.models.weight_model import (
    Weight,
    WeightCreateIn,
    WeightFilters,
    WeightListOut,
)


class WeightRepo(Protocol):
    def upsert(self, user_id: int, data: WeightCreateIn) -> Weight: ...

    def get_by_id(self, user_id: int, weight_id: int) -> Weight | None: ...

    def get_by_date(self, user_id: int, weight_date: date) -> Weight | None: ...

    def list_weights(self, user_id: int, filters: WeightFilters) -> WeightListOut: ...

    def delete(self, user_id: int, weight_id: int) -> bool: ...
