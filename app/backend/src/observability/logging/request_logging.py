import os
import time

from fastapi import FastAPI, Request

from .logging import logger

EXCLUDED_PATHS = {
    "/healthz",
}
SERVICE_NAME = os.getenv("SERVICE_NAME", "backend-api")
APP_ENV = os.getenv("APP_ENV", "unknown")
APP_VERSION = os.getenv("APP_VERSION", "unknown")


def _get_route_template(request: Request) -> str:
    route = request.scope.get("route")
    route_path = getattr(route, "path", None)
    if isinstance(route_path, str):
        return route_path
    return request.url.path


def setup_request_logging(app: FastAPI) -> None:
    @app.middleware("http")
    async def request_logging_middleware(request: Request, call_next):

        if request.url.path in EXCLUDED_PATHS:
            return await call_next(request)

        start = time.perf_counter()

        status_code = 500

        try:
            response = await call_next(request)
            status_code = response.status_code
            return response

        finally:
            duration_ms = (time.perf_counter() - start) * 1000.0

            # For future auth
            account_id = getattr(request.state, "account_id", None)
            route_template = _get_route_template(request)

            if account_id is None:
                logger.info(
                    (
                        "service=%s env=%s version=%s method=%s "
                        "path=%s route_template=%s status=%s duration_ms=%.2f"
                    ),
                    SERVICE_NAME,
                    APP_ENV,
                    APP_VERSION,
                    request.method,
                    request.url.path,
                    route_template,
                    status_code,
                    duration_ms,
                )
            else:
                logger.info(
                    (
                        "service=%s env=%s version=%s method=%s "
                        "path=%s route_template=%s status=%s duration_ms=%.2f "
                        "account_id=%s"
                    ),
                    SERVICE_NAME,
                    APP_ENV,
                    APP_VERSION,
                    request.method,
                    request.url.path,
                    route_template,
                    status_code,
                    duration_ms,
                    account_id,
                )
