import pytest
from fastapi import FastAPI
from src.api.deps.session_deps import get_user_id_by_token

USER_ID = 1


@pytest.fixture(autouse=True)
def authenticated_user(request: pytest.FixtureRequest, app: FastAPI) -> None:
    if request.node.get_closest_marker("without_auth_override"):
        return

    app.dependency_overrides[get_user_id_by_token] = lambda: USER_ID
