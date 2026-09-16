from fastapi import FastAPI
from src.core.config import Settings
from starlette.middleware.sessions import SessionMiddleware


def setup_oauth_session_middleware(app: FastAPI, settings: Settings) -> None:
    secret_key = settings.oauth_session_secret
    if not secret_key.strip():
        raise RuntimeError("OAUTH_SESSION_SECRET is required")

    app.add_middleware(
        SessionMiddleware,
        secret_key=secret_key,
        session_cookie="oauth_session",
        same_site="lax",
        https_only=not settings.oauth_dev,
    )
