from dataclasses import replace
from datetime import datetime, timezone
from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from src.domain.errors import EntityNotFoundError
from src.domain.models.user_export_model import ExportUser, UserExportData
from src.domain.models.user_model import User, UserCreateIn, UserUpdateIn
from src.interfaces.protocols.user_repo_interface import UserRepo
from src.services.user_service import UserService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def user_repo() -> Mock:
    return create_autospec(UserRepo, instance=True, spec_set=True)


@pytest.fixture
def user_service(user_repo: Mock) -> UserService:
    return UserService(user_repo=user_repo)


@pytest.fixture
def user() -> User:
    return User(
        id=USER_ID,
        name="Alex",
        kcal_objective=Decimal("2200"),
        protein_objective=Decimal("120"),
        carbs_objective=Decimal("250"),
        fat_objective=Decimal("70"),
    )


# === CREATE ===


class TestCreateUser:
    def test_creates_user(
        self, user_service: UserService, user_repo: Mock, user: User
    ) -> None:
        data = UserCreateIn(name=user.name)
        user_repo.create.return_value = user

        result = user_service.create(data)

        assert result == user
        user_repo.create.assert_called_once_with(data)


# === GET BY ID ===


class TestGetUserById:
    def test_returns_user(
        self, user_service: UserService, user_repo: Mock, user: User
    ) -> None:
        user_repo.get_by_id.return_value = user

        result = user_service.get_by_id(USER_ID)

        assert result == user
        user_repo.get_by_id.assert_called_once_with(USER_ID)

    def test_raises_not_found(self, user_service: UserService, user_repo: Mock) -> None:
        user_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            user_service.get_by_id(999)

        assert exc_info.value.entity == "User"
        assert exc_info.value.entity_id == 999
        user_repo.get_by_id.assert_called_once_with(999)


# === EXPORT ===


class TestGetUserExportData:
    def test_returns_export_data(
        self, user_service: UserService, user_repo: Mock, user: User
    ) -> None:
        now = datetime(2026, 10, 10, 12, tzinfo=timezone.utc)
        data = UserExportData(
            user=ExportUser(
                id=user.id,
                name=user.name,
                kcal_objective=user.kcal_objective,
                protein_objective=user.protein_objective,
                carbs_objective=user.carbs_objective,
                fat_objective=user.fat_objective,
                created_at=now,
                updated_at=now,
            ),
            foods=[],
            meals=[],
            weights=[],
        )
        user_repo.get_export_data.return_value = data

        assert user_service.get_export_data(USER_ID) == data
        user_repo.get_export_data.assert_called_once_with(USER_ID)

    def test_raises_not_found(self, user_service: UserService, user_repo: Mock) -> None:
        user_repo.get_export_data.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            user_service.get_export_data(999)

        assert exc_info.value.entity == "User"
        assert exc_info.value.entity_id == 999
        user_repo.get_export_data.assert_called_once_with(999)


# === UPDATE ===


class TestUpdateUser:
    def test_updates_user(
        self, user_service: UserService, user_repo: Mock, user: User
    ) -> None:
        data = UserUpdateIn(name="Sam", kcal_objective=Decimal("2400"))
        updated_user = replace(user, name="Sam", kcal_objective=Decimal("2400"))
        user_repo.update.return_value = updated_user

        result = user_service.update(USER_ID, data)

        assert result == updated_user
        user_repo.update.assert_called_once_with(USER_ID, data)

    def test_raises_not_found(self, user_service: UserService, user_repo: Mock) -> None:
        data = UserUpdateIn(name="Sam")
        user_repo.update.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            user_service.update(999, data)

        assert exc_info.value.entity == "User"
        assert exc_info.value.entity_id == 999
        user_repo.update.assert_called_once_with(999, data)


# === DELETE ===


class TestDeleteUser:
    def test_deletes_user(self, user_service: UserService, user_repo: Mock) -> None:
        user_repo.delete.return_value = True

        result = user_service.delete(USER_ID)

        assert result is None
        user_repo.delete.assert_called_once_with(USER_ID)

    def test_raises_not_found(self, user_service: UserService, user_repo: Mock) -> None:
        user_repo.delete.return_value = False

        with pytest.raises(EntityNotFoundError) as exc_info:
            user_service.delete(999)

        assert exc_info.value.entity == "User"
        assert exc_info.value.entity_id == 999
        user_repo.delete.assert_called_once_with(999)
