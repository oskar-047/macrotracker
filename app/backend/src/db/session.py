from functools import lru_cache

from sqlalchemy.orm import sessionmaker

from .engine import get_engine


@lru_cache
def get_session_local():
    SessionLocal = sessionmaker(
        bind=get_engine(),
        autoflush=False,
        autocommit=False,
    )

    return SessionLocal
