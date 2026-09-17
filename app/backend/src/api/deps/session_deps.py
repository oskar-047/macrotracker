from typing import Annotated

from fastapi import Cookie, Depends
from sqlalchemy.orm import Session
from src.api.deps.app_deps import get_settings
from src.core.config import Settings
from src.db.deps import get_db
from src.domain.errors import UnauthorizedError
from src.repositories.postgres.session_repo import PostgresSessionRepo
from src.repositories.postgres.user_repo import PostgresUserRepo
from src.services.session_service import SessionService


def get_session_service(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionService:
    session_repo = PostgresSessionRepo(db)
    user_repo = PostgresUserRepo(db)
    return SessionService(
        session_repo=session_repo,
        user_repo=user_repo,
        session_duration=settings.session_duration,
    )


def get_session_token(session: str | None = Cookie(default=None)) -> str:
    if session is None:
        raise UnauthorizedError("Session token is missing.")
    return session


def get_user_id_by_token(
    token: str = Depends(get_session_token),
    session_service: SessionService = Depends(get_session_service),
) -> int:
    user_id = session_service.try_get_user_id_by_token(token)
    if user_id is None:
        raise UnauthorizedError("Invalid or expired session token.")
    return user_id


AuthenticatedUserId = Annotated[int, Depends(get_user_id_by_token)]
