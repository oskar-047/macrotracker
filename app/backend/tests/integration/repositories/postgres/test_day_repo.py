from collections.abc import Callable
from datetime import date, datetime, timezone
from decimal import Decimal

import pytest
from sqlalchemy.orm import Session
from src.db.models.food_orm import Food as OrmFood
from src.db.models.meal_orm import Meal as OrmMeal
from src.db.models.user_orm import User as OrmUser
from src.domain.models.day_model import DaySummaryFilters
from src.domain.models.meal_model import MealType
from src.repositories.postgres.day_repo import PostgresDayRepo

pytestmark = pytest.mark.integration

TARGET_DATE = date(2026, 9, 20)


@pytest.fixture
def day_repo(db_session: Session) -> PostgresDayRepo:
    return PostgresDayRepo(db_session)


@pytest.fixture
def food_factory(db_session: Session) -> Callable[..., OrmFood]:
    def create_food(
        *,
        user_id: int,
        name: str,
        kcal: Decimal,
        protein: Decimal,
        carbs: Decimal,
        fat: Decimal,
        deleted_at: datetime | None = None,
    ) -> OrmFood:
        food = OrmFood(
            user_id=user_id,
            name=name,
            kcal=kcal,
            protein=protein,
            carbs=carbs,
            fat=fat,
            deleted_at=deleted_at,
        )
        db_session.add(food)
        db_session.flush()
        db_session.refresh(food)
        return food

    return create_food


@pytest.fixture
def meal_factory(db_session: Session) -> Callable[..., OrmMeal]:
    def create_meal(
        *,
        user_id: int,
        food_id: int,
        quantity: int,
        meal_date: date = TARGET_DATE,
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


class TestListDayMeals:
    def test_lists_users_day_meals_with_food_and_calculated_nutrition(
        self,
        day_repo: PostgresDayRepo,
        food_factory: Callable[..., OrmFood],
        meal_factory: Callable[..., OrmMeal],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        rice = food_factory(
            user_id=persisted_user.id,
            name="Rice",
            kcal=Decimal("130.00"),
            protein=Decimal("2.70"),
            carbs=Decimal("28.00"),
            fat=Decimal("0.30"),
        )
        bread = food_factory(
            user_id=persisted_user.id,
            name="Bread",
            kcal=Decimal("265.00"),
            protein=Decimal("8.00"),
            carbs=Decimal("50.00"),
            fat=Decimal("2.00"),
            deleted_at=datetime.now(timezone.utc),
        )
        other_food = food_factory(
            user_id=persisted_other_user.id,
            name="Other food",
            kcal=Decimal("100.00"),
            protein=Decimal("1.00"),
            carbs=Decimal("2.00"),
            fat=Decimal("3.00"),
        )
        rice_meal = meal_factory(
            user_id=persisted_user.id,
            food_id=rice.id,
            quantity=150,
            consumed=True,
        )
        bread_meal = meal_factory(
            user_id=persisted_user.id,
            food_id=bread.id,
            quantity=200,
        )
        meal_factory(
            user_id=persisted_user.id,
            food_id=rice.id,
            quantity=100,
            meal_date=date(2026, 9, 19),
        )
        meal_factory(
            user_id=persisted_other_user.id,
            food_id=other_food.id,
            quantity=100,
        )

        result = day_repo.list_meals(persisted_user.id, TARGET_DATE)

        assert [meal.id for meal in result] == [rice_meal.id, bread_meal.id]
        assert result[0].food.name == "Rice"
        assert result[0].food.is_deleted is False
        assert result[0].nutrition.kcal == Decimal("195.00")
        assert result[0].nutrition.protein == Decimal("4.05")
        assert result[1].food.name == "Bread"
        assert result[1].food.is_deleted is True
        assert result[1].nutrition.kcal == Decimal("530.00")
        assert result[1].nutrition.carbs == Decimal("100.00")


class TestGetDaySummary:
    def test_sums_users_day_nutrition_including_deleted_foods(
        self,
        day_repo: PostgresDayRepo,
        food_factory: Callable[..., OrmFood],
        meal_factory: Callable[..., OrmMeal],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        rice = food_factory(
            user_id=persisted_user.id,
            name="Rice",
            kcal=Decimal("130.00"),
            protein=Decimal("2.70"),
            carbs=Decimal("28.00"),
            fat=Decimal("0.30"),
        )
        bread = food_factory(
            user_id=persisted_user.id,
            name="Bread",
            kcal=Decimal("265.00"),
            protein=Decimal("8.00"),
            carbs=Decimal("50.00"),
            fat=Decimal("2.00"),
            deleted_at=datetime.now(timezone.utc),
        )
        other_food = food_factory(
            user_id=persisted_other_user.id,
            name="Other food",
            kcal=Decimal("100.00"),
            protein=Decimal("1.00"),
            carbs=Decimal("2.00"),
            fat=Decimal("3.00"),
        )
        meal_factory(user_id=persisted_user.id, food_id=rice.id, quantity=150)
        meal_factory(user_id=persisted_user.id, food_id=bread.id, quantity=200)
        meal_factory(
            user_id=persisted_user.id,
            food_id=rice.id,
            quantity=100,
            meal_date=date(2026, 9, 19),
        )
        meal_factory(
            user_id=persisted_other_user.id,
            food_id=other_food.id,
            quantity=100,
        )

        result = day_repo.get_summary(persisted_user.id, TARGET_DATE)

        assert result.date == TARGET_DATE
        assert result.nutrition.kcal == Decimal("725.00")
        assert result.nutrition.protein == Decimal("20.05")
        assert result.nutrition.carbs == Decimal("142.00")
        assert result.nutrition.fat == Decimal("4.45")

    def test_returns_zero_nutrition_when_day_has_no_meals(
        self,
        day_repo: PostgresDayRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = day_repo.get_summary(persisted_user.id, TARGET_DATE)

        assert result.date == TARGET_DATE
        assert result.nutrition.kcal == Decimal("0")
        assert result.nutrition.protein == Decimal("0")
        assert result.nutrition.carbs == Decimal("0")
        assert result.nutrition.fat == Decimal("0")


class TestListDaySummaries:
    def test_sums_nutrition_grouped_by_date_with_inclusive_bounds(
        self,
        day_repo: PostgresDayRepo,
        food_factory: Callable[..., OrmFood],
        meal_factory: Callable[..., OrmMeal],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        rice = food_factory(
            user_id=persisted_user.id,
            name="Rice",
            kcal=Decimal("130.00"),
            protein=Decimal("2.70"),
            carbs=Decimal("28.00"),
            fat=Decimal("0.30"),
        )
        bread = food_factory(
            user_id=persisted_user.id,
            name="Bread",
            kcal=Decimal("265.00"),
            protein=Decimal("8.00"),
            carbs=Decimal("50.00"),
            fat=Decimal("2.00"),
            deleted_at=datetime.now(timezone.utc),
        )
        other_food = food_factory(
            user_id=persisted_other_user.id,
            name="Other food",
            kcal=Decimal("100.00"),
            protein=Decimal("1.00"),
            carbs=Decimal("2.00"),
            fat=Decimal("3.00"),
        )
        meal_factory(
            user_id=persisted_user.id,
            food_id=rice.id,
            quantity=150,
            meal_date=date(2026, 9, 18),
        )
        meal_factory(
            user_id=persisted_user.id,
            food_id=bread.id,
            quantity=200,
            meal_date=date(2026, 9, 18),
        )
        meal_factory(
            user_id=persisted_user.id,
            food_id=rice.id,
            quantity=100,
            meal_date=date(2026, 9, 20),
        )
        meal_factory(
            user_id=persisted_user.id,
            food_id=rice.id,
            quantity=100,
            meal_date=date(2026, 9, 17),
        )
        meal_factory(
            user_id=persisted_other_user.id,
            food_id=other_food.id,
            quantity=100,
            meal_date=date(2026, 9, 18),
        )

        result = day_repo.list_summaries(
            persisted_user.id,
            DaySummaryFilters(
                from_date=date(2026, 9, 18),
                to_date=date(2026, 9, 20),
            ),
        )

        assert [summary.date for summary in result] == [
            date(2026, 9, 18),
            date(2026, 9, 20),
        ]
        assert result[0].nutrition.kcal == Decimal("725.00")
        assert result[0].nutrition.protein == Decimal("20.05")
        assert result[0].nutrition.carbs == Decimal("142.00")
        assert result[0].nutrition.fat == Decimal("4.45")
        assert result[1].nutrition.kcal == Decimal("130.00")
        assert result[1].nutrition.protein == Decimal("2.70")
        assert result[1].nutrition.carbs == Decimal("28.00")
        assert result[1].nutrition.fat == Decimal("0.30")

    def test_returns_empty_list_when_range_has_no_meals(
        self,
        day_repo: PostgresDayRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = day_repo.list_summaries(
            persisted_user.id,
            DaySummaryFilters(
                from_date=date(2026, 9, 18),
                to_date=date(2026, 9, 20),
            ),
        )

        assert result == []
