from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.oauth_account_deps import get_oauth_account_service
from src.api.deps.session_deps import get_user_id_by_token
from src.domain.errors import ConflictError, EntityNotFoundError, ProblemType
from src.domain.models.oauth_account_model import OAuthAccount
from src.services.oauth_account_service import OAuthAccountService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def oauth_account() -> OAuthAccount:
    return OAuthAccount(
        id=10,
        provider="google",
        email="user@example.com",
    )


@pytest.fixture(autouse=True)
def authenticated_user(request: pytest.FixtureRequest, app: FastAPI) -> None:
    if request.node.get_closest_marker("without_auth_override"):
        return

    app.dependency_overrides[get_user_id_by_token] = lambda: USER_ID


@pytest.fixture
def oauth_account_service(app: FastAPI) -> Mock:
    service = create_autospec(OAuthAccountService, instance=True, spec_set=True)
    app.dependency_overrides[get_oauth_account_service] = lambda: service
    return service


# === AUTHENTICATION ===


@pytest.mark.without_auth_override
class TestOAuthAccountAuthentication:
    @pytest.mark.parametrize(
        ("method", "path"),
        [
            ("GET", "/api/v1/oauth-accounts"),
            ("DELETE", "/api/v1/oauth-accounts/1"),
        ],
    )
    def test_requires_authentication(
        self,
        client: TestClient,
        oauth_account_service: Mock,
        method: str,
        path: str,
    ) -> None:
        response = client.request(method, path)

        assert response.status_code == 401
        assert oauth_account_service.method_calls == []


# === GET /api/v1/oauth-accounts ===


class TestListOAuthAccounts:
    def test_lists_oauth_accounts(
        self,
        client: TestClient,
        oauth_account_service: Mock,
        oauth_account: OAuthAccount,
    ) -> None:
        oauth_account_service.list_by_user_id.return_value = [oauth_account]

        response = client.get("/api/v1/oauth-accounts")

        assert response.status_code == 200
        assert response.json() == {
            "items": [
                {
                    "id": oauth_account.id,
                    "provider": oauth_account.provider,
                    "email": oauth_account.email,
                }
            ]
        }
        oauth_account_service.list_by_user_id.assert_called_once_with(USER_ID)

    def test_returns_empty_list(
        self,
        client: TestClient,
        oauth_account_service: Mock,
    ) -> None:
        oauth_account_service.list_by_user_id.return_value = []

        response = client.get("/api/v1/oauth-accounts")

        assert response.status_code == 200
        assert response.json() == {"items": []}
        oauth_account_service.list_by_user_id.assert_called_once_with(USER_ID)

    def test_returns_not_found_when_user_does_not_exist(
        self,
        client: TestClient,
        oauth_account_service: Mock,
    ) -> None:
        oauth_account_service.list_by_user_id.side_effect = EntityNotFoundError(
            "User", USER_ID
        )

        response = client.get("/api/v1/oauth-accounts")

        assert response.status_code == 404


# === DELETE /api/v1/oauth-accounts/{oauth_account_id} ===


class TestDeleteOAuthAccount:
    def test_deletes_oauth_account(
        self,
        client: TestClient,
        oauth_account_service: Mock,
        oauth_account: OAuthAccount,
    ) -> None:
        response = client.delete(f"/api/v1/oauth-accounts/{oauth_account.id}")

        assert response.status_code == 204
        assert response.content == b""
        oauth_account_service.delete.assert_called_once_with(
            USER_ID,
            oauth_account.id,
        )

    def test_returns_not_found(
        self,
        client: TestClient,
        oauth_account_service: Mock,
    ) -> None:
        oauth_account_service.delete.side_effect = EntityNotFoundError(
            "OAuth account", 999
        )

        response = client.delete("/api/v1/oauth-accounts/999")

        assert response.status_code == 404
        oauth_account_service.delete.assert_called_once_with(USER_ID, 999)

    def test_returns_conflict_for_last_oauth_account(
        self,
        client: TestClient,
        oauth_account_service: Mock,
    ) -> None:
        oauth_account_service.delete.side_effect = ConflictError(
            "The last OAuth account cannot be deleted.",
            type=ProblemType.LAST_OAUTH_ACCOUNT_CANNOT_BE_DELETED,
        )

        response = client.delete("/api/v1/oauth-accounts/10")

        assert response.status_code == 409
        assert response.json()["type"] == (
            "urn:problem:last-oauth-account-cannot-be-deleted"
        )
        oauth_account_service.delete.assert_called_once_with(USER_ID, 10)

    @pytest.mark.parametrize("oauth_account_id", ["not-an-id", "0"])
    def test_rejects_invalid_oauth_account_id(
        self,
        client: TestClient,
        oauth_account_service: Mock,
        oauth_account_id: str,
    ) -> None:
        response = client.delete(f"/api/v1/oauth-accounts/{oauth_account_id}")

        assert response.status_code == 422
        oauth_account_service.delete.assert_not_called()
