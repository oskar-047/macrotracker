import os

from fastapi import FastAPI
from src.core.utils.env import env_bool
from src.observability.logging import setup_logging, setup_request_logging



def setup_observability(app: FastAPI) -> None:
    # base logging
    setup_logging()
    
    # request-logging
    if env_bool(os.getenv("ENABLE_REQUEST_LOGGING")):
        setup_request_logging(app)

