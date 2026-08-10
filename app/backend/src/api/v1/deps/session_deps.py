from fastapi import Depends
from sqlalchemy.orm import Session
from src.db.deps import get_db
from src.repositories.postgres.session_repo import PostgresSessionRepo
from src.repositories.postgres.user_repo import PostgresUserRepo
from src.services.session_service import SessionService


def get_session_service(db: Session = Depends(get_db)) -> SessionService:
    session_repo = PostgresSessionRepo(db=db)
    user_repo = PostgresUserRepo(db=db)
    return SessionService(session_repo=session_repo, user_repo=user_repo)
