from collections.abc import Callable

from src.domain.errors import ConflictError, ProblemType

CONSTRAINT_ERROR_MAP: dict[str, Callable[[], Exception]] = {
    "oauth_accounts_provider_subject_key": lambda: ConflictError(
        "An account with this provider and subject already exists.",
        type=ProblemType.OAUTH_ACCOUNT_ALREADY_EXISTS,
    ),
    "sessions_token_hash_key": lambda: ConflictError(
        "A session with this token hash already exists.",
        type=ProblemType.SESSION_TOKEN_ALREADY_EXISTS,
    ),
}
