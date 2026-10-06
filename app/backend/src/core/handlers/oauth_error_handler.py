from collections.abc import Awaitable, Callable

from fastapi import Request, Response, status
from fastapi.responses import RedirectResponse
from src.core.oauth_error import OAuthErrorCode, OAuthFlowError
from src.domain.errors import ConflictError
from src.observability.logging import logger

ExceptionHandler = Callable[[Request, Exception], Awaitable[Response]]
_OAUTH_PATHS = {"/auth/google/login", "/auth/google/callback"}


def with_oauth_error_redirect(handler: ExceptionHandler) -> ExceptionHandler:
    async def wrapped(request: Request, exc: Exception) -> Response:
        if request.url.path not in _OAUTH_PATHS:
            return await handler(request, exc)

        code: OAuthErrorCode = "internal_error"
        if isinstance(exc, OAuthFlowError):
            code = exc.code
        elif isinstance(exc, ConflictError):
            code = "account_conflict"

        if code == "internal_error":
            logger.exception("OAuth sign-in failed")

        return RedirectResponse(
            url=f"/auth/error?code={code}",
            status_code=status.HTTP_303_SEE_OTHER,
        )

    return wrapped
