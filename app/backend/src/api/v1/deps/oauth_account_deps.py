from fastapi import Depends
from sqlalchemy.orm import Session
from src.db.deps import get_db
from src.repositories.postgres.oauth_account_repo import PostgresOAuthAccountRepo
from src.repositories.postgres.user_repo import PostgresUserRepo
from src.services.oauth_account_service import OAuthAccountService


def get_oauth_account_service(db: Session = Depends(get_db)) -> OAuthAccountService:
    oauth_account_repo = PostgresOAuthAccountRepo(db=db)
    user_repo = PostgresUserRepo(db=db)
    return OAuthAccountService(
        oauth_account_repo=oauth_account_repo,
        user_repo=user_repo,
    )
