from fastapi import FastAPI

from .trace_id_middleware import setup_trace_id_middleware


def setup_middlewares(app: FastAPI) -> None:
    """
    Registers all aplication middlewares in the correct order.
    """
    setup_trace_id_middleware(app)
