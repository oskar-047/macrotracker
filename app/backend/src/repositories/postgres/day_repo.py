from datetime import date
from decimal import Decimal

from sqlalchemy import and_, func, literal, select
from sqlalchemy.orm import Session
from src.db.models.food_orm import Food as OrmFood
from src.db.models.meal_orm import Meal as OrmMeal
from src.domain.models.day_model import (
    DayMeal,
    DaySummary,
    DaySummaryFilters,
    Nutrition,
)
from src.domain.models.food_model import Food
from src.domain.models.meal_model import MealType
from src.interfaces.protocols.day_repo_interface import DayRepo


class PostgresDayRepo(DayRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def _join_food(self):
        return and_(
            OrmFood.id == OrmMeal.food_id,
            OrmFood.user_id == OrmMeal.user_id,
        )

    def list_meals(self, user_id: int, target_date: date) -> list[DayMeal]:
        stmt = (
            select(OrmMeal, OrmFood)
            .join(OrmFood, self._join_food())
            .where(
                OrmMeal.user_id == user_id,
                OrmMeal.meal_date == target_date,
            )
            .order_by(OrmMeal.created_at.asc(), OrmMeal.id.asc())
        )
        rows = self._db.execute(stmt).tuples().all()
        return [self._map_meal_to_domain(meal, food) for meal, food in rows]

    def get_summary(self, user_id: int, target_date: date) -> DaySummary:
        quantity_factor = OrmMeal.quantity / literal(Decimal("100"))
        stmt = (
            select(
                func.coalesce(
                    func.sum(OrmFood.kcal * quantity_factor),
                    literal(Decimal("0")),
                ),
                func.coalesce(
                    func.sum(OrmFood.protein * quantity_factor),
                    literal(Decimal("0")),
                ),
                func.coalesce(
                    func.sum(OrmFood.carbs * quantity_factor),
                    literal(Decimal("0")),
                ),
                func.coalesce(
                    func.sum(OrmFood.fat * quantity_factor),
                    literal(Decimal("0")),
                ),
            )
            .select_from(OrmMeal)
            .join(OrmFood, self._join_food())
            .where(
                OrmMeal.user_id == user_id,
                OrmMeal.meal_date == target_date,
            )
        )
        kcal, protein, carbs, fat = self._db.execute(stmt).one()
        return DaySummary(
            date=target_date,
            nutrition=Nutrition(
                kcal=kcal,
                protein=protein,
                carbs=carbs,
                fat=fat,
            ),
        )

    def list_summaries(
        self,
        user_id: int,
        filters: DaySummaryFilters,
    ) -> list[DaySummary]:
        quantity_factor = OrmMeal.quantity / literal(Decimal("100"))
        stmt = (
            select(
                OrmMeal.meal_date,
                func.sum(OrmFood.kcal * quantity_factor),
                func.sum(OrmFood.protein * quantity_factor),
                func.sum(OrmFood.carbs * quantity_factor),
                func.sum(OrmFood.fat * quantity_factor),
            )
            .select_from(OrmMeal)
            .join(OrmFood, self._join_food())
            .where(
                OrmMeal.user_id == user_id,
                OrmMeal.meal_date >= filters.from_date,
                OrmMeal.meal_date <= filters.to_date,
            )
            .group_by(OrmMeal.meal_date)
            .order_by(OrmMeal.meal_date.asc())
        )
        rows = self._db.execute(stmt).tuples().all()
        return [
            DaySummary(
                date=meal_date,
                nutrition=Nutrition(
                    kcal=kcal,
                    protein=protein,
                    carbs=carbs,
                    fat=fat,
                ),
            )
            for meal_date, kcal, protein, carbs, fat in rows
        ]

    def _map_food_to_domain(self, model: OrmFood) -> Food:
        return Food(
            id=model.id,
            name=model.name,
            kcal=model.kcal,
            protein=model.protein,
            carbs=model.carbs,
            fat=model.fat,
            is_deleted=model.deleted_at is not None,
        )

    def _map_meal_to_domain(self, meal: OrmMeal, food: OrmFood) -> DayMeal:
        quantity_factor = Decimal(meal.quantity) / Decimal("100")
        nutrition = Nutrition(
            kcal=food.kcal * quantity_factor,
            protein=food.protein * quantity_factor,
            carbs=food.carbs * quantity_factor,
            fat=food.fat * quantity_factor,
        )
        return DayMeal(
            id=meal.id,
            quantity=meal.quantity,
            meal_date=meal.meal_date,
            meal_type=MealType(meal.meal_type),
            consumed=meal.consumed,
            food=self._map_food_to_domain(food),
            nutrition=nutrition,
        )
