from sqlalchemy.orm import Session, sessionmaker
from src.core.config import Settings

from .engine import get_engine


def get_session_local(settings: Settings) -> sessionmaker[Session]:
    SessionLocal = sessionmaker(
        bind=get_engine(settings),
        autoflush=False,
        autocommit=False,
    )

    return SessionLocal
