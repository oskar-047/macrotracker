from unittest.mock import Mock, create_autospec

import httpx2 as httpx
import pytest
from authlib.integrations.base_client.errors import OAuthError
from authlib.integrations.starlette_client.apps import StarletteOAuth2App
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.app_deps import get_oauth, get_settings
from src.api.deps.auth_deps import get_auth_service
from src.core.config import Settings
from src.domain.errors import ConflictError
from src.services.auth_service import AuthService
from starlette.responses import RedirectResponse

# === FIXTURES ===


@pytest.fixture
def google_client(app: FastAPI) -> Mock:
    google = create_autospec(StarletteOAuth2App, instance=True, spec_set=True)
    oauth = Mock()
    oauth.google = google
    app.dependency_overrides[get_oauth] = lambda: oauth
    return google


@pytest.fixture
def auth_service(app: FastAPI) -> Mock:
    service = create_autospec(AuthService, instance=True, spec_set=True)
    app.dependency_overrides[get_auth_service] = lambda: service
    return service


def configure_token(google_client: Mock, email_verified: bool | None = True) -> None:
    google_client.authorize_access_token.return_value = {
        "userinfo": {
            "sub": "google-subject",
            "email": "user@example.com",
            "email_verified": email_verified,
        }
    }


# === GET /auth/google/login ===


class TestGoogleLogin:
    def test_redirects_to_google(
        self,
        client: TestClient,
        google_client: Mock,
    ) -> None:
        google_client.authorize_redirect.return_value = RedirectResponse(
            "https://accounts.google.test/authorize",
            status_code=302,
        )

        response = client.get("/auth/google/login", follow_redirects=False)

        assert response.status_code == 302
        assert response.headers["location"] == (
            "https://accounts.google.test/authorize"
        )
        google_client.authorize_redirect.assert_awaited_once()
        redirect_uri = google_client.authorize_redirect.await_args.args[1]
        assert str(redirect_uri) == "http://testserver/auth/google/callback"

    def test_redirects_to_error_when_google_is_not_registered(
        self,
        app: FastAPI,
        client: TestClient,
    ) -> None:
        oauth = Mock()
        oauth.google = None
        app.dependency_overrides[get_oauth] = lambda: oauth

        with TestClient(app, raise_server_exceptions=False) as error_client:
            response = error_client.get("/auth/google/login", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/auth/error?code=internal_error"


# === GET /auth/google/callback ===


class TestGoogleCallback:
    @pytest.mark.parametrize(
        ("oauth_dev", "secure_cookie"),
        [(True, False), (False, True)],
    )
    def test_authenticates_user_and_sets_session_cookie(
        self,
        client: TestClient,
        app: FastAPI,
        test_settings: Settings,
        google_client: Mock,
        auth_service: Mock,
        oauth_dev: bool,
        secure_cookie: bool,
    ) -> None:
        settings = test_settings.model_copy(update={"oauth_dev": oauth_dev})
        app.dependency_overrides[get_settings] = lambda: settings
        configure_token(google_client)
        auth_service.authenticate_with_oauth.return_value = "session-token"

        response = client.get("/auth/google/callback", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/home"
        auth_service.authenticate_with_oauth.assert_called_once_with(
            provider="google",
            sub="google-subject",
            email="user@example.com",
        )
        google_client.authorize_access_token.assert_awaited_once()
        set_cookie = response.headers["set-cookie"]
        assert "session=session-token" in set_cookie
        assert "HttpOnly" in set_cookie
        assert "Max-Age=43200" in set_cookie
        assert "Path=/" in set_cookie
        assert "SameSite=strict" in set_cookie
        assert ("Secure" in set_cookie) is secure_cookie

    def test_redirects_to_error_when_authentication_conflicts(
        self,
        client: TestClient,
        google_client: Mock,
        auth_service: Mock,
    ) -> None:
        configure_token(google_client)
        internal_detail = "Duplicate OAuth subject in private account storage"
        auth_service.authenticate_with_oauth.side_effect = ConflictError(
            internal_detail
        )

        response = client.get("/auth/google/callback", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/auth/error?code=account_conflict"
        assert "session" not in response.cookies
        assert internal_detail not in response.text
        assert internal_detail not in " ".join(response.headers.values())
        auth_service.authenticate_with_oauth.assert_called_once_with(
            provider="google",
            sub="google-subject",
            email="user@example.com",
        )

    def test_redirects_to_error_when_authentication_fails_unexpectedly(
        self,
        app: FastAPI,
        google_client: Mock,
        auth_service: Mock,
    ) -> None:
        configure_token(google_client)
        internal_detail = "Private database failure during OAuth session creation"
        auth_service.authenticate_with_oauth.side_effect = RuntimeError(
            internal_detail
        )

        with TestClient(app, raise_server_exceptions=False) as error_client:
            response = error_client.get("/auth/google/callback", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/auth/error?code=internal_error"
        assert "session" not in response.cookies
        assert internal_detail not in response.text
        assert internal_detail not in " ".join(response.headers.values())
        auth_service.authenticate_with_oauth.assert_called_once_with(
            provider="google",
            sub="google-subject",
            email="user@example.com",
        )

    def test_redirects_to_error_when_access_is_cancelled(
        self,
        client: TestClient,
        google_client: Mock,
        auth_service: Mock,
    ) -> None:
        google_client.authorize_access_token.side_effect = OAuthError(
            error="access_denied",
            description="The user denied access",
        )

        response = client.get("/auth/google/callback", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/auth/error?code=access_cancelled"
        auth_service.authenticate_with_oauth.assert_not_called()

    def test_redirects_to_error_when_provider_fails(
        self,
        client: TestClient,
        google_client: Mock,
        auth_service: Mock,
    ) -> None:
        google_client.authorize_access_token.side_effect = httpx.ConnectError(
            "Google is unavailable"
        )

        response = client.get("/auth/google/callback", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/auth/error?code=provider_unavailable"
        auth_service.authenticate_with_oauth.assert_not_called()

    @pytest.mark.parametrize("email_verified", [False, None])
    def test_redirects_to_error_when_email_is_not_verified(
        self,
        client: TestClient,
        google_client: Mock,
        auth_service: Mock,
        email_verified: bool | None,
    ) -> None:
        configure_token(google_client, email_verified=email_verified)

        response = client.get("/auth/google/callback", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/auth/error?code=email_not_verified"
        auth_service.authenticate_with_oauth.assert_not_called()
