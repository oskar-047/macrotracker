from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from src.db.models.user_orm import User as OrmUser
from src.domain.models.user_model import User, UserCreateIn, UserUpdateIn
from src.interfaces.protocols.user_repo_interface import UserRepo
from src.repositories.postgres.constraint_errors import translate_constraint_errors


class PostgresUserRepo(UserRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, data: UserCreateIn) -> User:
        model = self._map_create_in_to_orm(data)
        self._db.add(model)
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def get_by_id(self, user_id: int) -> User | None:
        stmt = select(OrmUser).where(OrmUser.id == user_id)
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None
        return self._map_orm_to_domain(model)

    def update(self, user_id: int, data: UserUpdateIn) -> User | None:
        stmt = select(OrmUser).where(OrmUser.id == user_id)
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None

        self._apply_update_in_to_orm(model, data)
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def delete(self, user_id: int) -> bool:
        # Let database cascades erase owned records, including archived foods,
        # without ORM relationship handling trying to null their user_id.
        stmt = delete(OrmUser).where(OrmUser.id == user_id).returning(OrmUser.id)
        deleted_user_id = self._db.execute(stmt).scalar_one_or_none()
        return deleted_user_id is not None

    def _map_create_in_to_orm(self, data: UserCreateIn) -> OrmUser:
        return OrmUser(name=data.name)

    def _map_orm_to_domain(self, model: OrmUser) -> User:
        return User(
            id=model.id,
            name=model.name,
            kcal_objective=model.kcal_objective,
            protein_objective=model.protein_objective,
            carbs_objective=model.carbs_objective,
            fat_objective=model.fat_objective,
        )

    def _apply_update_in_to_orm(
        self,
        model: OrmUser,
        data: UserUpdateIn,
    ) -> None:
        if data.name is not None:
            model.name = data.name
        if data.kcal_objective is not None:
            model.kcal_objective = data.kcal_objective
        if data.protein_objective is not None:
            model.protein_objective = data.protein_objective
        if data.carbs_objective is not None:
            model.carbs_objective = data.carbs_objective
        if data.fat_objective is not None:
            model.fat_objective = data.fat_objective
