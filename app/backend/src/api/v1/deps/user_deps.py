from fastapi import Depends
from sqlalchemy.orm import Session
from src.db.deps import get_db
from src.repositories.postgres.user_repo import PostgresUserRepo
from src.services.user_service import UserService


def get_user_service(db: Session = Depends(get_db)) -> UserService:
    user_repo = PostgresUserRepo(db=db)
    return UserService(user_repo=user_repo)
