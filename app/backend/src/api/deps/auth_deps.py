from fastapi import Depends
from sqlalchemy.orm import Session
from src.api.deps.app_deps import get_settings
from src.core.config import Settings
from src.db.deps import get_db
from src.repositories.postgres.consent_repo import PostgresConsentRepo
from src.repositories.postgres.oauth_account_repo import PostgresOAuthAccountRepo
from src.repositories.postgres.session_repo import PostgresSessionRepo
from src.repositories.postgres.user_repo import PostgresUserRepo
from src.services.auth_service import AuthService
from src.services.consent_service import ConsentService
from src.services.oauth_account_service import OAuthAccountService
from src.services.session_service import SessionService
from src.services.user_service import UserService


def get_auth_service(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AuthService:
    user_repo = PostgresUserRepo(db)
    oauth_account_repo = PostgresOAuthAccountRepo(db)
    session_repo = PostgresSessionRepo(db)

    user_service = UserService(user_repo=user_repo)
    oauth_account_service = OAuthAccountService(
        oauth_account_repo=oauth_account_repo,
        user_repo=user_repo,
    )
    session_service = SessionService(
        session_repo=session_repo,
        user_repo=user_repo,
        session_duration=settings.session_duration,
    )

    return AuthService(
        user_service=user_service,
        oauth_account_service=oauth_account_service,
        session_service=session_service,
        consent_service=ConsentService(PostgresConsentRepo(db)),
    )
