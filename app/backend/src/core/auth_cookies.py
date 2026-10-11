from fastapi import Response
from src.core.config import Settings


def set_session_cookie(response: Response, token: str, settings: Settings) -> None:
    response.set_cookie(
        key="session",
        value=token,
        max_age=int(settings.session_duration.total_seconds()),
        httponly=True,
        secure=not settings.oauth_dev,
        samesite="strict",
        path="/",
    )
