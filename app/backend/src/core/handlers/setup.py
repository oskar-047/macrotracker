from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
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
    value_error_exception_handler,
)


def setup_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(ValueError, value_error_exception_handler)
    app.add_exception_handler(EntityNotFoundError, not_found_exception_handler)
    app.add_exception_handler(UnauthorizedError, unauthorized_exception_handler)
    app.add_exception_handler(
        BusinessValidationError,
        business_validation_exception_handler,
    )
    app.add_exception_handler(ConflictError, conflict_exception_handler)
    app.add_exception_handler(Exception, general_exception_handler)
