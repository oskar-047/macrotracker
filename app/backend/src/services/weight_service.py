from datetime import date

from src.domain.errors import EntityNotFoundError
from src.domain.models.weight_model import (
    Weight,
    WeightCreateIn,
    WeightFilters,
    WeightListOut,
)
from src.interfaces.protocols.weight_repo_interface import WeightRepo


class WeightService:
    def __init__(self, weight_repo: WeightRepo) -> None:
        self._weight_repo = weight_repo

    def upsert(self, user_id: int, data: WeightCreateIn) -> Weight:
        return self._weight_repo.upsert(user_id, data)

    def get_by_id(self, user_id: int, weight_id: int) -> Weight:
        weight = self._weight_repo.get_by_id(user_id, weight_id)
        if weight is None:
            raise EntityNotFoundError("Weight", weight_id)
        return weight

    def try_get_by_date(self, user_id: int, weight_date: date) -> Weight | None:
        return self._weight_repo.get_by_date(user_id, weight_date)

    def list_weights(self, user_id: int, filters: WeightFilters) -> WeightListOut:
        return self._weight_repo.list_weights(user_id, filters)

    def delete(self, user_id: int, weight_id: int) -> None:
        if not self._weight_repo.delete(user_id, weight_id):
            raise EntityNotFoundError("Weight", weight_id)
