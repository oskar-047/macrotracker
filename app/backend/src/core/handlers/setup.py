from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from src.core.oauth_error import OAuthFlowError
from src.domain.errors import (
    BusinessValidationError,
    ConflictError,
    EntityNotFoundError,
    UnauthorizedError,
)
from starlette.exceptions import HTTPException as StarletteHTTPException

from .exception_handlers import (
    business_validation_exception_handler,
    conflict_exception_handler,
    general_exception_handler,
    http_exception_handler,
    not_found_exception_handler,
    unauthorized_exception_handler,
    validation_exception_handler,
)
from .oauth_error_handler import ExceptionHandler, with_oauth_error_redirect


def setup_exception_handlers(app: FastAPI) -> None:
    handlers: list[tuple[type[Exception], ExceptionHandler]] = [
        (StarletteHTTPException, http_exception_handler),
        (RequestValidationError, validation_exception_handler),
        (EntityNotFoundError, not_found_exception_handler),
        (UnauthorizedError, unauthorized_exception_handler),
        (BusinessValidationError, business_validation_exception_handler),
        (ConflictError, conflict_exception_handler),
        (OAuthFlowError, general_exception_handler),
        (Exception, general_exception_handler),
    ]

    for exception_type, handler in handlers:
        app.add_exception_handler(
            exception_type,
            with_oauth_error_redirect(handler),
        )
