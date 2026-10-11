from src.domain.models.oauth_account_model import OAuthAccountCreateIn
from src.domain.models.user_model import UserCreateIn
from src.services.consent_service import ConsentService
from src.services.oauth_account_service import OAuthAccountService
from src.services.session_service import SessionService
from src.services.user_service import UserService


class AuthService:
    def __init__(
        self,
        user_service: UserService,
        oauth_account_service: OAuthAccountService,
        session_service: SessionService,
        consent_service: ConsentService,
    ) -> None:
        self._user_service = user_service
        self._oauth_account_service = oauth_account_service
        self._session_service = session_service
        self._consent_service = consent_service

    def authenticate_with_oauth(
        self, provider: str, sub: str, email: str
    ) -> tuple[int, str | None]:
        user_id = self._oauth_account_service.try_get_user_id_by_provider_subject(
            provider, sub
        )

        if user_id:
            token = (
                self._session_service.create(user_id)
                if self._consent_service.has_consent(user_id)
                else None
            )
            return user_id, token

        user = self._user_service.create(data=UserCreateIn(name="username"))
        self._oauth_account_service.create(
            user_id=user.id,
            data=OAuthAccountCreateIn(provider=provider, subject=sub, email=email),
        )
        return user.id, None
