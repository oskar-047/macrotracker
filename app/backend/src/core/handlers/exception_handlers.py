from http import HTTPStatus
from typing import Any

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from src.domain.errors import (
    BusinessValidationError,
    ConflictError,
    EntityNotFoundError,
    UnauthorizedError,
)
from src.observability.logging import logger
from starlette.exceptions import HTTPException as StarletteHTTPException

from .problem_detail import ProblemDetail

_REQUEST_PARTS = {"body", "query", "path", "header", "cookie"}


def _sanitize_json_value(value: Any) -> Any:
    if isinstance(value, BaseException):
        return str(value)

    if isinstance(value, dict):
        return {key: _sanitize_json_value(item) for key, item in value.items()}

    if isinstance(value, list):
        return [_sanitize_json_value(item) for item in value]

    if isinstance(value, tuple):
        return tuple(_sanitize_json_value(item) for item in value)

    return value


def _get_http_status_title(status_code: int, default: str = "Unknown Error") -> str:
    try:
        return HTTPStatus(status_code).phrase
    except ValueError:
        return default


def _get_problem_instance(request: Request) -> str:
    trace_id = getattr(request.state, "trace_id", None)
    if isinstance(trace_id, str) and trace_id:
        return f"urn:error:{trace_id}"
    return "urn:error:unknown"


def _coerce_errors_list(raw_errors: Any) -> list[dict[str, Any]] | None:
    safe_errors = _sanitize_json_value(raw_errors)
    if isinstance(safe_errors, list):
        return [item for item in safe_errors if isinstance(item, dict)]
    return None


def _map_validation_code(error_type: str) -> str:
    if error_type == "missing" or error_type.endswith(".missing"):
        return "missing"

    if "none" in error_type and "required" not in error_type:
        return "null"

    if (
        "too_short" in error_type
        or "too_long" in error_type
        or "greater_than" in error_type
        or "less_than" in error_type
        or "pattern" in error_type
        or "multiple_of" in error_type
        or "constraint" in error_type
    ):
        return "constraint"

    if (
        error_type.endswith("_type")
        or error_type.endswith("_parsing")
        or "type_error" in error_type
    ):
        return "type"

    return "validation_error"


def _build_validation_message(error_type: str, fallback: str | None) -> str:
    message_map = {
        "missing": "Field is required.",
        "string_too_short": "String is too short.",
        "string_too_long": "String is too long.",
        "string_type": "Invalid string value.",
        "int_parsing": "Invalid integer value.",
        "float_parsing": "Invalid numeric value.",
        "bool_parsing": "Invalid boolean value.",
        "none_not_allowed": "Null value is not allowed.",
        "greater_than": "Value is lower than allowed minimum.",
        "greater_than_equal": "Value is lower than allowed minimum.",
        "less_than": "Value exceeds allowed maximum.",
        "less_than_equal": "Value exceeds allowed maximum.",
        "string_pattern_mismatch": "Value does not match required pattern.",
    }
    if error_type in message_map:
        return message_map[error_type]
    if isinstance(fallback, str) and fallback:
        return fallback
    return "Invalid value."


def _extract_error_in_and_path(location: tuple[Any, ...]) -> tuple[str, str]:
    if not location:
        return "body", ""

    first = str(location[0])
    if first in _REQUEST_PARTS:
        target_in = first
        path_parts = [str(part) for part in location[1:]]
    else:
        target_in = "body"
        path_parts = [str(part) for part in location]

    return target_in, ".".join(path_parts)


def _build_validation_errors(raw_errors: list[dict[str, Any]]) -> list[dict[str, Any]]:
    errors: list[dict[str, Any]] = []

    for raw in raw_errors:
        if not isinstance(raw, dict):
            continue

        location = raw.get("loc")
        if isinstance(location, tuple):
            loc_tuple = location
        elif isinstance(location, list):
            loc_tuple = tuple(location)
        else:
            loc_tuple = ()

        error_type = str(raw.get("type", "validation_error"))
        target_in, path = _extract_error_in_and_path(loc_tuple)

        errors.append(
            {
                "in": target_in,
                "path": path,
                "code": _map_validation_code(error_type),
                "message": _build_validation_message(error_type, raw.get("msg")),
            }
        )

    return _sanitize_json_value(errors)


async def http_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    if not isinstance(exc, StarletteHTTPException):
        raise TypeError("http_exception_handler received an unexpected exception type")
    status_code = exc.status_code
    payload = exc.detail if isinstance(exc.detail, dict) else None

    if status_code >= HTTPStatus.INTERNAL_SERVER_ERROR:
        detail = "Unexpected error occurred."
        errors = None
        logger.error(
            "HTTP exception mapped to server error status=%s",
            status_code,
        )
    else:
        payload_detail = payload.get("detail") if isinstance(payload, dict) else None
        if isinstance(exc.detail, str):
            detail = exc.detail
        elif isinstance(payload_detail, str):
            detail = payload_detail
        else:
            detail = _get_http_status_title(status_code)

        errors = (
            _coerce_errors_list(payload.get("errors"))
            if isinstance(payload, dict)
            else None
        )

    problem = ProblemDetail(
        type=(
            payload.get("type", "about:blank")
            if isinstance(payload, dict)
            else "about:blank"
        ),
        title=_get_http_status_title(status_code),
        status=status_code,
        detail=detail,
        instance=_get_problem_instance(request),
        errors=errors,
    )
    return JSONResponse(
        status_code=status_code,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
        headers=exc.headers or None,
    )


async def validation_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    if not isinstance(exc, RequestValidationError):
        raise TypeError(
            "validation_exception_handler received an unexpected exception type"
        )
    safe_errors = _sanitize_json_value(exc.errors())
    errors = (
        _build_validation_errors(safe_errors)
        if isinstance(safe_errors, list)
        else _build_validation_errors([])
    )
    problem = ProblemDetail(
        title=HTTPStatus.UNPROCESSABLE_ENTITY.phrase,
        status=HTTPStatus.UNPROCESSABLE_ENTITY,
        detail="Request validation failed. Check the 'errors' field.",
        instance=_get_problem_instance(request),
        errors=errors,
    )
    return JSONResponse(
        status_code=HTTPStatus.UNPROCESSABLE_ENTITY,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
    )


async def value_error_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    if not isinstance(exc, ValueError):
        raise TypeError(
            "value_error_exception_handler received an unexpected exception type"
        )
    problem = ProblemDetail(
        title=HTTPStatus.UNPROCESSABLE_ENTITY.phrase,
        status=HTTPStatus.UNPROCESSABLE_ENTITY,
        detail="Invalid value for this operation.",
        instance=_get_problem_instance(request),
    )
    return JSONResponse(
        status_code=HTTPStatus.UNPROCESSABLE_ENTITY,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
    )


async def not_found_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    if not isinstance(exc, EntityNotFoundError):
        raise TypeError(
            "not_found_exception_handler received an unexpected exception type"
        )
    problem = ProblemDetail(
        title=HTTPStatus.NOT_FOUND.phrase,
        status=HTTPStatus.NOT_FOUND,
        detail=str(exc),
        instance=_get_problem_instance(request),
    )
    return JSONResponse(
        status_code=HTTPStatus.NOT_FOUND,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
    )


async def unauthorized_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    if not isinstance(exc, UnauthorizedError):
        raise TypeError(
            "unauthorized_exception_handler received an unexpected exception type"
        )
    problem = ProblemDetail(
        title=HTTPStatus.UNAUTHORIZED.phrase,
        status=HTTPStatus.UNAUTHORIZED,
        detail=str(exc),
        instance=_get_problem_instance(request),
    )
    return JSONResponse(
        status_code=HTTPStatus.UNAUTHORIZED,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
    )


async def business_validation_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    if not isinstance(exc, BusinessValidationError):
        raise TypeError(
            "business_validation_exception_handler received an unexpected "
            "exception type"
        )
    problem = ProblemDetail(
        type=exc.type,
        title=HTTPStatus.UNPROCESSABLE_ENTITY.phrase,
        status=HTTPStatus.UNPROCESSABLE_ENTITY,
        detail=str(exc),
        instance=_get_problem_instance(request),
    )
    return JSONResponse(
        status_code=HTTPStatus.UNPROCESSABLE_ENTITY,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
    )


async def conflict_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    if not isinstance(exc, ConflictError):
        raise TypeError(
            "conflict_exception_handler received an unexpected exception type"
        )
    problem = ProblemDetail(
        type=exc.type,
        title=HTTPStatus.CONFLICT.phrase,
        status=HTTPStatus.CONFLICT,
        detail=str(exc),
        instance=_get_problem_instance(request),
    )
    return JSONResponse(
        status_code=HTTPStatus.CONFLICT,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
    )


async def general_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    logger.exception("Unhandled exception")
    problem = ProblemDetail(
        title=HTTPStatus.INTERNAL_SERVER_ERROR.phrase,
        status=HTTPStatus.INTERNAL_SERVER_ERROR,
        detail="Unexpected error occurred",
        instance=_get_problem_instance(request),
    )
    return JSONResponse(
        status_code=HTTPStatus.INTERNAL_SERVER_ERROR,
        content=problem.model_dump(exclude_none=True),
        media_type="application/problem+json",
    )
