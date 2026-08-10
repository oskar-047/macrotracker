from src.domain.errors import EntityNotFoundError
from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodListOut,
    FoodUpdateIn,
)
from src.interfaces.protocols.food_repo_interface import FoodRepo


class FoodService:
    def __init__(self, food_repo: FoodRepo) -> None:
        self._food_repo = food_repo

    def create(self, user_id: int, data: FoodCreateIn) -> Food:
        return self._food_repo.create(user_id, data)

    def get_by_id(self, user_id: int, food_id: int) -> Food:
        food = self._food_repo.get_by_id(user_id, food_id)
        if food is None:
            raise EntityNotFoundError("Food", food_id)
        return food

    def list_foods(self, user_id: int, filters: FoodFilters) -> FoodListOut:
        return self._food_repo.list_foods(user_id, filters)

    def update(self, user_id: int, food_id: int, data: FoodUpdateIn) -> Food:
        food = self._food_repo.update(user_id, food_id, data)
        if food is None:
            raise EntityNotFoundError("Food", food_id)
        return food

    def soft_delete(self, user_id: int, food_id: int) -> None:
        if not self._food_repo.soft_delete(user_id, food_id):
            raise EntityNotFoundError("Food", food_id)
