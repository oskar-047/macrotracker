from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from src.domain.errors import ConflictError
from src.domain.models.oauth_account_model import OAuthAccount, OAuthAccountCreateIn
from src.domain.models.user_model import User, UserCreateIn
from src.services.auth_service import AuthService
from src.services.consent_service import ConsentService
from src.services.oauth_account_service import OAuthAccountService
from src.services.session_service import SessionService
from src.services.user_service import UserService

USER_ID = 1
SESSION_TOKEN = "session-token"
PROVIDER = "google"
SUBJECT = "google-subject"
EMAIL = "user@example.com"


# === FIXTURES ===


@pytest.fixture
def user_service() -> Mock:
    return create_autospec(UserService, instance=True, spec_set=True)


@pytest.fixture
def oauth_account_service() -> Mock:
    return create_autospec(OAuthAccountService, instance=True, spec_set=True)


@pytest.fixture
def session_service() -> Mock:
    return create_autospec(SessionService, instance=True, spec_set=True)


@pytest.fixture
def consent_service() -> Mock:
    return create_autospec(ConsentService, instance=True, spec_set=True)


@pytest.fixture
def auth_service(
    user_service: Mock,
    oauth_account_service: Mock,
    session_service: Mock,
    consent_service: Mock,
) -> AuthService:
    return AuthService(
        user_service=user_service,
        oauth_account_service=oauth_account_service,
        session_service=session_service,
        consent_service=consent_service,
    )


@pytest.fixture
def user() -> User:
    return User(
        id=USER_ID,
        name="username",
        kcal_objective=Decimal("0"),
        protein_objective=Decimal("0"),
        carbs_objective=Decimal("0"),
        fat_objective=Decimal("0"),
    )


# === AUTHENTICATE WITH OAUTH ===


class TestAuthenticateWithOAuth:
    def test_creates_session_for_existing_user(
        self,
        auth_service: AuthService,
        user_service: Mock,
        oauth_account_service: Mock,
        session_service: Mock,
        consent_service: Mock,
    ) -> None:
        oauth_account_service.try_get_user_id_by_provider_subject.return_value = USER_ID
        session_service.create.return_value = SESSION_TOKEN
        consent_service.has_consent.return_value = True

        result = auth_service.authenticate_with_oauth(PROVIDER, SUBJECT, EMAIL)

        assert result == (USER_ID, SESSION_TOKEN)
        oauth_account_service.try_get_user_id_by_provider_subject.assert_called_once_with(
            PROVIDER, SUBJECT
        )
        user_service.create.assert_not_called()
        oauth_account_service.create.assert_not_called()
        session_service.create.assert_called_once_with(USER_ID)
        consent_service.has_consent.assert_called_once_with(USER_ID)

    def test_creates_user_account_without_session_for_new_user(
        self,
        auth_service: AuthService,
        user_service: Mock,
        oauth_account_service: Mock,
        session_service: Mock,
        user: User,
    ) -> None:
        oauth_account_service.try_get_user_id_by_provider_subject.return_value = None
        user_service.create.return_value = user
        oauth_account_service.create.return_value = OAuthAccount(
            id=10, provider=PROVIDER, email=EMAIL
        )

        result = auth_service.authenticate_with_oauth(PROVIDER, SUBJECT, EMAIL)

        assert result == (user.id, None)
        oauth_account_service.try_get_user_id_by_provider_subject.assert_called_once_with(
            PROVIDER, SUBJECT
        )
        user_service.create.assert_called_once_with(data=UserCreateIn(name="username"))
        oauth_account_service.create.assert_called_once_with(
            user_id=user.id,
            data=OAuthAccountCreateIn(provider=PROVIDER, subject=SUBJECT, email=EMAIL),
        )
        session_service.create.assert_not_called()

    def test_does_not_create_session_when_oauth_account_creation_fails(
        self,
        auth_service: AuthService,
        user_service: Mock,
        oauth_account_service: Mock,
        session_service: Mock,
        user: User,
    ) -> None:
        oauth_account_service.try_get_user_id_by_provider_subject.return_value = None
        user_service.create.return_value = user
        error = ConflictError("OAuth account already exists.")
        oauth_account_service.create.side_effect = error

        with pytest.raises(ConflictError) as exc_info:
            auth_service.authenticate_with_oauth(PROVIDER, SUBJECT, EMAIL)

        assert exc_info.value is error
        user_service.create.assert_called_once_with(data=UserCreateIn(name="username"))
        oauth_account_service.create.assert_called_once_with(
            user_id=user.id,
            data=OAuthAccountCreateIn(provider=PROVIDER, subject=SUBJECT, email=EMAIL),
        )
        session_service.create.assert_not_called()
