from datetime import datetime
from typing import Protocol

from src.domain.models.session_model import Session, SessionCreateIn


class SessionRepo(Protocol):
    def create(self, user_id: int, data: SessionCreateIn) -> Session: ...

    def get_by_token_hash(self, token_hash: str) -> Session | None: ...

    def revoke(self, token_hash: str, ) -> Session | None: ...

    def delete_expired(self, before: datetime) -> int: ...
