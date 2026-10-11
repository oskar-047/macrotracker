from datetime import datetime
from typing import Protocol


class ConsentRepo(Protocol):
    def has_active(self, user_id: int, purpose: str, text_version: str) -> bool: ...

    def record(
        self, user_id: int, purpose: str, text_version: str, accepted_at: datetime
    ) -> bool: ...
