from typing import Protocol

from src.domain.models.meal_model import (
    Meal,
    MealCreateIn,
    MealFilters,
    MealListOut,
    MealUpdateIn,
)


class MealRepo(Protocol):
    def create(self, user_id: int, data: MealCreateIn) -> Meal: ...

    def get_by_id(self, user_id: int, meal_id: int) -> Meal | None: ...

    def list_meals(self, user_id: int, filters: MealFilters) -> MealListOut: ...

    def update(
        self,
        user_id: int,
        meal_id: int,
        data: MealUpdateIn,
    ) -> Meal | None: ...

    def delete(self, user_id: int, meal_id: int) -> bool: ...
