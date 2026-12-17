from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from src.core.config import DatabaseSettings

from .settings import get_database_url


def get_engine(settings: DatabaseSettings) -> Engine:
    engine = create_engine(
        get_database_url(settings),
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=10,
        pool_timeout=10,
        pool_recycle=1800,
    )

    return engine
