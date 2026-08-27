from src.domain.models.oauth_account_model import OAuthAccountCreateIn
from src.domain.models.user_model import UserCreateIn
from src.services.oauth_account_service import OAuthAccountService
from src.services.session_service import SessionService
from src.services.user_service import UserService


class AuthService:
    def __init__(
        self,
        user_service: UserService,
        oauth_account_service: OAuthAccountService,
        session_service: SessionService,
    ) -> None:
        self._user_service = user_service
        self._oauth_account_service = oauth_account_service
        self._session_service = session_service

    def authenticate_with_oauth(self, provider: str, sub: str, email: str) -> str:
        user_id = self._oauth_account_service.try_get_user_id_by_provider_subject(
            provider, 
            sub
        )

        if user_id:
            return self._session_service.create(user_id)

        user = self._user_service.create(data=UserCreateIn(name="username"))
        self._oauth_account_service.create(
            user_id=user.id, 
            data=OAuthAccountCreateIn(provider=provider, subject=sub, email=email)
        )
        return self._session_service.create(user.id)


