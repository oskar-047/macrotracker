from collections.abc import Callable
from datetime import datetime, timezone
from decimal import Decimal

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from src.db.models.food_orm import Food as OrmFood
from src.db.models.user_orm import User as OrmUser
from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodSortField,
    FoodUpdateIn,
    SortDirection,
)
from src.repositories.postgres.food_repo import PostgresFoodRepo

pytestmark = pytest.mark.integration

DELETED_AT = datetime(2026, 9, 20, tzinfo=timezone.utc)


# === FIXTURES ===


@pytest.fixture
def food_repo(db_session: Session) -> PostgresFoodRepo:
    return PostgresFoodRepo(db_session)


@pytest.fixture
def food_data() -> FoodCreateIn:
    return FoodCreateIn(
        name="Oats",
        kcal=Decimal("389.00"),
        protein=Decimal("16.90"),
        carbs=Decimal("66.30"),
        fat=Decimal("6.90"),
    )


@pytest.fixture
def food_factory(db_session: Session) -> Callable[..., OrmFood]:
    def create_food(
        *,
        user_id: int,
        name: str = "Food",
        kcal: Decimal = Decimal("100.00"),
        protein: Decimal = Decimal("10.00"),
        carbs: Decimal = Decimal("20.00"),
        fat: Decimal = Decimal("5.00"),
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
def persisted_food(
    food_factory: Callable[..., OrmFood],
    persisted_user: OrmUser,
) -> OrmFood:
    return food_factory(
        user_id=persisted_user.id,
        name="Oats",
        kcal=Decimal("389.00"),
        protein=Decimal("16.90"),
        carbs=Decimal("66.30"),
        fat=Decimal("6.90"),
    )


# === CREATE ===


class TestCreateFood:
    def test_returns_and_persists_food_when_data_is_valid(
        self,
        db_session: Session,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        food_data: FoodCreateIn,
    ) -> None:
        result = food_repo.create(persisted_user.id, food_data)

        assert result == Food(
            id=result.id,
            name=food_data.name,
            kcal=food_data.kcal,
            protein=food_data.protein,
            carbs=food_data.carbs,
            fat=food_data.fat,
        )
        stored = db_session.get(OrmFood, result.id)
        assert stored is not None
        assert stored.user_id == persisted_user.id
        assert stored.deleted_at is None

    @pytest.mark.parametrize(
        ("kcal", "protein", "carbs", "fat"),
        [
            (Decimal("-0.01"), Decimal("0"), Decimal("0"), Decimal("0")),
            (Decimal("0"), Decimal("-0.01"), Decimal("0"), Decimal("0")),
            (Decimal("0"), Decimal("0"), Decimal("-0.01"), Decimal("0")),
            (Decimal("0"), Decimal("0"), Decimal("0"), Decimal("-0.01")),
        ],
        ids=["negative-kcal", "negative-protein", "negative-carbs", "negative-fat"],
    )
    def test_raises_integrity_error_when_macro_is_negative(
        self,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        kcal: Decimal,
        protein: Decimal,
        carbs: Decimal,
        fat: Decimal,
    ) -> None:
        data = FoodCreateIn(
            name="Invalid food",
            kcal=kcal,
            protein=protein,
            carbs=carbs,
            fat=fat,
        )

        with pytest.raises(IntegrityError):
            food_repo.create(persisted_user.id, data)

    def test_raises_integrity_error_when_user_does_not_exist(
        self,
        food_repo: PostgresFoodRepo,
        food_data: FoodCreateIn,
    ) -> None:
        with pytest.raises(IntegrityError):
            food_repo.create(999_999, food_data)


# === GET BY ID ===


class TestGetFoodById:
    def test_returns_food_when_owned_and_active(
        self,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        result = food_repo.get_by_id(persisted_user.id, persisted_food.id)

        assert result is not None
        assert result.id == persisted_food.id
        assert result.name == persisted_food.name
        assert result.kcal == persisted_food.kcal
        assert result.protein == persisted_food.protein
        assert result.carbs == persisted_food.carbs
        assert result.fat == persisted_food.fat

    def test_returns_none_when_food_does_not_exist(
        self,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = food_repo.get_by_id(persisted_user.id, 999_999)

        assert result is None

    def test_returns_none_when_food_belongs_to_another_user(
        self,
        food_repo: PostgresFoodRepo,
        persisted_other_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        result = food_repo.get_by_id(persisted_other_user.id, persisted_food.id)

        assert result is None

    def test_returns_none_when_food_is_deleted(
        self,
        db_session: Session,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        persisted_food.deleted_at = DELETED_AT
        db_session.flush()

        result = food_repo.get_by_id(persisted_user.id, persisted_food.id)

        assert result is None


# === LIST ===


class TestListFoods:
    def test_returns_only_active_foods_owned_by_user_sorted_by_name_by_default(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        food_factory(user_id=persisted_user.id, name="Second")
        food_factory(user_id=persisted_user.id, name="First")
        food_factory(user_id=persisted_user.id, name="Deleted", deleted_at=DELETED_AT)
        food_factory(user_id=persisted_other_user.id, name="Other user")

        result = food_repo.list_foods(persisted_user.id, FoodFilters())

        assert [food.name for food in result.items] == ["First", "Second"]
        assert result.page == 1
        assert result.per_page == 20
        assert result.total == 2

    def test_returns_deleted_foods_when_requested(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
    ) -> None:
        food_factory(user_id=persisted_user.id, name="Active")
        food_factory(user_id=persisted_user.id, name="Deleted", deleted_at=DELETED_AT)

        result = food_repo.list_foods(
            persisted_user.id,
            FoodFilters(include_deleted=True),
        )

        assert [food.name for food in result.items] == ["Active", "Deleted"]
        assert [food.is_deleted for food in result.items] == [False, True]
        assert result.total == 2

    @pytest.mark.parametrize(
        ("sort_by", "expected_names"),
        [
            (FoodSortField.NAME, ["Third", "Second", "First"]),
            (FoodSortField.KCAL, ["First", "Third", "Second"]),
            (FoodSortField.PROTEIN, ["Second", "Third", "First"]),
            (FoodSortField.CARBS, ["Third", "First", "Second"]),
            (FoodSortField.FAT, ["First", "Second", "Third"]),
        ],
    )
    def test_sorts_by_requested_field(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
        sort_by: FoodSortField,
        expected_names: list[str],
    ) -> None:
        food_factory(
            user_id=persisted_user.id,
            name="First",
            kcal=Decimal("300"),
            protein=Decimal("10"),
            carbs=Decimal("20"),
            fat=Decimal("3"),
        )
        food_factory(
            user_id=persisted_user.id,
            name="Second",
            kcal=Decimal("100"),
            protein=Decimal("30"),
            carbs=Decimal("10"),
            fat=Decimal("2"),
        )
        food_factory(
            user_id=persisted_user.id,
            name="Third",
            kcal=Decimal("200"),
            protein=Decimal("20"),
            carbs=Decimal("30"),
            fat=Decimal("1"),
        )

        result = food_repo.list_foods(
            persisted_user.id,
            FoodFilters(sort_by=sort_by, direction=SortDirection.DESC),
        )

        assert [food.name for food in result.items] == expected_names

    def test_applies_sorting_and_pagination(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
    ) -> None:
        food_factory(
            user_id=persisted_user.id,
            name="Low protein",
            protein=Decimal("10"),
        )
        food_factory(
            user_id=persisted_user.id,
            name="High protein",
            protein=Decimal("30"),
        )
        food_factory(
            user_id=persisted_user.id,
            name="Medium protein",
            protein=Decimal("20"),
        )
        filters = FoodFilters(
            page=3,
            per_page=1,
            sort_by=FoodSortField.PROTEIN,
            direction=SortDirection.DESC,
        )

        result = food_repo.list_foods(persisted_user.id, filters)

        assert [food.name for food in result.items] == ["Low protein"]
        assert result.page == 3
        assert result.per_page == 1
        assert result.total == 3


    @pytest.mark.parametrize(
        ("name", "threshold", "expected_names"),
        [
            ("ARROZ", 1.0, ["Arroz integral cocido"]),
            ("arro", 0.79, ["Arroz integral cocido"]),
            ("arro", 0.81, []),
            ("pechga", 0.3, ["Pechuga de pollo"]),
            ("unknown", 0.9, []),
        ],
    )
    def test_filters_by_word_similarity(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
        name: str,
        threshold: float,
        expected_names: list[str],
    ) -> None:
        food_factory(user_id=persisted_user.id, name="Arroz integral cocido")
        food_factory(user_id=persisted_user.id, name="Pechuga de pollo")
        food_factory(user_id=persisted_user.id, name="Manzana")

        result = food_repo.list_foods(
            persisted_user.id,
            FoodFilters(name=name, min_word_similarity=threshold),
        )

        assert [food.name for food in result.items] == expected_names
        assert result.total == len(expected_names)

    @pytest.mark.parametrize("include_deleted", [False, True])
    def test_search_respects_ownership_and_deleted_filter(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
        include_deleted: bool,
    ) -> None:
        active = food_factory(user_id=persisted_user.id, name="Rice")
        deleted = food_factory(
            user_id=persisted_user.id, name="Rice", deleted_at=DELETED_AT
        )
        food_factory(user_id=persisted_other_user.id, name="Rice")
        food_factory(user_id=persisted_user.id, name="Apple")

        result = food_repo.list_foods(
            persisted_user.id,
            FoodFilters(
                name="rice", min_word_similarity=1, include_deleted=include_deleted
            ),
        )

        expected_ids = [active.id, deleted.id] if include_deleted else [active.id]
        assert [food.id for food in result.items] == expected_ids
        assert result.total == len(expected_ids)

    @pytest.mark.parametrize("direction", [SortDirection.ASC, SortDirection.DESC])
    def test_orders_by_relevance_then_requested_sort_and_id(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
        direction: SortDirection,
    ) -> None:
        partial = food_factory(
            user_id=persisted_user.id, name="Arro", kcal=Decimal("200")
        )
        high = food_factory(
            user_id=persisted_user.id, name="Arroz", kcal=Decimal("300")
        )
        low = food_factory(
            user_id=persisted_user.id, name="Arroz integral", kcal=Decimal("100")
        )
        same_kcal = food_factory(
            user_id=persisted_user.id, name="Arroz cocido", kcal=Decimal("100")
        )

        result = food_repo.list_foods(
            persisted_user.id,
            FoodFilters(name="arroz", sort_by=FoodSortField.KCAL, direction=direction),
        )

        exact_ids = (
            [low.id, same_kcal.id, high.id]
            if direction == SortDirection.ASC
            else [high.id, low.id, same_kcal.id]
        )
        assert [food.id for food in result.items] == [*exact_ids, partial.id]

    def test_paginates_search_results_with_filtered_total(
        self,
        food_repo: PostgresFoodRepo,
        food_factory: Callable[..., OrmFood],
        persisted_user: OrmUser,
    ) -> None:
        food_factory(user_id=persisted_user.id, name="Rice", kcal=Decimal("100"))
        second = food_factory(
            user_id=persisted_user.id, name="Brown rice", kcal=Decimal("200")
        )
        food_factory(user_id=persisted_user.id, name="Apple")

        result = food_repo.list_foods(
            persisted_user.id,
            FoodFilters(
                name="rice",
                min_word_similarity=1,
                sort_by=FoodSortField.KCAL,
                page=2,
                per_page=1,
            ),
        )

        assert [food.id for food in result.items] == [second.id]
        assert result.page == 2
        assert result.per_page == 1
        assert result.total == 2


# === UPDATE ===


class TestUpdateFood:
    def test_updates_only_provided_fields_when_food_is_active(
        self,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        original_kcal = persisted_food.kcal
        original_carbs = persisted_food.carbs
        original_fat = persisted_food.fat
        data = FoodUpdateIn(
            name="Rolled oats",
            protein=Decimal("18.00"),
        )

        result = food_repo.update(persisted_user.id, persisted_food.id, data)

        assert result is not None
        assert result.id == persisted_food.id
        assert result.name == "Rolled oats"
        assert result.protein == Decimal("18.00")
        assert result.kcal == original_kcal
        assert result.carbs == original_carbs
        assert result.fat == original_fat

    def test_returns_none_when_food_does_not_exist(
        self,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = food_repo.update(
            persisted_user.id,
            999_999,
            FoodUpdateIn(name="Missing"),
        )

        assert result is None

    def test_returns_none_when_food_belongs_to_another_user(
        self,
        food_repo: PostgresFoodRepo,
        persisted_other_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        result = food_repo.update(
            persisted_other_user.id,
            persisted_food.id,
            FoodUpdateIn(name="Forbidden"),
        )

        assert result is None

    def test_returns_none_when_food_is_deleted(
        self,
        db_session: Session,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        persisted_food.deleted_at = DELETED_AT
        db_session.flush()

        result = food_repo.update(
            persisted_user.id,
            persisted_food.id,
            FoodUpdateIn(name="Deleted"),
        )

        assert result is None

    def test_raises_integrity_error_when_macro_is_negative(
        self,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        with pytest.raises(IntegrityError):
            food_repo.update(
                persisted_user.id,
                persisted_food.id,
                FoodUpdateIn(fat=Decimal("-0.01")),
            )


# === SOFT DELETE ===


class TestSoftDeleteFood:
    def test_marks_food_as_deleted_without_removing_row(
        self,
        db_session: Session,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        result = food_repo.soft_delete(persisted_user.id, persisted_food.id)

        assert result is True
        stored = db_session.get(OrmFood, persisted_food.id)
        assert stored is not None
        assert stored.deleted_at is not None

    def test_returns_false_when_food_does_not_exist(
        self,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = food_repo.soft_delete(persisted_user.id, 999_999)

        assert result is False

    def test_returns_false_when_food_belongs_to_another_user(
        self,
        food_repo: PostgresFoodRepo,
        persisted_other_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        result = food_repo.soft_delete(
            persisted_other_user.id,
            persisted_food.id,
        )

        assert result is False

    def test_returns_false_when_food_is_already_deleted(
        self,
        db_session: Session,
        food_repo: PostgresFoodRepo,
        persisted_user: OrmUser,
        persisted_food: OrmFood,
    ) -> None:
        persisted_food.deleted_at = DELETED_AT
        db_session.flush()

        result = food_repo.soft_delete(persisted_user.id, persisted_food.id)

        assert result is False
