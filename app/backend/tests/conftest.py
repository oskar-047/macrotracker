import pytest
from fastapi.testclient import TestClient
from src.core import create_app
from src.core.config import Settings


@pytest.fixture(scope="session")
def test_settings() -> Settings:
    return Settings(
        postgres_user="test",
        postgres_password="test",
        postgres_db="kcal_tracker_test",
        postgres_host="db_test",
        app_env="test",
        app_version="0.0.0-test",
        enable_request_logging=False,
        google_client_id="test",
        google_client_secret="test",
        oauth_session_secret="test-secret",
        oauth_dev=True,
    )


# --- app fixture ---
@pytest.fixture(scope="session")
def app(test_settings: Settings):
    return create_app(test_settings)


# --- TestClient client fixture ---
@pytest.fixture
def client(app):
    with TestClient(app) as c:
        yield c


# --- auto clear dependency overrides ---
@pytest.fixture(autouse=True)
def _clear_overrides(app):
    yield
    app.dependency_overrides.clear()
