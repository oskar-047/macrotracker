from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from src.domain.errors import ConflictError, EntityNotFoundError, ProblemType
from src.domain.models.oauth_account_model import OAuthAccount, OAuthAccountCreateIn
from src.domain.models.user_model import User
from src.interfaces.protocols.oauth_account_repo_interface import OAuthAccountRepo
from src.interfaces.protocols.user_repo_interface import UserRepo
from src.services.oauth_account_service import OAuthAccountService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def oauth_account_repo() -> Mock:
    return create_autospec(OAuthAccountRepo, instance=True, spec_set=True)


@pytest.fixture
def user_repo() -> Mock:
    return create_autospec(UserRepo, instance=True, spec_set=True)


@pytest.fixture
def oauth_account_service(
    oauth_account_repo: Mock, user_repo: Mock
) -> OAuthAccountService:
    return OAuthAccountService(
        oauth_account_repo=oauth_account_repo, user_repo=user_repo
    )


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


@pytest.fixture
def oauth_account() -> OAuthAccount:
    return OAuthAccount(id=10, provider="google", email="user@example.com")


# === CREATE ===


class TestCreateOAuthAccount:
    def test_creates_oauth_account(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        user_repo: Mock,
        user: User,
        oauth_account: OAuthAccount,
    ) -> None:
        data = OAuthAccountCreateIn(
            provider=oauth_account.provider,
            subject="google-subject",
            email=oauth_account.email,
        )
        user_repo.get_by_id.return_value = user
        oauth_account_repo.create.return_value = oauth_account

        result = oauth_account_service.create(USER_ID, data)

        assert result == oauth_account
        user_repo.get_by_id.assert_called_once_with(USER_ID)
        oauth_account_repo.create.assert_called_once_with(USER_ID, data)

    def test_raises_not_found_when_user_does_not_exist(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        user_repo: Mock,
    ) -> None:
        data = OAuthAccountCreateIn(
            provider="google", subject="google-subject", email="user@example.com"
        )
        user_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            oauth_account_service.create(999, data)

        assert exc_info.value.entity == "User"
        assert exc_info.value.entity_id == 999
        user_repo.get_by_id.assert_called_once_with(999)
        oauth_account_repo.create.assert_not_called()


# === GET USER ID BY PROVIDER AND SUBJECT ===


class TestTryGetUserIdByProviderSubject:
    @pytest.mark.parametrize("expected_user_id", [USER_ID, None])
    def test_returns_user_id_or_none(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        expected_user_id: int | None,
    ) -> None:
        oauth_account_repo.get_user_id_by_provider_subject.return_value = (
            expected_user_id
        )

        result = oauth_account_service.try_get_user_id_by_provider_subject(
            "google", "google-subject"
        )

        assert result == expected_user_id
        oauth_account_repo.get_user_id_by_provider_subject.assert_called_once_with(
            "google", "google-subject"
        )


# === LIST BY USER ID ===


class TestListOAuthAccountsByUserId:
    def test_lists_oauth_accounts(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        user_repo: Mock,
        user: User,
        oauth_account: OAuthAccount,
    ) -> None:
        user_repo.get_by_id.return_value = user
        expected = [oauth_account]
        oauth_account_repo.list_by_user_id.return_value = expected

        result = oauth_account_service.list_by_user_id(USER_ID)

        assert result == expected
        user_repo.get_by_id.assert_called_once_with(USER_ID)
        oauth_account_repo.list_by_user_id.assert_called_once_with(USER_ID)

    def test_raises_not_found_when_user_does_not_exist(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        user_repo: Mock,
    ) -> None:
        user_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            oauth_account_service.list_by_user_id(999)

        assert exc_info.value.entity == "User"
        assert exc_info.value.entity_id == 999
        user_repo.get_by_id.assert_called_once_with(999)
        oauth_account_repo.list_by_user_id.assert_not_called()


# === DELETE ===


class TestDeleteOAuthAccount:
    def test_deletes_account_when_another_account_remains(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        oauth_account: OAuthAccount,
    ) -> None:
        other_account = OAuthAccount(
            id=20, provider="google", email="other@example.com"
        )
        oauth_account_repo.list_by_user_id_for_update.return_value = [
            other_account,
            oauth_account,
        ]
        oauth_account_repo.delete.return_value = True

        result = oauth_account_service.delete(USER_ID, oauth_account.id)

        assert result is None
        oauth_account_repo.list_by_user_id_for_update.assert_called_once_with(USER_ID)
        oauth_account_repo.delete.assert_called_once_with(USER_ID, oauth_account.id)

    def test_raises_conflict_for_last_oauth_account(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        oauth_account: OAuthAccount,
    ) -> None:
        oauth_account_repo.list_by_user_id_for_update.return_value = [oauth_account]

        with pytest.raises(ConflictError) as exc_info:
            oauth_account_service.delete(USER_ID, oauth_account.id)

        assert exc_info.value.type == ProblemType.LAST_OAUTH_ACCOUNT_CANNOT_BE_DELETED
        oauth_account_repo.list_by_user_id_for_update.assert_called_once_with(USER_ID)
        oauth_account_repo.delete.assert_not_called()

    @pytest.mark.parametrize("has_other_account", [False, True])
    def test_raises_not_found_when_account_is_unavailable_to_user(
        self,
        oauth_account_service: OAuthAccountService,
        oauth_account_repo: Mock,
        oauth_account: OAuthAccount,
        has_other_account: bool,
    ) -> None:
        oauth_account_repo.list_by_user_id_for_update.return_value = (
            [oauth_account] if has_other_account else []
        )

        with pytest.raises(EntityNotFoundError) as exc_info:
            oauth_account_service.delete(USER_ID, 999)

        assert exc_info.value.entity == "OAuth account"
        assert exc_info.value.entity_id == 999
        oauth_account_repo.list_by_user_id_for_update.assert_called_once_with(USER_ID)
        oauth_account_repo.delete.assert_not_called()
