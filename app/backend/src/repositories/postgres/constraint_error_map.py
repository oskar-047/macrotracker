from collections.abc import Callable

from src.domain.errors import ConflictError

CONSTRAINT_ERROR_MAP: dict[str, Callable[[], Exception]] = {
    "oauth_accounts_provider_subject_key": lambda: ConflictError(
        "An account with this provider and subject already exists."
    ),
    "sessions_token_hash_key": lambda: ConflictError(
        "A session with this token hash already exists."
    ),
}
