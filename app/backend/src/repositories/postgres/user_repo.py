from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from src.db.models.consent_orm import Consent as OrmConsent
from src.db.models.food_orm import Food as OrmFood
from src.db.models.meal_orm import Meal as OrmMeal
from src.db.models.user_orm import User as OrmUser
from src.db.models.weight_orm import Weight as OrmWeight
from src.domain.models.meal_model import MealType
from src.domain.models.user_export_model import (
    ExportConsent,
    ExportFood,
    ExportMeal,
    ExportUser,
    ExportWeight,
    UserExportData,
)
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

    def get_export_data(self, user_id: int) -> UserExportData | None:
        user = self._db.execute(
            select(OrmUser).where(OrmUser.id == user_id)
        ).scalar_one_or_none()
        if user is None:
            return None

        foods_stmt = (
            select(OrmFood).where(OrmFood.user_id == user_id).order_by(OrmFood.id)
        )
        meals_stmt = (
            select(OrmMeal).where(OrmMeal.user_id == user_id).order_by(OrmMeal.id)
        )
        weights_stmt = (
            select(OrmWeight).where(OrmWeight.user_id == user_id).order_by(OrmWeight.id)
        )
        consents_stmt = (
            select(OrmConsent)
            .where(OrmConsent.user_id == user_id)
            .order_by(OrmConsent.id)
        )
        foods = self._db.execute(foods_stmt).scalars().all()
        meals = self._db.execute(meals_stmt).scalars().all()
        weights = self._db.execute(weights_stmt).scalars().all()
        consents = self._db.execute(consents_stmt).scalars().all()

        return UserExportData(
            consents=[
                ExportConsent(
                    purpose=consent.purpose,
                    text_version=consent.text_version,
                    accepted_at=consent.accepted_at,
                    withdrawn_at=consent.withdrawn_at,
                )
                for consent in consents
            ],
            user=ExportUser(
                id=user.id,
                name=user.name,
                kcal_objective=user.kcal_objective,
                protein_objective=user.protein_objective,
                carbs_objective=user.carbs_objective,
                fat_objective=user.fat_objective,
                created_at=user.created_at,
                updated_at=user.updated_at,
            ),
            foods=[
                ExportFood(
                    id=food.id,
                    name=food.name,
                    kcal=food.kcal,
                    protein=food.protein,
                    carbs=food.carbs,
                    fat=food.fat,
                    deleted_at=food.deleted_at,
                    created_at=food.created_at,
                    updated_at=food.updated_at,
                )
                for food in foods
            ],
            meals=[
                ExportMeal(
                    id=meal.id,
                    food_id=meal.food_id,
                    quantity=meal.quantity,
                    meal_date=meal.meal_date,
                    meal_type=MealType(meal.meal_type),
                    consumed=meal.consumed,
                    created_at=meal.created_at,
                    updated_at=meal.updated_at,
                )
                for meal in meals
            ],
            weights=[
                ExportWeight(
                    id=weight.id,
                    date=weight.date,
                    weight=weight.weight,
                    created_at=weight.created_at,
                    updated_at=weight.updated_at,
                )
                for weight in weights
            ],
        )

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
            default_foods_imported=model.default_foods_imported,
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
