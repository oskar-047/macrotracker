from datetime import datetime
from typing import Protocol

from src.domain.models.session_model import Session, SessionCreateIn


class SessionRepo(Protocol):
    def create(self, user_id: int, data: SessionCreateIn) -> Session: ...

    def get_user_id_by_token_hash(self, token_hash: str) -> int | None: ...

    def revoke(
        self,
        token_hash: str,
    ) -> Session | None: ...

    def revoke_all_by_user_id(self, user_id: int) -> int: ...

    def delete_inactive(self, before: datetime) -> int: ...
