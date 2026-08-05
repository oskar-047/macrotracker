from sqlalchemy import func, select
from sqlalchemy.orm import Session
from src.db.models.meal_orm import Meal as OrmMeal
from src.domain.models.meal_model import (
    Meal,
    MealCreateIn,
    MealFilters,
    MealListOut,
    MealType,
    MealUpdateIn,
)
from src.interfaces.protocols.meal_repo_interface import MealRepo
from src.repositories.postgres.constraint_errors import translate_constraint_errors


class PostgresMealRepo(MealRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def _map_create_in_to_orm(
        self,
        user_id: int,
        data: MealCreateIn,
    ) -> OrmMeal:
        return OrmMeal(
            user_id=user_id,
            food_id=data.food_id,
            quantity=data.quantity,
            meal_date=data.meal_date,
            meal_type=data.meal_type.value,
        )

    def _map_orm_to_domain(self, model: OrmMeal) -> Meal:
        return Meal(
            id=model.id,
            food_id=model.food_id,
            quantity=model.quantity,
            meal_date=model.meal_date,
            meal_type=MealType(model.meal_type),
            consumed=model.consumed,
        )

    def _apply_update_in_to_orm(
        self,
        model: OrmMeal,
        data: MealUpdateIn,
    ) -> None:
        if data.quantity is not None:
            model.quantity = data.quantity
        if data.meal_date is not None:
            model.meal_date = data.meal_date
        if data.meal_type is not None:
            model.meal_type = data.meal_type.value
        if data.consumed is not None:
            model.consumed = data.consumed

    def create(self, user_id: int, data: MealCreateIn) -> Meal:
        model = self._map_create_in_to_orm(user_id, data)
        self._db.add(model)
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def get_by_id(self, user_id: int, meal_id: int) -> Meal | None:
        stmt = select(OrmMeal).where(
            OrmMeal.id == meal_id,
            OrmMeal.user_id == user_id,
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None
        return self._map_orm_to_domain(model)

    def list_meals(self, user_id: int, filters: MealFilters) -> MealListOut:
        conditions = [OrmMeal.user_id == user_id]
        if filters.from_date is not None:
            conditions.append(OrmMeal.meal_date >= filters.from_date)
        if filters.to_date is not None:
            conditions.append(OrmMeal.meal_date <= filters.to_date)

        count_stmt = select(func.count()).select_from(OrmMeal).where(*conditions)
        total = self._db.execute(count_stmt).scalar_one()
        offset = (filters.page - 1) * filters.per_page
        items_stmt = (
            select(OrmMeal)
            .where(*conditions)
            .order_by(OrmMeal.meal_date.desc(), OrmMeal.id.asc())
            .offset(offset)
            .limit(filters.per_page)
        )
        models = self._db.execute(items_stmt).scalars().all()
        return MealListOut(
            items=[self._map_orm_to_domain(model) for model in models],
            page=filters.page,
            per_page=filters.per_page,
            total=total,
        )

    def update(
        self,
        user_id: int,
        meal_id: int,
        data: MealUpdateIn,
    ) -> Meal | None:
        stmt = select(OrmMeal).where(
            OrmMeal.id == meal_id,
            OrmMeal.user_id == user_id,
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None

        self._apply_update_in_to_orm(model, data)
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def delete(self, user_id: int, meal_id: int) -> bool:
        stmt = select(OrmMeal).where(
            OrmMeal.id == meal_id,
            OrmMeal.user_id == user_id,
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return False

        self._db.delete(model)
        self._db.flush()
        return True
