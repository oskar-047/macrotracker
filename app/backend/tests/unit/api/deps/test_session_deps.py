from unittest.mock import Mock, create_autospec

import pytest
from src.api.deps.session_deps import get_session_token, get_user_id_by_token
from src.domain.errors import UnauthorizedError
from src.services.session_service import SessionService

SESSION_TOKEN = "session-token"
USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def session_service() -> Mock:
    return create_autospec(SessionService, instance=True, spec_set=True)


# === GET SESSION TOKEN ===


class TestGetSessionToken:
    def test_returns_session_cookie(self) -> None:
        token = get_session_token(session=SESSION_TOKEN)

        assert token == SESSION_TOKEN

    def test_rejects_missing_session_cookie(self) -> None:
        with pytest.raises(
            UnauthorizedError,
            match="Session token is missing.",
        ):
            get_session_token(session=None)


# === GET USER ID BY TOKEN ===


class TestGetUserIdByToken:
    def test_returns_user_id_for_valid_token(
        self,
        session_service: Mock,
    ) -> None:
        session_service.try_get_user_id_by_token.return_value = USER_ID

        user_id = get_user_id_by_token(
            token=SESSION_TOKEN,
            session_service=session_service,
        )

        assert user_id == USER_ID
        session_service.try_get_user_id_by_token.assert_called_once_with(SESSION_TOKEN)

    def test_rejects_invalid_or_expired_token(
        self,
        session_service: Mock,
    ) -> None:
        session_service.try_get_user_id_by_token.return_value = None

        with pytest.raises(
            UnauthorizedError,
            match="Invalid or expired session token.",
        ):
            get_user_id_by_token(
                token=SESSION_TOKEN,
                session_service=session_service,
            )

        session_service.try_get_user_id_by_token.assert_called_once_with(SESSION_TOKEN)
