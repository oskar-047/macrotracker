from datetime import datetime, timezone

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session
from sqlalchemy.sql.elements import ColumnElement
from src.db.models.food_orm import Food as OrmFood
from src.db.models.user_orm import User as OrmUser
from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodListOut,
    FoodSortField,
    FoodUpdateIn,
    SortDirection,
)
from src.interfaces.protocols.food_repo_interface import FoodRepo
from src.repositories.postgres.constraint_errors import translate_constraint_errors


class PostgresFoodRepo(FoodRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, user_id: int, data: FoodCreateIn) -> Food:
        model = self._map_create_in_to_orm(user_id, data)
        self._db.add(model)
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def import_defaults(self, user_id: int, foods: list[FoodCreateIn]) -> bool | None:
        # Claim the import atomically before inserting any foods.
        stmt = (
            update(OrmUser)
            .where(OrmUser.id == user_id, OrmUser.default_foods_imported.is_(False))
            .values(default_foods_imported=True)
            .returning(OrmUser.id)
        )
        if self._db.execute(stmt).scalar_one_or_none() is None:
            user_exists = select(OrmUser.id).where(OrmUser.id == user_id).exists()
            return False if self._db.scalar(select(user_exists)) else None

        self._db.add_all(self._map_create_in_to_orm(user_id, food) for food in foods)
        with translate_constraint_errors():
            self._db.flush()
        return True

    def get_by_id(self, user_id: int, food_id: int) -> Food | None:
        stmt = select(OrmFood).where(
            OrmFood.id == food_id,
            OrmFood.user_id == user_id,
            OrmFood.deleted_at.is_(None),
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None
        return self._map_orm_to_domain(model)

    def list_foods(self, user_id: int, filters: FoodFilters) -> FoodListOut:
        conditions = [OrmFood.user_id == user_id]
        if not filters.include_deleted:
            conditions.append(OrmFood.deleted_at.is_(None))
        score: ColumnElement[float] | None = None
        if filters.name is not None:
            score = func.word_similarity(filters.name, OrmFood.name)
            conditions.append(score >= filters.min_word_similarity)

        count_stmt = select(func.count()).select_from(OrmFood).where(*conditions)
        total = self._db.execute(count_stmt).scalar_one()

        sort_columns = {
            FoodSortField.NAME: OrmFood.name,
            FoodSortField.KCAL: OrmFood.kcal,
            FoodSortField.PROTEIN: OrmFood.protein,
            FoodSortField.CARBS: OrmFood.carbs,
            FoodSortField.FAT: OrmFood.fat,
        }
        sort_column = sort_columns[filters.sort_by]
        secondary_order = (
            sort_column.desc()
            if filters.direction == SortDirection.DESC
            else sort_column.asc()
        )
        order_by = [secondary_order, OrmFood.id.asc()]
        if score is not None:
            order_by.insert(0, score.desc())
        offset = (filters.page - 1) * filters.per_page
        items_stmt = (
            select(OrmFood)
            .where(*conditions)
            .order_by(*order_by)
            .offset(offset)
            .limit(filters.per_page)
        )
        models = self._db.execute(items_stmt).scalars().all()
        return FoodListOut(
            items=[self._map_orm_to_domain(model) for model in models],
            page=filters.page,
            per_page=filters.per_page,
            total=total,
        )

    def update(
        self,
        user_id: int,
        food_id: int,
        data: FoodUpdateIn,
    ) -> Food | None:
        stmt = select(OrmFood).where(
            OrmFood.id == food_id,
            OrmFood.user_id == user_id,
            OrmFood.deleted_at.is_(None),
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None

        model.name = data.name
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def soft_delete(self, user_id: int, food_id: int) -> bool:
        stmt = select(OrmFood).where(
            OrmFood.id == food_id,
            OrmFood.user_id == user_id,
            OrmFood.deleted_at.is_(None),
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return False

        model.deleted_at = datetime.now(timezone.utc)
        self._db.flush()
        return True

    def _map_create_in_to_orm(
        self,
        user_id: int,
        data: FoodCreateIn,
    ) -> OrmFood:
        return OrmFood(
            user_id=user_id,
            name=data.name,
            kcal=data.kcal,
            protein=data.protein,
            carbs=data.carbs,
            fat=data.fat,
        )

    def _map_orm_to_domain(self, model: OrmFood) -> Food:
        return Food(
            id=model.id,
            name=model.name,
            kcal=model.kcal,
            protein=model.protein,
            carbs=model.carbs,
            fat=model.fat,
            is_deleted=model.deleted_at is not None,
        )
