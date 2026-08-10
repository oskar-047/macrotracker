from datetime import date

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session
from src.db.models.weight_orm import Weight as OrmWeight
from src.domain.models.weight_model import (
    Weight,
    WeightCreateIn,
    WeightFilters,
    WeightListOut,
)
from src.interfaces.protocols.weight_repo_interface import WeightRepo
from src.repositories.postgres.constraint_errors import translate_constraint_errors


class PostgresWeightRepo(WeightRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def _map_orm_to_domain(self, model: OrmWeight) -> Weight:
        return Weight(id=model.id, date=model.date, weight=model.weight)

    def upsert(self, user_id: int, data: WeightCreateIn) -> Weight:
        stmt = (
            insert(OrmWeight)
            .values(
                user_id=user_id,
                date=data.date,
                weight=data.weight,
            )
            .on_conflict_do_update(
                index_elements=[OrmWeight.user_id, OrmWeight.date],
                set_={
                    "weight": data.weight,
                    "updated_at": func.now(),
                },
            )
            .returning(OrmWeight)
        )
        with translate_constraint_errors():
            model = self._db.execute(stmt).scalar_one()
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def get_by_id(self, user_id: int, weight_id: int) -> Weight | None:
        stmt = select(OrmWeight).where(
            OrmWeight.id == weight_id,
            OrmWeight.user_id == user_id,
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None
        return self._map_orm_to_domain(model)

    def get_by_date(self, user_id: int, weight_date: date) -> Weight | None:
        stmt = select(OrmWeight).where(
            OrmWeight.date == weight_date,
            OrmWeight.user_id == user_id,
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None
        return self._map_orm_to_domain(model)

    def list_weights(self, user_id: int, filters: WeightFilters) -> WeightListOut:
        conditions = [OrmWeight.user_id == user_id]
        if filters.from_date is not None:
            conditions.append(OrmWeight.date >= filters.from_date)
        if filters.to_date is not None:
            conditions.append(OrmWeight.date <= filters.to_date)

        count_stmt = select(func.count()).select_from(OrmWeight).where(*conditions)
        total = self._db.execute(count_stmt).scalar_one()
        offset = (filters.page - 1) * filters.per_page
        items_stmt = (
            select(OrmWeight)
            .where(*conditions)
            .order_by(OrmWeight.date.desc(), OrmWeight.id.asc())
            .offset(offset)
            .limit(filters.per_page)
        )
        models = self._db.execute(items_stmt).scalars().all()
        return WeightListOut(
            items=[self._map_orm_to_domain(model) for model in models],
            page=filters.page,
            per_page=filters.per_page,
            total=total,
        )

    def delete(self, user_id: int, weight_id: int) -> bool:
        stmt = select(OrmWeight).where(
            OrmWeight.id == weight_id,
            OrmWeight.user_id == user_id,
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return False

        self._db.delete(model)
        self._db.flush()
        return True
