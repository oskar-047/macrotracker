from fastapi import FastAPI
from src.core.config import Settings
from src.observability.logging import setup_logging, setup_request_logging


def setup_observability(app: FastAPI, settings: Settings) -> None:
    # base logging
    setup_logging()

    # request-logging
    if settings.enable_request_logging:
        setup_request_logging(app, settings)
