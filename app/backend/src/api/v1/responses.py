from typing import Any, TypeAlias

from src.core.handlers.problem_detail import ProblemDetail

ResponseSpec: TypeAlias = dict[int | str, dict[str, Any]]

R_422: ResponseSpec = {422: {"description": "Validation error", "model": ProblemDetail}}
R_500: ResponseSpec = {
    500: {"description": "Internal server error", "model": ProblemDetail}
}
R_401: ResponseSpec = {
    401: {"description": "Authentication required", "model": ProblemDetail}
}

COMMON_ERROR_RESPONSES: ResponseSpec = {**R_422, **R_500}
AUTHENTICATED_ERROR_RESPONSES: ResponseSpec = {
    **COMMON_ERROR_RESPONSES,
    **R_401,
}
