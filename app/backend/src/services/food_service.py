import json
from decimal import Decimal
from pathlib import Path

from src.domain.errors import ConflictError, EntityNotFoundError, ProblemType
from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodListOut,
    FoodUpdateIn,
)
from src.interfaces.protocols.food_repo_interface import FoodRepo


def _load_default_foods(language: str) -> list[FoodCreateIn]:
    # USDA FoodData Central, SR Legacy. Nutrients are per 100 g of edible food.
    path = Path(__file__).resolve().parents[1] / "catalogs" / "default_foods.json"
    with path.open(encoding="utf-8") as file:
        catalog = json.load(file, parse_float=Decimal, parse_int=Decimal)
    if not catalog:
        raise ValueError("The default food catalog is empty.")
    return [
        FoodCreateIn(
            name=item["name"][language],
            kcal=item["kcal"],
            protein=item["protein"],
            carbs=item["carbs"],
            fat=item["fat"],
        )
        for item in catalog
    ]


class FoodService:
    def __init__(self, food_repo: FoodRepo) -> None:
        self._food_repo = food_repo

    def create(self, user_id: int, data: FoodCreateIn) -> Food:
        return self._food_repo.create(user_id, data)

    def import_defaults(self, user_id: int, language: str) -> int:
        foods = _load_default_foods(language)
        imported = self._food_repo.import_defaults(user_id, foods)
        if imported is None:
            raise EntityNotFoundError("User", user_id)
        if not imported:
            raise ConflictError(
                "Default foods have already been imported for this account.",
                ProblemType.DEFAULT_FOODS_ALREADY_IMPORTED,
            )
        return len(foods)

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
