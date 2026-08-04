from contextlib import asynccontextmanager

from fastapi import FastAPI
from src.observability.logging import logger


@asynccontextmanager
async def lifespan(
    app: FastAPI,
):
    logger.info("app startup")
    yield
    logger.info("shutdown")
