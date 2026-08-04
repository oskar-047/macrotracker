import os

import pytest
from fastapi.testclient import TestClient
from src.core import create_app


# --- app fixture ---
@pytest.fixture(scope="session")
def app():
    os.environ["ENABLE_OBSERVABILITY"] = "false"
    return create_app()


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
