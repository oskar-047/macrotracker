from collections.abc import Iterator
from unittest.mock import Mock, create_autospec
from uuid import uuid4

import pytest
from authlib.integrations.starlette_client.apps import StarletteOAuth2App
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import delete, func, select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker
from src.api.deps.app_deps import get_oauth
from src.db.models.oauth_account_orm import OAuthAccount as OrmOAuthAccount
from src.db.models.session_orm import Session as OrmSession
from src.db.models.user_orm import User as OrmUser
from src.domain.models.oauth_account_model import OAuthAccountCreateIn
from src.domain.models.session_model import SessionCreateIn
from src.repositories.postgres.oauth_account_repo import PostgresOAuthAccountRepo
from src.repositories.postgres.session_repo import PostgresSessionRepo

pytestmark = pytest.mark.integration


@pytest.fixture
def google_client(app: FastAPI) -> Mock:
    google = create_autospec(StarletteOAuth2App, instance=True, spec_set=True)
    google.authorize_access_token.return_value = {
        "userinfo": {
            "sub": f"google-callback-test-{uuid4().hex}",
            "email": "google-callback-test@example.com",
            "email_verified": True,
        }
    }
    oauth = Mock()
    oauth.google = google
    app.dependency_overrides[get_oauth] = lambda: oauth
    return google


@pytest.fixture
def callback_client(
    app: FastAPI,
    integration_engine: Engine,
    monkeypatch: pytest.MonkeyPatch,
) -> Iterator[TestClient]:
    monkeypatch.setattr(
        app.state,
        "session_local",
        sessionmaker(bind=integration_engine, autoflush=False),
    )
    with TestClient(app, raise_server_exceptions=False) as client:
        yield client


@pytest.fixture
def attempted_user_ids(integration_engine: Engine) -> Iterator[list[int]]:
    user_ids: list[int] = []
    try:
        yield user_ids
    finally:
        # Clean up this test's signup, including any incorrectly committed rows.
        if user_ids:
            with Session(integration_engine) as db:
                db.execute(delete(OrmUser).where(OrmUser.id.in_(user_ids)))
                db.commit()


class TestGoogleCallbackSuccess:
    def test_callback_cookie_authenticates_the_created_user(
        self,
        callback_client: TestClient,
        google_client: Mock,
        integration_engine: Engine,
        attempted_user_ids: list[int],
    ) -> None:
        unauthenticated_response = callback_client.get("/api/v1/users/me")
        assert unauthenticated_response.status_code == 401

        callback_response = callback_client.get(
            "/auth/google/callback", follow_redirects=False
        )

        subject = google_client.authorize_access_token.return_value["userinfo"]["sub"]
        with Session(integration_engine) as verification_db:
            persisted_user_id = verification_db.scalar(
                select(OrmOAuthAccount.user_id).where(
                    OrmOAuthAccount.provider == "google",
                    OrmOAuthAccount.subject == subject,
                )
            )
        if persisted_user_id is not None:
            attempted_user_ids.append(persisted_user_id)

        assert callback_response.status_code == 303
        assert callback_response.headers["location"] == "/home"
        assert "session" in callback_response.cookies
        assert "session" in callback_client.cookies
        assert persisted_user_id is not None
        google_client.authorize_access_token.assert_awaited_once()

        authenticated_response = callback_client.get("/api/v1/users/me")

        assert authenticated_response.status_code == 200
        assert authenticated_response.json()["id"] == persisted_user_id


class TestGoogleCallbackRollback:
    @pytest.mark.parametrize(
        ("failure_stage", "expected_account_count"),
        [("oauth_account", 0), ("session", 1)],
    )
    def test_rolls_back_new_user_signup_when_creation_fails(
        self,
        callback_client: TestClient,
        google_client: Mock,
        integration_engine: Engine,
        monkeypatch: pytest.MonkeyPatch,
        attempted_user_ids: list[int],
        failure_stage: str,
        expected_account_count: int,
    ) -> None:
        rows_before_failure: list[tuple[int, int]] = []

        def record_rows_and_fail(db: Session, user_id: int) -> None:
            attempted_user_ids.append(user_id)
            user_count = db.execute(
                select(func.count()).select_from(OrmUser).where(OrmUser.id == user_id)
            ).scalar_one()
            account_count = db.execute(
                select(func.count())
                .select_from(OrmOAuthAccount)
                .where(OrmOAuthAccount.user_id == user_id)
            ).scalar_one()
            rows_before_failure.append((user_count, account_count))
            raise RuntimeError("Forced signup creation failure")

        def fail_account_creation(
            repo: PostgresOAuthAccountRepo,
            user_id: int,
            data: OAuthAccountCreateIn,
        ) -> None:
            record_rows_and_fail(repo._db, user_id)

        def fail_session_creation(
            repo: PostgresSessionRepo,
            user_id: int,
            data: SessionCreateIn,
        ) -> None:
            record_rows_and_fail(repo._db, user_id)

        if failure_stage == "oauth_account":
            monkeypatch.setattr(
                PostgresOAuthAccountRepo, "create", fail_account_creation
            )
        else:
            monkeypatch.setattr(PostgresSessionRepo, "create", fail_session_creation)

        response = callback_client.get("/auth/google/callback", follow_redirects=False)

        assert response.status_code == 303
        assert response.headers["location"] == "/auth/error?code=internal_error"
        assert "session" not in response.cookies
        google_client.authorize_access_token.assert_awaited_once()
        assert len(attempted_user_ids) == 1
        assert rows_before_failure == [(1, expected_account_count)]
        user_id = attempted_user_ids[0]

        # Use a separate connection, outside any test-owned transaction.
        with Session(integration_engine) as verification_db:
            assert verification_db.get(OrmUser, user_id) is None
            remaining_account = verification_db.scalar(
                select(OrmOAuthAccount.id).where(OrmOAuthAccount.user_id == user_id)
            )
            remaining_session = verification_db.scalar(
                select(OrmSession.id).where(OrmSession.user_id == user_id)
            )
            assert remaining_account is None
            assert remaining_session is None
