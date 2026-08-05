from typing import Protocol

from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodListOut,
    FoodUpdateIn,
)


class FoodRepo(Protocol):
    def create(self, user_id: int, data: FoodCreateIn) -> Food: ...

    def get_by_id(self, user_id: int, food_id: int) -> Food | None: ...

    def list_foods(self, user_id: int, filters: FoodFilters) -> FoodListOut: ...

    def update(
        self,
        user_id: int,
        food_id: int,
        data: FoodUpdateIn,
    ) -> Food | None: ...

    def soft_delete(self, user_id: int, food_id: int) -> bool: ...
