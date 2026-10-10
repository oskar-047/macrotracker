import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from src.domain.errors import EntityNotFoundError
from src.domain.models.session_model import Session, SessionCreateIn
from src.interfaces.protocols.session_repo_interface import SessionRepo
from src.interfaces.protocols.user_repo_interface import UserRepo


class SessionService:
    def __init__(
        self,
        session_repo: SessionRepo,
        user_repo: UserRepo,
        session_duration: timedelta,
    ) -> None:
        self._session_repo = session_repo
        self._user_repo = user_repo
        self._session_duration = session_duration

    def create(self, user_id: int) -> str:
        if self._user_repo.get_by_id(user_id) is None:
            raise EntityNotFoundError("User", user_id)

        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        expires_at = datetime.now(timezone.utc) + self._session_duration
        self._session_repo.create(user_id, SessionCreateIn(token_hash, expires_at))

        return token

    def try_get_user_id_by_token(self, token: str) -> int | None:
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        return self._session_repo.get_user_id_by_token_hash(token_hash)

    def revoke(self, token: str) -> Session:
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        session = self._session_repo.revoke(token_hash)
        if session is None:
            raise EntityNotFoundError("Session")

        return session

    def revoke_all(self, user_id: int) -> int:
        return self._session_repo.revoke_all_by_user_id(user_id)

    def delete_inactive(self, before: datetime) -> int:
        return self._session_repo.delete_inactive(before)
