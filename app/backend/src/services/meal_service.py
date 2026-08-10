from src.domain.errors import EntityNotFoundError
from src.domain.models.meal_model import (
    Meal,
    MealCreateIn,
    MealFilters,
    MealListOut,
    MealUpdateIn,
)
from src.interfaces.protocols.food_repo_interface import FoodRepo
from src.interfaces.protocols.meal_repo_interface import MealRepo


class MealService:
    def __init__(self, meal_repo: MealRepo, food_repo: FoodRepo) -> None:
        self._meal_repo = meal_repo
        self._food_repo = food_repo

    def create(self, user_id: int, data: MealCreateIn) -> Meal:
        if self._food_repo.get_by_id(user_id, data.food_id) is None:
            raise EntityNotFoundError("Food", data.food_id)
        return self._meal_repo.create(user_id, data)

    def get_by_id(self, user_id: int, meal_id: int) -> Meal:
        meal = self._meal_repo.get_by_id(user_id, meal_id)
        if meal is None:
            raise EntityNotFoundError("Meal", meal_id)
        return meal

    def list_meals(self, user_id: int, filters: MealFilters) -> MealListOut:
        return self._meal_repo.list_meals(user_id, filters)

    def update(self, user_id: int, meal_id: int, data: MealUpdateIn) -> Meal:
        meal = self._meal_repo.update(user_id, meal_id, data)
        if meal is None:
            raise EntityNotFoundError("Meal", meal_id)
        return meal

    def delete(self, user_id: int, meal_id: int) -> None:
        if not self._meal_repo.delete(user_id, meal_id):
            raise EntityNotFoundError("Meal", meal_id)
