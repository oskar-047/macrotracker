from unittest.mock import Mock, create_autospec

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from src.api.deps.session_deps import (
    get_session_service,
    get_session_token,
    get_user_id_by_token,
)
from src.services.session_service import SessionService

SESSION_TOKEN = "session-token"
USER_ID = 1


# === FIXTURES ===


@pytest.fixture(autouse=True)
def authenticated_session(request: pytest.FixtureRequest, app: FastAPI) -> None:
    if request.node.get_closest_marker("without_auth_override"):
        return

    app.dependency_overrides[get_session_token] = lambda: SESSION_TOKEN
    app.dependency_overrides[get_user_id_by_token] = lambda: USER_ID


@pytest.fixture
def session_service(app: FastAPI) -> Mock:
    service = create_autospec(SessionService, instance=True, spec_set=True)
    app.dependency_overrides[get_session_service] = lambda: service
    return service


# === DELETE /api/v1/session/current ===


class TestRevokeCurrentSession:
    def test_revokes_current_session(
        self,
        client: TestClient,
        session_service: Mock,
    ) -> None:
        response = client.delete("/api/v1/session/current")

        assert response.status_code == 204
        assert response.content == b""
        session_service.revoke.assert_called_once_with(SESSION_TOKEN)
        set_cookie = response.headers["set-cookie"]
        assert 'session=""' in set_cookie
        assert "Max-Age=0" in set_cookie
        assert "Path=/" in set_cookie

    @pytest.mark.without_auth_override
    def test_requires_authentication(
        self,
        client: TestClient,
        session_service: Mock,
    ) -> None:
        response = client.delete("/api/v1/session/current")

        assert response.status_code == 401
        session_service.revoke.assert_not_called()


# === DELETE /api/v1/session/all ===


class TestRevokeAllSessions:
    def test_revokes_all_user_sessions(
        self,
        client: TestClient,
        session_service: Mock,
    ) -> None:
        response = client.delete("/api/v1/session/all")

        assert response.status_code == 204
        assert response.content == b""
        session_service.revoke_all.assert_called_once_with(USER_ID)
        set_cookie = response.headers["set-cookie"]
        assert 'session=""' in set_cookie
        assert "Max-Age=0" in set_cookie
        assert "Path=/" in set_cookie

    @pytest.mark.without_auth_override
    def test_requires_authentication(
        self,
        client: TestClient,
        session_service: Mock,
    ) -> None:
        response = client.delete("/api/v1/session/all")

        assert response.status_code == 401
        session_service.revoke_all.assert_not_called()
