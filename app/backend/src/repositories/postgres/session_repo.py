from datetime import datetime, timezone
from typing import Any, cast

from sqlalchemy import delete, func, or_, select, update
from sqlalchemy.engine import CursorResult
from sqlalchemy.orm import Session
from src.db.models.session_orm import Session as OrmSession
from src.domain.models.session_model import Session as DomainSession
from src.domain.models.session_model import SessionCreateIn
from src.interfaces.protocols.session_repo_interface import SessionRepo
from src.repositories.postgres.constraint_errors import translate_constraint_errors


class PostgresSessionRepo(SessionRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, user_id: int, data: SessionCreateIn) -> DomainSession:
        model = self._map_create_in_to_orm(user_id, data)
        self._db.add(model)
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def get_user_id_by_token_hash(self, token_hash: str) -> int | None:
        stmt = select(OrmSession.user_id).where(
            OrmSession.token_hash == token_hash,
            OrmSession.revoked_at.is_(None),
            OrmSession.expires_at > func.now(),
        )
        return self._db.execute(stmt).scalar_one_or_none()

    def revoke(self, token_hash: str) -> DomainSession | None:
        stmt = select(OrmSession).where(OrmSession.token_hash == token_hash)
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return None

        model.revoked_at = datetime.now(timezone.utc)
        self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def revoke_all_by_user_id(self, user_id: int) -> int:
        stmt = (
            update(OrmSession)
            .where(
                OrmSession.user_id == user_id,
                OrmSession.revoked_at.is_(None),
            )
            .values(revoked_at=datetime.now(timezone.utc))
        )
        result = cast(CursorResult[Any], self._db.execute(stmt))
        self._db.flush()
        return result.rowcount

    def _map_create_in_to_orm(
        self,
        user_id: int,
        data: SessionCreateIn,
    ) -> OrmSession:
        return OrmSession(
            user_id=user_id,
            token_hash=data.token_hash,
            expires_at=data.expires_at,
        )

    def _map_orm_to_domain(self, model: OrmSession) -> DomainSession:
        return DomainSession(
            id=model.id,
            user_id=model.user_id,
            token_hash=model.token_hash,
            expires_at=model.expires_at,
            revoked_at=model.revoked_at,
        )

    def delete_inactive(self, before: datetime) -> int:
        stmt = delete(OrmSession).where(
            or_(
                OrmSession.expires_at <= before,
                OrmSession.revoked_at.is_not(None),
            )
        )
        result = cast(CursorResult[Any], self._db.execute(stmt))
        self._db.flush()
        return result.rowcount
