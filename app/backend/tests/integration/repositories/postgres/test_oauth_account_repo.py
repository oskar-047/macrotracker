from collections.abc import Callable

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from src.db.models.oauth_account_orm import OAuthAccount as OrmOAuthAccount
from src.db.models.user_orm import User as OrmUser
from src.domain.errors import ConflictError, ProblemType
from src.domain.models.oauth_account_model import OAuthAccount, OAuthAccountCreateIn
from src.repositories.postgres.oauth_account_repo import PostgresOAuthAccountRepo

pytestmark = pytest.mark.integration


# === FIXTURES ===


@pytest.fixture
def oauth_account_repo(db_session: Session) -> PostgresOAuthAccountRepo:
    return PostgresOAuthAccountRepo(db_session)


@pytest.fixture
def oauth_account_data() -> OAuthAccountCreateIn:
    return OAuthAccountCreateIn(
        provider="google",
        subject="google-subject",
        email="user@example.com",
    )


@pytest.fixture
def oauth_account_factory(db_session: Session) -> Callable[..., OrmOAuthAccount]:
    def create_oauth_account(
        *,
        user_id: int,
        subject: str,
        provider: str = "google",
        email: str = "user@example.com",
    ) -> OrmOAuthAccount:
        account = OrmOAuthAccount(
            user_id=user_id,
            provider=provider,
            subject=subject,
            email=email,
        )
        db_session.add(account)
        db_session.flush()
        db_session.refresh(account)
        return account

    return create_oauth_account


@pytest.fixture
def persisted_oauth_account(
    oauth_account_factory: Callable[..., OrmOAuthAccount],
    persisted_user: OrmUser,
) -> OrmOAuthAccount:
    return oauth_account_factory(
        user_id=persisted_user.id,
        subject="persisted-subject",
    )


# === CREATE ===


class TestCreateOAuthAccount:
    def test_returns_and_persists_account_when_data_is_valid(
        self,
        db_session: Session,
        oauth_account_repo: PostgresOAuthAccountRepo,
        persisted_user: OrmUser,
        oauth_account_data: OAuthAccountCreateIn,
    ) -> None:
        result = oauth_account_repo.create(persisted_user.id, oauth_account_data)

        assert result == OAuthAccount(
            id=result.id,
            provider=oauth_account_data.provider,
            email=oauth_account_data.email,
        )
        stored = db_session.get(OrmOAuthAccount, result.id)
        assert stored is not None
        assert stored.user_id == persisted_user.id
        assert stored.subject == oauth_account_data.subject

    def test_raises_integrity_error_when_user_does_not_exist(
        self,
        oauth_account_repo: PostgresOAuthAccountRepo,
        oauth_account_data: OAuthAccountCreateIn,
    ) -> None:
        with pytest.raises(IntegrityError):
            oauth_account_repo.create(999_999, oauth_account_data)

    def test_raises_conflict_when_provider_and_subject_already_exist(
        self,
        oauth_account_repo: PostgresOAuthAccountRepo,
        oauth_account_factory: Callable[..., OrmOAuthAccount],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        oauth_account_factory(
            user_id=persisted_user.id,
            provider="google",
            subject="duplicate-subject",
        )
        data = OAuthAccountCreateIn(
            provider="google",
            subject="duplicate-subject",
            email="other@example.com",
        )

        with pytest.raises(ConflictError) as exc_info:
            oauth_account_repo.create(persisted_other_user.id, data)

        assert exc_info.value.type == ProblemType.OAUTH_ACCOUNT_ALREADY_EXISTS


# === GET USER ID BY PROVIDER AND SUBJECT ===


class TestGetUserIdByProviderSubject:
    def test_returns_user_id_when_account_exists(
        self,
        oauth_account_repo: PostgresOAuthAccountRepo,
        persisted_oauth_account: OrmOAuthAccount,
    ) -> None:
        result = oauth_account_repo.get_user_id_by_provider_subject(
            persisted_oauth_account.provider,
            persisted_oauth_account.subject,
        )

        assert result == persisted_oauth_account.user_id

    def test_returns_none_when_account_does_not_exist(
        self,
        oauth_account_repo: PostgresOAuthAccountRepo,
    ) -> None:
        result = oauth_account_repo.get_user_id_by_provider_subject(
            "google",
            "missing-subject",
        )

        assert result is None


# === LIST ===


class TestListOAuthAccounts:
    def test_returns_only_users_accounts_ordered_by_id(
        self,
        oauth_account_repo: PostgresOAuthAccountRepo,
        oauth_account_factory: Callable[..., OrmOAuthAccount],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        first = oauth_account_factory(
            user_id=persisted_user.id,
            provider="google",
            subject="first-subject",
            email="first@example.com",
        )
        second = oauth_account_factory(
            user_id=persisted_user.id,
            provider="github",
            subject="second-subject",
            email="second@example.com",
        )
        oauth_account_factory(
            user_id=persisted_other_user.id,
            subject="other-subject",
        )

        result = oauth_account_repo.list_by_user_id(persisted_user.id)

        assert [account.id for account in result] == [first.id, second.id]


# === DELETE ===


class TestDeleteOAuthAccount:
    def test_deletes_owned_account(
        self,
        db_session: Session,
        oauth_account_repo: PostgresOAuthAccountRepo,
        persisted_oauth_account: OrmOAuthAccount,
    ) -> None:
        account_id = persisted_oauth_account.id

        result = oauth_account_repo.delete(
            persisted_oauth_account.user_id,
            account_id,
        )

        assert result is True
        assert db_session.get(OrmOAuthAccount, account_id) is None

    def test_returns_false_when_account_does_not_exist(
        self,
        oauth_account_repo: PostgresOAuthAccountRepo,
        persisted_user: OrmUser,
    ) -> None:
        result = oauth_account_repo.delete(persisted_user.id, 999_999)

        assert result is False

    def test_returns_false_when_account_belongs_to_another_user(
        self,
        oauth_account_repo: PostgresOAuthAccountRepo,
        persisted_other_user: OrmUser,
        persisted_oauth_account: OrmOAuthAccount,
    ) -> None:
        result = oauth_account_repo.delete(
            persisted_other_user.id,
            persisted_oauth_account.id,
        )

        assert result is False
