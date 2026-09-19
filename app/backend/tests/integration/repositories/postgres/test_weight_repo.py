from collections.abc import Callable
from datetime import date
from decimal import Decimal

import pytest
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from src.db.models.user_orm import User as OrmUser
from src.db.models.weight_orm import Weight as OrmWeight
from src.domain.models.weight_model import Weight, WeightCreateIn, WeightFilters
from src.repositories.postgres.weight_repo import PostgresWeightRepo

pytestmark = pytest.mark.integration


# === FIXTURES ===


@pytest.fixture
def weight_repo(db_session: Session) -> PostgresWeightRepo:
    return PostgresWeightRepo(db_session)


@pytest.fixture
def weight_data() -> WeightCreateIn:
    return WeightCreateIn(date=date(2026, 9, 19), weight=Decimal("78.500"))


@pytest.fixture
def weight_factory(db_session: Session) -> Callable[..., OrmWeight]:
    def create_weight(
        *,
        user_id: int,
        weight_date: date,
        weight: Decimal = Decimal("80.000"),
    ) -> OrmWeight:
        model = OrmWeight(
            user_id=user_id,
            date=weight_date,
            weight=weight,
        )
        db_session.add(model)
        db_session.flush()
        db_session.refresh(model)
        return model

    return create_weight


@pytest.fixture
def persisted_weight(
    weight_factory: Callable[..., OrmWeight],
    persisted_user: OrmUser,
) -> OrmWeight:
    return weight_factory(
        user_id=persisted_user.id,
        weight_date=date(2026, 9, 18),
        weight=Decimal("79.250"),
    )


# === UPSERT ===


class TestUpsertWeight:
    def test_inserts_and_returns_weight_when_date_is_new(
        self,
        db_session: Session,
        weight_repo: PostgresWeightRepo,
        persisted_user: OrmUser,
        weight_data: WeightCreateIn,
    ) -> None:
        result = weight_repo.upsert(persisted_user.id, weight_data)

        assert result == Weight(
            id=result.id,
            date=weight_data.date,
            weight=weight_data.weight,
        )
        stored = db_session.get(OrmWeight, result.id)
        assert stored is not None
        assert stored.user_id == persisted_user.id

    def test_updates_existing_weight_for_same_user_and_date(
        self,
        db_session: Session,
        weight_repo: PostgresWeightRepo,
        persisted_user: OrmUser,
        persisted_weight: OrmWeight,
    ) -> None:
        original_id = persisted_weight.id
        data = WeightCreateIn(
            date=persisted_weight.date,
            weight=Decimal("77.750"),
        )

        result = weight_repo.upsert(persisted_user.id, data)

        assert result == Weight(
            id=original_id,
            date=data.date,
            weight=data.weight,
        )
        count = db_session.execute(
            select(func.count())
            .select_from(OrmWeight)
            .where(
                OrmWeight.user_id == persisted_user.id,
                OrmWeight.date == data.date,
            )
        ).scalar_one()
        assert count == 1

    def test_inserts_separate_weight_for_another_user_on_same_date(
        self,
        db_session: Session,
        weight_repo: PostgresWeightRepo,
        persisted_other_user: OrmUser,
        persisted_weight: OrmWeight,
    ) -> None:
        result = weight_repo.upsert(
            persisted_other_user.id,
            WeightCreateIn(
                date=persisted_weight.date,
                weight=Decimal("65.000"),
            ),
        )

        assert result.id != persisted_weight.id
        count = db_session.execute(
            select(func.count())
            .select_from(OrmWeight)
            .where(OrmWeight.date == persisted_weight.date)
        ).scalar_one()
        assert count == 2

    @pytest.mark.parametrize("invalid_weight", [Decimal("0"), Decimal("-0.001")])
    def test_raises_integrity_error_when_weight_is_not_positive(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_user: OrmUser,
        invalid_weight: Decimal,
    ) -> None:
        data = WeightCreateIn(date=date(2026, 9, 19), weight=invalid_weight)

        with pytest.raises(IntegrityError):
            weight_repo.upsert(persisted_user.id, data)

    def test_raises_integrity_error_when_user_does_not_exist(
        self,
        weight_repo: PostgresWeightRepo,
        weight_data: WeightCreateIn,
    ) -> None:
        with pytest.raises(IntegrityError):
            weight_repo.upsert(999_999, weight_data)


# === GET BY ID ===


class TestGetWeightById:
    def test_returns_weight_when_owned_by_user(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_weight: OrmWeight,
    ) -> None:
        result = weight_repo.get_by_id(
            persisted_weight.user_id,
            persisted_weight.id,
        )

        assert result == Weight(
            id=persisted_weight.id,
            date=persisted_weight.date,
            weight=persisted_weight.weight,
        )

    def test_returns_none_when_weight_does_not_exist(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = weight_repo.get_by_id(persisted_user.id, 999_999)

        assert result is None

    def test_returns_none_when_weight_belongs_to_another_user(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_other_user: OrmUser,
        persisted_weight: OrmWeight,
    ) -> None:
        result = weight_repo.get_by_id(
            persisted_other_user.id,
            persisted_weight.id,
        )

        assert result is None


# === GET BY DATE ===


class TestGetWeightByDate:
    def test_returns_weight_when_user_has_weight_on_date(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_weight: OrmWeight,
    ) -> None:
        result = weight_repo.get_by_date(
            persisted_weight.user_id,
            persisted_weight.date,
        )

        assert result is not None
        assert result.id == persisted_weight.id

    def test_returns_none_when_date_does_not_exist_for_user(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = weight_repo.get_by_date(persisted_user.id, date(1999, 1, 1))

        assert result is None

    def test_returns_none_when_weight_on_date_belongs_to_another_user(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_other_user: OrmUser,
        persisted_weight: OrmWeight,
    ) -> None:
        result = weight_repo.get_by_date(
            persisted_other_user.id,
            persisted_weight.date,
        )

        assert result is None


# === LIST ===


class TestListWeights:
    def test_returns_only_users_weights_ordered_by_date_descending(
        self,
        weight_repo: PostgresWeightRepo,
        weight_factory: Callable[..., OrmWeight],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        weight_factory(
            user_id=persisted_user.id,
            weight_date=date(2026, 9, 17),
        )
        weight_factory(
            user_id=persisted_user.id,
            weight_date=date(2026, 9, 19),
        )
        weight_factory(
            user_id=persisted_other_user.id,
            weight_date=date(2026, 9, 20),
        )

        result = weight_repo.list_weights(persisted_user.id, WeightFilters())

        assert [item.date for item in result.items] == [
            date(2026, 9, 19),
            date(2026, 9, 17),
        ]
        assert result.page == 1
        assert result.per_page == 20
        assert result.total == 2

    def test_applies_inclusive_date_filters_and_pagination(
        self,
        weight_repo: PostgresWeightRepo,
        weight_factory: Callable[..., OrmWeight],
        persisted_user: OrmUser,
    ) -> None:
        for day in range(15, 20):
            weight_factory(
                user_id=persisted_user.id,
                weight_date=date(2026, 9, day),
            )
        filters = WeightFilters(
            page=2,
            per_page=1,
            from_date=date(2026, 9, 16),
            to_date=date(2026, 9, 18),
        )

        result = weight_repo.list_weights(persisted_user.id, filters)

        assert [item.date for item in result.items] == [date(2026, 9, 17)]
        assert result.page == 2
        assert result.per_page == 1
        assert result.total == 3


# === DELETE ===


class TestDeleteWeight:
    def test_deletes_owned_weight(
        self,
        db_session: Session,
        weight_repo: PostgresWeightRepo,
        persisted_weight: OrmWeight,
    ) -> None:
        weight_id = persisted_weight.id

        result = weight_repo.delete(persisted_weight.user_id, weight_id)

        assert result is True
        assert db_session.get(OrmWeight, weight_id) is None

    def test_returns_false_when_weight_does_not_exist(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = weight_repo.delete(persisted_user.id, 999_999)

        assert result is False

    def test_returns_false_when_weight_belongs_to_another_user(
        self,
        weight_repo: PostgresWeightRepo,
        persisted_other_user: OrmUser,
        persisted_weight: OrmWeight,
    ) -> None:
        result = weight_repo.delete(
            persisted_other_user.id,
            persisted_weight.id,
        )

        assert result is False
