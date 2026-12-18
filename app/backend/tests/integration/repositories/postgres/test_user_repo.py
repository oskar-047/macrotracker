from dataclasses import asdict
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from src.db.models.food_orm import Food as OrmFood
from src.db.models.meal_orm import Meal as OrmMeal
from src.db.models.oauth_account_orm import OAuthAccount as OrmOAuthAccount
from src.db.models.session_orm import Session as OrmSession
from src.db.models.user_orm import User as OrmUser
from src.db.models.weight_orm import Weight as OrmWeight
from src.domain.models.user_model import User, UserCreateIn, UserUpdateIn
from src.repositories.postgres.user_repo import PostgresUserRepo

pytestmark = pytest.mark.integration


# === FIXTURES ===


@pytest.fixture
def user_repo(db_session: Session) -> PostgresUserRepo:
    return PostgresUserRepo(db_session)


@pytest.fixture
def user_data() -> UserCreateIn:
    return UserCreateIn(name="example-name")


# === CREATE ===


class TestCreateUser:
    def test_returns_and_persists_user_with_default_objectives(
        self,
        db_session: Session,
        user_repo: PostgresUserRepo,
        user_data: UserCreateIn,
    ) -> None:
        result = user_repo.create(user_data)

        assert result == User(
            id=result.id,
            name=user_data.name,
            kcal_objective=Decimal("2000.00"),
            protein_objective=Decimal("120.00"),
            carbs_objective=Decimal("245.00"),
            fat_objective=Decimal("60.00"),
        )
        stored = db_session.get(OrmUser, result.id)
        assert stored is not None
        assert stored.name == user_data.name


# === GET BY ID ===


class TestGetUserById:
    def test_returns_user_when_it_exists(
        self,
        user_repo: PostgresUserRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = user_repo.get_by_id(persisted_user.id)

        assert result == User(
            id=persisted_user.id,
            name=persisted_user.name,
            kcal_objective=persisted_user.kcal_objective,
            protein_objective=persisted_user.protein_objective,
            carbs_objective=persisted_user.carbs_objective,
            fat_objective=persisted_user.fat_objective,
        )

    def test_returns_none_when_user_does_not_exist(
        self,
        user_repo: PostgresUserRepo,
    ) -> None:
        result = user_repo.get_by_id(999_999)

        assert result is None


# === EXPORT ===


class TestGetUserExportData:
    def test_exports_all_owned_records_including_archived_foods(
        self,
        db_session: Session,
        user_repo: PostgresUserRepo,
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        now = datetime(2026, 10, 10, 12, tzinfo=timezone.utc)
        for owner_id, count in ((persisted_user.id, 21), (persisted_other_user.id, 1)):
            for index in range(count):
                food = OrmFood(
                    user_id=owner_id,
                    name=f"Arroz {index}",
                    kcal=Decimal("130.25"),
                    protein=Decimal("2.70"),
                    carbs=Decimal("28.00"),
                    fat=Decimal("0.30"),
                    deleted_at=now if index % 2 else None,
                    created_at=now - timedelta(days=1),
                    updated_at=now,
                )
                db_session.add(food)
                db_session.flush()
                db_session.add_all(
                    [
                        OrmMeal(
                            user_id=owner_id,
                            food_id=food.id,
                            quantity=100 + index,
                            meal_date=date(2026, 10, 10) - timedelta(days=index),
                            meal_type="lunch",
                            consumed=bool(index % 2),
                            created_at=now - timedelta(days=1),
                            updated_at=now,
                        ),
                        OrmWeight(
                            user_id=owner_id,
                            date=date(2026, 10, 10) - timedelta(days=index),
                            weight=Decimal("80.123"),
                            created_at=now - timedelta(days=1),
                            updated_at=now,
                        ),
                    ]
                )
        db_session.add_all(
            [
                OrmOAuthAccount(
                    user_id=persisted_user.id,
                    provider="google",
                    subject="export-test-subject",
                    email="export@example.com",
                ),
                OrmSession(
                    user_id=persisted_user.id,
                    token_hash="export-test-token",
                    expires_at=now + timedelta(days=1),
                ),
            ]
        )
        db_session.flush()
        db_session.expire_all()
        tables = (
            ("foods", OrmFood.__table__),
            ("meals", OrmMeal.__table__),
            ("weights", OrmWeight.__table__),
        )
        expected_records = {}
        for name, table in tables:
            rows = db_session.execute(
                select(table)
                .where(table.c.user_id == persisted_user.id)
                .order_by(table.c.id)
            ).mappings()
            expected_records[name] = [
                {key: value for key, value in row.items() if key != "user_id"}
                for row in rows
            ]

        result = user_repo.get_export_data(persisted_user.id)

        assert result is not None
        exported = asdict(result)
        expected_user = dict(
            db_session.execute(
                select(OrmUser.__table__).where(OrmUser.id == persisted_user.id)
            )
            .mappings()
            .one()
        )
        expected_user.pop("default_foods_imported")
        assert exported == {"user": expected_user, **expected_records, "consents": []}
        assert len(result.foods) == len(result.meals) == len(result.weights) == 21
        assert any(food.deleted_at is not None for food in result.foods)
        assert {meal.food_id for meal in result.meals} == {
            food.id for food in result.foods
        }
        assert db_session.get(OrmUser, persisted_other_user.id) is not None

    def test_exports_profile_with_empty_collections(
        self,
        user_repo: PostgresUserRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = user_repo.get_export_data(persisted_user.id)

        assert result is not None
        assert result.user.id == persisted_user.id
        assert result.foods == []
        assert result.meals == []
        assert result.weights == []

    def test_returns_none_when_user_does_not_exist(
        self,
        user_repo: PostgresUserRepo,
    ) -> None:
        assert user_repo.get_export_data(999_999) is None


# === UPDATE ===


class TestUpdateUser:
    def test_updates_only_provided_fields(
        self,
        user_repo: PostgresUserRepo,
        persisted_user: OrmUser,
    ) -> None:
        original_protein = persisted_user.protein_objective
        original_carbs = persisted_user.carbs_objective
        original_fat = persisted_user.fat_objective

        result = user_repo.update(
            persisted_user.id,
            UserUpdateIn(name="Updated", kcal_objective=Decimal("2300.00")),
        )

        assert result is not None
        assert result.name == "Updated"
        assert result.kcal_objective == Decimal("2300.00")
        assert result.protein_objective == original_protein
        assert result.carbs_objective == original_carbs
        assert result.fat_objective == original_fat

    def test_returns_none_when_user_does_not_exist(
        self,
        user_repo: PostgresUserRepo,
    ) -> None:
        result = user_repo.update(999_999, UserUpdateIn(name="Missing"))

        assert result is None

    @pytest.mark.parametrize(
        "data",
        [
            UserUpdateIn(kcal_objective=Decimal("-0.01")),
            UserUpdateIn(protein_objective=Decimal("-0.01")),
            UserUpdateIn(carbs_objective=Decimal("-0.01")),
            UserUpdateIn(fat_objective=Decimal("-0.01")),
        ],
        ids=["negative-kcal", "negative-protein", "negative-carbs", "negative-fat"],
    )
    def test_raises_integrity_error_when_objective_is_negative(
        self,
        user_repo: PostgresUserRepo,
        persisted_user: OrmUser,
        data: UserUpdateIn,
    ) -> None:
        with pytest.raises(IntegrityError):
            user_repo.update(persisted_user.id, data)


# === DELETE ===


class TestDeleteUser:
    def test_erases_all_owned_data_and_preserves_other_user_data(
        self,
        db_session: Session,
        user_repo: PostgresUserRepo,
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        user_id = persisted_user.id
        other_user_id = persisted_other_user.id
        now = datetime.now(timezone.utc)
        for owner_id in (user_id, other_user_id):
            for archived in (False, True):
                food = OrmFood(
                    user_id=owner_id,
                    name="Archived rice" if archived else "Rice",
                    kcal=Decimal("130.00"),
                    protein=Decimal("2.70"),
                    carbs=Decimal("28.00"),
                    fat=Decimal("0.30"),
                    deleted_at=now if archived else None,
                )
                db_session.add(food)
                db_session.flush()
                db_session.add(
                    OrmMeal(
                        user_id=owner_id,
                        food_id=food.id,
                        quantity=100,
                        meal_date=date(2026, 10, 10),
                        meal_type="lunch",
                        consumed=archived,
                    )
                )
            db_session.add_all(
                [
                    OrmWeight(
                        user_id=owner_id,
                        date=date(2026, 10, 10),
                        weight=Decimal("80.500"),
                    ),
                    OrmOAuthAccount(
                        user_id=owner_id,
                        provider="google",
                        subject=f"google-subject-{owner_id}",
                        email=f"user-{owner_id}@example.com",
                    ),
                    OrmSession(
                        user_id=owner_id,
                        token_hash=f"active-token-{owner_id}",
                        expires_at=now + timedelta(days=1),
                    ),
                    OrmSession(
                        user_id=owner_id,
                        token_hash=f"expired-token-{owner_id}",
                        expires_at=now - timedelta(days=1),
                    ),
                    OrmSession(
                        user_id=owner_id,
                        token_hash=f"revoked-token-{owner_id}",
                        expires_at=now + timedelta(days=1),
                        revoked_at=now,
                    ),
                ]
            )
        db_session.flush()

        tables = (
            (OrmUser.__table__, "id", 1),
            (OrmFood.__table__, "user_id", 2),
            (OrmMeal.__table__, "user_id", 2),
            (OrmWeight.__table__, "user_id", 1),
            (OrmOAuthAccount.__table__, "user_id", 1),
            (OrmSession.__table__, "user_id", 3),
        )
        other_user_records = {}
        for table, owner_column, expected_count in tables:
            owned_rows = (
                db_session.execute(
                    select(table).where(table.c[owner_column] == user_id)
                )
                .mappings()
                .all()
            )
            assert len(owned_rows) == expected_count
            other_user_records[table] = (
                db_session.execute(
                    select(table)
                    .where(table.c[owner_column] == other_user_id)
                    .order_by(table.c.id)
                )
                .mappings()
                .all()
            )
            assert len(other_user_records[table]) == expected_count

        assert user_repo.delete(user_id) is True
        db_session.commit()

        # Read database rows directly to avoid stale ORM objects after cascades.
        for table, owner_column, _ in tables:
            deleted_rows = (
                db_session.execute(
                    select(table).where(table.c[owner_column] == user_id)
                )
                .mappings()
                .all()
            )
            assert deleted_rows == []
            remaining_rows = (
                db_session.execute(
                    select(table)
                    .where(table.c[owner_column] == other_user_id)
                    .order_by(table.c.id)
                )
                .mappings()
                .all()
            )
            assert remaining_rows == other_user_records[table]

    def test_deletes_user_when_it_exists(
        self,
        db_session: Session,
        user_repo: PostgresUserRepo,
        persisted_user: OrmUser,
    ) -> None:
        user_id = persisted_user.id

        result = user_repo.delete(user_id)

        assert result is True
        assert db_session.get(OrmUser, user_id) is None

    def test_returns_false_when_user_does_not_exist(
        self,
        user_repo: PostgresUserRepo,
    ) -> None:
        result = user_repo.delete(999_999)

        assert result is False
