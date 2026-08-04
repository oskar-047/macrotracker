import uuid

from fastapi import FastAPI, Request
from src.observability.logging.trace_context import reset_trace_id, set_trace_id

TRACE_ID_HEADER = "X-Request-ID"


def setup_trace_id_middleware(app: FastAPI) -> None:
    @app.middleware("http")
    async def trace_id_middleware(request: Request, call_next):
        trace_id = str(uuid.uuid4())
        request.state.trace_id = trace_id
        context_token = set_trace_id(trace_id)

        try:
            response = await call_next(request)
            response.headers[TRACE_ID_HEADER] = trace_id
            return response
        finally:
            reset_trace_id(context_token)
