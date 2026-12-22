import builtins
from typing import Protocol

from src.domain.models.oauth_account_model import (
    OAuthAccount,
    OAuthAccountCreateIn,
)


class OAuthAccountRepo(Protocol):
    def create(self, user_id: int, data: OAuthAccountCreateIn) -> OAuthAccount: ...

    def get_user_id_by_provider_subject(
        self,
        provider: str,
        subject: str,
    ) -> int | None: ...

    def list(self, user_id: int) -> builtins.list[OAuthAccount]: ...

    def list_for_update(self, user_id: int) -> builtins.list[OAuthAccount]: ...

    def delete(self, user_id: int, oauth_account_id: int) -> bool: ...
