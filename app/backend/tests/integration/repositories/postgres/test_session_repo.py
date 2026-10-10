from collections.abc import Callable
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from src.db.models.session_orm import Session as OrmSession
from src.db.models.user_orm import User as OrmUser
from src.domain.errors import ConflictError, ProblemType
from src.domain.models.session_model import Session as DomainSession
from src.domain.models.session_model import SessionCreateIn
from src.repositories.postgres.session_repo import PostgresSessionRepo

pytestmark = pytest.mark.integration


# === FIXTURES ===


@pytest.fixture
def session_repo(db_session: Session) -> PostgresSessionRepo:
    return PostgresSessionRepo(db_session)


@pytest.fixture
def session_data() -> SessionCreateIn:
    return SessionCreateIn(
        token_hash="new-token-hash",
        expires_at=datetime.now(timezone.utc) + timedelta(days=1),
    )


@pytest.fixture
def session_factory(db_session: Session) -> Callable[..., OrmSession]:
    def create_session(
        *,
        user_id: int,
        token_hash: str,
        expires_at: datetime | None = None,
        revoked_at: datetime | None = None,
    ) -> OrmSession:
        session = OrmSession(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at or datetime.now(timezone.utc) + timedelta(days=1),
            revoked_at=revoked_at,
        )
        db_session.add(session)
        db_session.flush()
        db_session.refresh(session)
        return session

    return create_session


@pytest.fixture
def persisted_session(
    session_factory: Callable[..., OrmSession],
    persisted_user: OrmUser,
) -> OrmSession:
    return session_factory(
        user_id=persisted_user.id,
        token_hash="persisted-token-hash",
    )


# === CREATE ===


class TestCreateSession:
    def test_returns_and_persists_session_when_data_is_valid(
        self,
        db_session: Session,
        session_repo: PostgresSessionRepo,
        persisted_user: OrmUser,
        session_data: SessionCreateIn,
    ) -> None:
        result = session_repo.create(persisted_user.id, session_data)

        assert result == DomainSession(
            id=result.id,
            user_id=persisted_user.id,
            token_hash=session_data.token_hash,
            expires_at=session_data.expires_at,
            revoked_at=None,
        )
        stored = db_session.get(OrmSession, result.id)
        assert stored is not None
        assert stored.user_id == persisted_user.id

    def test_raises_integrity_error_when_user_does_not_exist(
        self,
        session_repo: PostgresSessionRepo,
        session_data: SessionCreateIn,
    ) -> None:
        with pytest.raises(IntegrityError):
            session_repo.create(999_999, session_data)

    def test_raises_conflict_when_token_hash_already_exists(
        self,
        session_repo: PostgresSessionRepo,
        session_factory: Callable[..., OrmSession],
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        session_factory(
            user_id=persisted_user.id,
            token_hash="duplicate-token-hash",
        )
        data = SessionCreateIn(
            token_hash="duplicate-token-hash",
            expires_at=datetime.now(timezone.utc) + timedelta(days=1),
        )

        with pytest.raises(ConflictError) as exc_info:
            session_repo.create(persisted_other_user.id, data)

        assert exc_info.value.type == ProblemType.SESSION_TOKEN_ALREADY_EXISTS


# === GET USER ID BY TOKEN HASH ===


class TestGetUserIdByTokenHash:
    def test_returns_user_id_for_active_session(
        self,
        session_repo: PostgresSessionRepo,
        persisted_session: OrmSession,
    ) -> None:
        result = session_repo.get_user_id_by_token_hash(
            persisted_session.token_hash,
        )

        assert result == persisted_session.user_id

    def test_returns_none_when_token_hash_does_not_exist(
        self,
        session_repo: PostgresSessionRepo,
    ) -> None:
        result = session_repo.get_user_id_by_token_hash("missing-token-hash")

        assert result is None

    def test_returns_none_when_session_is_expired(
        self,
        session_repo: PostgresSessionRepo,
        session_factory: Callable[..., OrmSession],
        persisted_user: OrmUser,
    ) -> None:
        session = session_factory(
            user_id=persisted_user.id,
            token_hash="expired-token-hash",
            expires_at=datetime.now(timezone.utc) - timedelta(seconds=1),
        )

        result = session_repo.get_user_id_by_token_hash(session.token_hash)

        assert result is None

    def test_returns_none_when_session_is_revoked(
        self,
        session_repo: PostgresSessionRepo,
        session_factory: Callable[..., OrmSession],
        persisted_user: OrmUser,
    ) -> None:
        session = session_factory(
            user_id=persisted_user.id,
            token_hash="revoked-token-hash",
            revoked_at=datetime.now(timezone.utc),
        )

        result = session_repo.get_user_id_by_token_hash(session.token_hash)

        assert result is None


# === REVOKE ===


class TestRevokeSession:
    def test_marks_session_as_revoked_and_returns_it(
        self,
        db_session: Session,
        session_repo: PostgresSessionRepo,
        persisted_session: OrmSession,
    ) -> None:
        result = session_repo.revoke(persisted_session.token_hash)

        assert result is not None
        assert result.id == persisted_session.id
        assert result.revoked_at is not None
        stored = db_session.get(OrmSession, persisted_session.id)
        assert stored is not None
        assert stored.revoked_at == result.revoked_at

    def test_returns_none_when_session_does_not_exist(
        self,
        session_repo: PostgresSessionRepo,
    ) -> None:
        result = session_repo.revoke("missing-token-hash")

        assert result is None


class TestRevokeAllSessions:
    def test_revokes_only_active_sessions_belonging_to_user(
        self,
        db_session: Session,
        session_repo: PostgresSessionRepo,
        session_factory: Callable[..., OrmSession],
        persisted_session: OrmSession,
        persisted_user: OrmUser,
        persisted_other_user: OrmUser,
    ) -> None:
        another_active = session_factory(
            user_id=persisted_user.id,
            token_hash="another-active-token-hash",
        )
        already_revoked = session_factory(
            user_id=persisted_user.id,
            token_hash="already-revoked-token-hash",
            revoked_at=datetime.now(timezone.utc),
        )
        other_user_session = session_factory(
            user_id=persisted_other_user.id,
            token_hash="other-user-token-hash",
        )

        result = session_repo.revoke_all_by_user_id(persisted_user.id)

        assert result == 2
        db_session.refresh(persisted_session)
        db_session.refresh(another_active)
        db_session.refresh(already_revoked)
        db_session.refresh(other_user_session)
        assert persisted_session.revoked_at is not None
        assert another_active.revoked_at is not None
        assert already_revoked.revoked_at is not None
        assert other_user_session.revoked_at is None


# === DELETE INACTIVE ===


class TestDeleteInactiveSessions:
    def test_deletes_sessions_expired_at_or_before_cutoff(
        self,
        db_session: Session,
        session_repo: PostgresSessionRepo,
        session_factory: Callable[..., OrmSession],
        persisted_user: OrmUser,
    ) -> None:
        cutoff = datetime.now(timezone.utc)
        expired = session_factory(
            user_id=persisted_user.id,
            token_hash="expired-before-cutoff",
            expires_at=cutoff - timedelta(seconds=1),
        )
        at_cutoff = session_factory(
            user_id=persisted_user.id,
            token_hash="expires-at-cutoff",
            expires_at=cutoff,
        )
        active = session_factory(
            user_id=persisted_user.id,
            token_hash="expires-after-cutoff",
            expires_at=cutoff + timedelta(seconds=1),
        )

        result = session_repo.delete_inactive(cutoff)

        assert result == 2
        remaining_ids = (
            db_session.execute(select(OrmSession.id).order_by(OrmSession.id))
            .scalars()
            .all()
        )
        assert expired.id not in remaining_ids
        assert at_cutoff.id not in remaining_ids
        assert active.id in remaining_ids
