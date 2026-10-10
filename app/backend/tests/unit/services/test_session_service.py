import hashlib
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from unittest.mock import Mock, create_autospec, patch

import pytest
from src.domain.errors import EntityNotFoundError
from src.domain.models.session_model import Session, SessionCreateIn
from src.domain.models.user_model import User
from src.interfaces.protocols.session_repo_interface import SessionRepo
from src.interfaces.protocols.user_repo_interface import UserRepo
from src.services.session_service import SessionService

USER_ID = 1
SESSION_TOKEN = "session-token"
TOKEN_HASH = hashlib.sha256(SESSION_TOKEN.encode()).hexdigest()
NOW = datetime(2026, 9, 17, 10, 0, tzinfo=timezone.utc)


# === FIXTURES ===


@pytest.fixture
def session_repo() -> Mock:
    return create_autospec(SessionRepo, instance=True, spec_set=True)


@pytest.fixture
def user_repo() -> Mock:
    return create_autospec(UserRepo, instance=True, spec_set=True)


@pytest.fixture
def session_duration() -> timedelta:
    return timedelta(hours=3)


@pytest.fixture
def session_service(
    session_repo: Mock, user_repo: Mock, session_duration: timedelta
) -> SessionService:
    return SessionService(
        session_repo=session_repo,
        user_repo=user_repo,
        session_duration=session_duration,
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


# === CREATE ===


class TestCreateSession:
    def test_returns_token_and_stores_hash_with_configured_expiration(
        self,
        session_service: SessionService,
        session_repo: Mock,
        user_repo: Mock,
        user: User,
        session_duration: timedelta,
    ) -> None:
        user_repo.get_by_id.return_value = user
        expires_at = NOW + session_duration
        session_repo.create.return_value = Session(
            id=10,
            user_id=USER_ID,
            token_hash=TOKEN_HASH,
            expires_at=expires_at,
            revoked_at=None,
        )

        with (
            patch(
                "src.services.session_service.secrets.token_urlsafe",
                return_value=SESSION_TOKEN,
            ) as generate_token,
            patch("src.services.session_service.datetime") as clock,
        ):
            clock.now.return_value = NOW

            result = session_service.create(USER_ID)

        assert result == SESSION_TOKEN
        user_repo.get_by_id.assert_called_once_with(USER_ID)
        generate_token.assert_called_once_with(32)
        clock.now.assert_called_once_with(timezone.utc)
        session_repo.create.assert_called_once_with(
            USER_ID, SessionCreateIn(token_hash=TOKEN_HASH, expires_at=expires_at)
        )

    def test_raises_not_found_when_user_does_not_exist(
        self,
        session_service: SessionService,
        session_repo: Mock,
        user_repo: Mock,
    ) -> None:
        user_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            session_service.create(999)

        assert exc_info.value.entity == "User"
        assert exc_info.value.entity_id == 999
        user_repo.get_by_id.assert_called_once_with(999)
        session_repo.create.assert_not_called()


# === GET USER ID BY TOKEN ===


class TestTryGetUserIdByToken:
    @pytest.mark.parametrize("expected_user_id", [USER_ID, None])
    def test_looks_up_token_hash_and_returns_user_id_or_none(
        self,
        session_service: SessionService,
        session_repo: Mock,
        expected_user_id: int | None,
    ) -> None:
        session_repo.get_user_id_by_token_hash.return_value = expected_user_id

        result = session_service.try_get_user_id_by_token(SESSION_TOKEN)

        assert result == expected_user_id
        session_repo.get_user_id_by_token_hash.assert_called_once_with(TOKEN_HASH)


# === REVOKE ===


class TestRevokeSession:
    def test_revokes_session_by_token_hash(
        self, session_service: SessionService, session_repo: Mock
    ) -> None:
        revoked_session = Session(
            id=10,
            user_id=USER_ID,
            token_hash=TOKEN_HASH,
            expires_at=NOW + timedelta(hours=3),
            revoked_at=NOW,
        )
        session_repo.revoke.return_value = revoked_session

        result = session_service.revoke(SESSION_TOKEN)

        assert result == revoked_session
        session_repo.revoke.assert_called_once_with(TOKEN_HASH)

    def test_raises_not_found(
        self, session_service: SessionService, session_repo: Mock
    ) -> None:
        session_repo.revoke.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            session_service.revoke(SESSION_TOKEN)

        assert exc_info.value.entity == "Session"
        assert exc_info.value.entity_id is None
        session_repo.revoke.assert_called_once_with(TOKEN_HASH)


class TestRevokeAllSessions:
    def test_revokes_all_user_sessions(
        self,
        session_service: SessionService,
        session_repo: Mock,
    ) -> None:
        session_repo.revoke_all_by_user_id.return_value = 3

        result = session_service.revoke_all(USER_ID)

        assert result == 3
        session_repo.revoke_all_by_user_id.assert_called_once_with(USER_ID)


# === DELETE INACTIVE ===


class TestDeleteInactiveSessions:
    def test_returns_deleted_count(
        self, session_service: SessionService, session_repo: Mock
    ) -> None:
        session_repo.delete_inactive.return_value = 3

        result = session_service.delete_inactive(NOW)

        assert result == 3
        session_repo.delete_inactive.assert_called_once_with(NOW)
