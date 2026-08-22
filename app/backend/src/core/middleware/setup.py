from fastapi import FastAPI

from .oauth_session_middleware import setup_oauth_session_middleware
from .trace_id_middleware import setup_trace_id_middleware


def setup_middlewares(app: FastAPI) -> None:
    """
    Registers all aplication middlewares in the correct order.
    """
    setup_trace_id_middleware(app)
    setup_oauth_session_middleware(app)
