from src.domain.errors import ConflictError, EntityNotFoundError, ProblemType
from src.domain.models.oauth_account_model import (
    OAuthAccount,
    OAuthAccountCreateIn,
)
from src.interfaces.protocols.oauth_account_repo_interface import OAuthAccountRepo
from src.interfaces.protocols.user_repo_interface import UserRepo


class OAuthAccountService:
    def __init__(
        self,
        oauth_account_repo: OAuthAccountRepo,
        user_repo: UserRepo,
    ) -> None:
        self._oauth_account_repo = oauth_account_repo
        self._user_repo = user_repo

    def create(self, user_id: int, data: OAuthAccountCreateIn) -> OAuthAccount:
        if self._user_repo.get_by_id(user_id) is None:
            raise EntityNotFoundError("User", user_id)
        return self._oauth_account_repo.create(user_id, data)

    def try_get_user_id_by_provider_subject(
        self,
        provider: str,
        subject: str,
    ) -> int | None:
        return self._oauth_account_repo.get_user_id_by_provider_subject(
            provider,
            subject,
        )

    def list_by_user_id(self, user_id: int) -> list[OAuthAccount]:
        if self._user_repo.get_by_id(user_id) is None:
            raise EntityNotFoundError("User", user_id)
        return self._oauth_account_repo.list_by_user_id(user_id)

    def delete(self, user_id: int, oauth_account_id: int) -> None:
        accounts = self._oauth_account_repo.list_by_user_id_for_update(user_id)
        if not any(account.id == oauth_account_id for account in accounts):
            raise EntityNotFoundError("OAuth account", oauth_account_id)
        if len(accounts) == 1:
            raise ConflictError(
                "The last OAuth account cannot be deleted.",
                type=ProblemType.LAST_OAUTH_ACCOUNT_CANNOT_BE_DELETED,
            )

        self._oauth_account_repo.delete(user_id, oauth_account_id)
