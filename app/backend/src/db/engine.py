from functools import lru_cache

from sqlalchemy import create_engine

from .settings import get_database_url


@lru_cache
def get_engine():
    engine = create_engine(
        get_database_url(),
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=10,
        pool_timeout=10,
        pool_recycle=1800,
    )

    return engine
