from collections.abc import Callable
from datetime import date
from decimal import Decimal

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from src.db.models.food_orm import Food as OrmFood
from src.db.models.meal_orm import Meal as OrmMeal
from src.db.models.user_orm import User as OrmUser
from src.domain.errors import BusinessValidationError, ProblemType
from src.domain.models.meal_model import (
    Meal,
    MealCreateIn,
    MealFilters,
    MealType,
    MealUpdateIn,
)
from src.repositories.postgres.meal_repo import PostgresMealRepo

pytestmark = pytest.mark.integration


# === FIXTURES ===


@pytest.fixture
def meal_repo(db_session: Session) -> PostgresMealRepo:
    return PostgresMealRepo(db_session)


@pytest.fixture
def persisted_food(db_session: Session, persisted_user: OrmUser) -> OrmFood:
    food = OrmFood(
        user_id=persisted_user.id,
        name="Rice",
        kcal=Decimal("130.00"),
        protein=Decimal("2.70"),
        carbs=Decimal("28.00"),
        fat=Decimal("0.30"),
    )
    db_session.add(food)
    db_session.flush()
    db_session.refresh(food)
    return food


@pytest.fixture
def persisted_other_user_food(
    db_session: Session,
    persisted_other_user: OrmUser,
) -> OrmFood:
    food = OrmFood(
        user_id=persisted_other_user.id,
        name="Bread",
        kcal=Decimal("265.00"),
        protein=Decimal("8.00"),
        carbs=Decimal("50.00"),
        fat=Decimal("2.00"),
    )
    db_session.add(food)
    db_session.flush()
    db_session.refresh(food)
    return food


@pytest.fixture
def meal_data(persisted_food: OrmFood) -> MealCreateIn:
    return MealCreateIn(
        food_id=persisted_food.id,
        quantity=150,
        meal_date=date(2026, 9, 19),
        meal_type=MealType.LUNCH,
    )


@pytest.fixture
def meal_factory(db_session: Session) -> Callable[..., OrmMeal]:
    def create_meal(
        *,
        user_id: int,
        food_id: int,
        quantity: int = 100,
        meal_date: date = date(2026, 9, 19),
        meal_type: MealType = MealType.LUNCH,
        consumed: bool = False,
    ) -> OrmMeal:
        meal = OrmMeal(
            user_id=user_id,
            food_id=food_id,
            quantity=quantity,
            meal_date=meal_date,
            meal_type=meal_type.value,
            consumed=consumed,
        )
        db_session.add(meal)
        db_session.flush()
        db_session.refresh(meal)
        return meal

    return create_meal


@pytest.fixture
def persisted_meal(
    meal_factory: Callable[..., OrmMeal],
    persisted_user: OrmUser,
    persisted_food: OrmFood,
) -> OrmMeal:
    return meal_factory(
        user_id=persisted_user.id,
        food_id=persisted_food.id,
        quantity=150,
        meal_date=date(2026, 9, 19),
        meal_type=MealType.LUNCH,
    )


# === CREATE ===


class TestCreateMeal:
    def test_returns_and_persists_meal_when_data_is_valid(
        self,
        db_session: Session,
        meal_repo: PostgresMealRepo,
        persisted_user: OrmUser,
        meal_data: MealCreateIn,
    ) -> None:
        result = meal_repo.create(persisted_user.id, meal_data)

        assert result == Meal(
            id=result.id,
            food_id=meal_data.food_id,
            quantity=meal_data.quantity,
            meal_date=meal_data.meal_date,
            meal_type=meal_data.meal_type,
            consumed=False,
        )
        stored = db_session.get(OrmMeal, result.id)
        assert stored is not None
        assert stored.user_id == persisted_user.id

    @pytest.mark.parametrize("invalid_quantity", [0, -1])
    def test_raises_integrity_error_when_quantity_is_not_positive(
        self,
        meal_repo: PostgresMealRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
        invalid_quantity: int,
    ) -> None:
        data = MealCreateIn(
            food_id=persisted_food.id,
            quantity=invalid_quantity,
            meal_date=date(2026, 9, 19),
            meal_type=MealType.LUNCH,
        )

        with pytest.raises(IntegrityError):
            meal_repo.create(persisted_user.id, data)

    def test_raises_business_validation_when_user_does_not_exist(
        self,
        meal_repo: PostgresMealRepo,
        meal_data: MealCreateIn,
    ) -> None:
        with pytest.raises(BusinessValidationError) as exc_info:
            meal_repo.create(999_999, meal_data)

        assert exc_info.value.type == ProblemType.MEAL_FOOD_UNAVAILABLE

    def test_raises_business_validation_when_food_does_not_exist(
        self,
        meal_repo: PostgresMealRepo,
        persisted_user: OrmUser,
    ) -> None:
        data = MealCreateIn(
            food_id=999_999,
            quantity=100,
            meal_date=date(2026, 9, 19),
            meal_type=MealType.LUNCH,
        )

        with pytest.raises(BusinessValidationError) as exc_info:
            meal_repo.create(persisted_user.id, data)

        assert exc_info.value.type == ProblemType.MEAL_FOOD_UNAVAILABLE
        assert str(exc_info.value) == "Food is unavailable for this meal."

    def test_raises_business_validation_when_food_belongs_to_another_user(
        self,
        meal_repo: PostgresMealRepo,
        persisted_other_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        data = MealCreateIn(
            food_id=persisted_food.id,
            quantity=100,
            meal_date=date(2026, 9, 19),
            meal_type=MealType.LUNCH,
        )

        with pytest.raises(BusinessValidationError) as exc_info:
            meal_repo.create(persisted_other_user.id, data)

        assert exc_info.value.type == ProblemType.MEAL_FOOD_UNAVAILABLE
        assert str(exc_info.value) == "Food is unavailable for this meal."


# === GET BY ID ===


class TestGetMealById:
    def test_returns_meal_when_owned_by_user(
        self,
        meal_repo: PostgresMealRepo,
        persisted_meal: OrmMeal,
    ) -> None:
        result = meal_repo.get_by_id(persisted_meal.user_id, persisted_meal.id)

        assert result == Meal(
            id=persisted_meal.id,
            food_id=persisted_meal.food_id,
            quantity=persisted_meal.quantity,
            meal_date=persisted_meal.meal_date,
            meal_type=MealType(persisted_meal.meal_type),
            consumed=persisted_meal.consumed,
        )

    def test_returns_none_when_meal_does_not_exist(
        self,
        meal_repo: PostgresMealRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = meal_repo.get_by_id(persisted_user.id, 999_999)

        assert result is None

    def test_returns_none_when_meal_belongs_to_another_user(
        self,
        meal_repo: PostgresMealRepo,
        persisted_other_user: OrmUser,
        persisted_meal: OrmMeal,
    ) -> None:
        result = meal_repo.get_by_id(persisted_other_user.id, persisted_meal.id)

        assert result is None


# === LIST ===


class TestListMeals:
    def test_returns_only_users_meals_ordered_by_date_descending(
        self,
        meal_repo: PostgresMealRepo,
        meal_factory: Callable[..., OrmMeal],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
        persisted_food: OrmFood,
        persisted_other_user_food: OrmFood,
    ) -> None:
        older = meal_factory(
            user_id=persisted_user.id,
            food_id=persisted_food.id,
            meal_date=date(2026, 9, 17),
        )
        newer = meal_factory(
            user_id=persisted_user.id,
            food_id=persisted_food.id,
            meal_date=date(2026, 9, 19),
        )
        meal_factory(
            user_id=persisted_other_user.id,
            food_id=persisted_other_user_food.id,
            meal_date=date(2026, 9, 20),
        )

        result = meal_repo.list_meals(persisted_user.id, MealFilters())

        assert [meal.id for meal in result.items] == [newer.id, older.id]
        assert result.page == 1
        assert result.per_page == 20
        assert result.total == 2

    def test_applies_inclusive_date_filters_and_pagination(
        self,
        meal_repo: PostgresMealRepo,
        meal_factory: Callable[..., OrmMeal],
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        for day in range(15, 20):
            meal_factory(
                user_id=persisted_user.id,
                food_id=persisted_food.id,
                meal_date=date(2026, 9, day),
            )
        filters = MealFilters(
            page=2,
            per_page=1,
            from_date=date(2026, 9, 16),
            to_date=date(2026, 9, 18),
        )

        result = meal_repo.list_meals(persisted_user.id, filters)

        assert [meal.meal_date for meal in result.items] == [date(2026, 9, 17)]
        assert result.page == 2
        assert result.per_page == 1
        assert result.total == 3


# === UPDATE ===


class TestUpdateMeal:
    def test_updates_only_provided_fields(
        self,
        meal_repo: PostgresMealRepo,
        persisted_meal: OrmMeal,
    ) -> None:
        original_food_id = persisted_meal.food_id
        original_date = persisted_meal.meal_date

        result = meal_repo.update(
            persisted_meal.user_id,
            persisted_meal.id,
            MealUpdateIn(
                quantity=200,
                meal_type=MealType.DINNER,
                consumed=True,
            ),
        )

        assert result is not None
        assert result.food_id == original_food_id
        assert result.quantity == 200
        assert result.meal_date == original_date
        assert result.meal_type == MealType.DINNER
        assert result.consumed is True

    def test_returns_none_when_meal_does_not_exist(
        self,
        meal_repo: PostgresMealRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = meal_repo.update(
            persisted_user.id,
            999_999,
            MealUpdateIn(quantity=200),
        )

        assert result is None

    def test_returns_none_when_meal_belongs_to_another_user(
        self,
        meal_repo: PostgresMealRepo,
        persisted_other_user: OrmUser,
        persisted_meal: OrmMeal,
    ) -> None:
        result = meal_repo.update(
            persisted_other_user.id,
            persisted_meal.id,
            MealUpdateIn(quantity=200),
        )

        assert result is None

    def test_raises_integrity_error_when_quantity_is_not_positive(
        self,
        meal_repo: PostgresMealRepo,
        persisted_meal: OrmMeal,
    ) -> None:
        with pytest.raises(IntegrityError):
            meal_repo.update(
                persisted_meal.user_id,
                persisted_meal.id,
                MealUpdateIn(quantity=0),
            )


# === DELETE ===


class TestDeleteMeal:
    def test_deletes_owned_meal(
        self,
        db_session: Session,
        meal_repo: PostgresMealRepo,
        persisted_meal: OrmMeal,
    ) -> None:
        meal_id = persisted_meal.id

        result = meal_repo.delete(persisted_meal.user_id, meal_id)

        assert result is True
        assert db_session.get(OrmMeal, meal_id) is None

    def test_returns_false_when_meal_does_not_exist(
        self,
        meal_repo: PostgresMealRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = meal_repo.delete(persisted_user.id, 999_999)

        assert result is False

    def test_returns_false_when_meal_belongs_to_another_user(
        self,
        meal_repo: PostgresMealRepo,
        persisted_other_user: OrmUser,
        persisted_meal: OrmMeal,
    ) -> None:
        result = meal_repo.delete(persisted_other_user.id, persisted_meal.id)

        assert result is False
