import os

from fastapi import FastAPI
from src.core.utils.env import env_bool
from starlette.middleware.sessions import SessionMiddleware

secret_key = os.getenv("OAUTH_SESSION_SECRET")

if not secret_key or not secret_key.strip():
    raise RuntimeError("OAUTH_SESSION_SECRET is required")


def setup_oauth_session_middleware(app: FastAPI):
    app.add_middleware(
        SessionMiddleware,
        secret_key=str(secret_key),
        session_cookie="oauth_session",
        same_site="lax",
        https_only=not env_bool(os.getenv("OAUTH_DEV"), False),
    )
