from decimal import Decimal

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from src.db.models.user_orm import User as OrmUser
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
