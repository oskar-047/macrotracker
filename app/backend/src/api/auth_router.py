import os
from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response
from src.api.deps.auth_deps import get_auth_service
from src.core.config import SESSION_DURATION
from src.core.oauth import oauth
from src.core.utils.env import env_bool
from src.domain.errors import UnauthorizedError
from src.services.auth_service import AuthService

router = APIRouter(prefix="/auth")


@router.get("/google/login")
async def google_login(request: Request):
    google = oauth.google

    if google is None:
        raise RuntimeError("Google OAuth client is not registered")

    redirect_uri = request.url_for("google_callback")

    return await google.authorize_redirect(request, redirect_uri)


@router.get("/google/callback")
async def google_callback(
    request: Request,
    response: Response,
    auth_service: Annotated[AuthService, Depends(get_auth_service)]
):
    token = await oauth.google.authorize_access_token(request)  # pyright: ignore

    userinfo = token["userinfo"]

    if userinfo.get("email_verified") is not True:
        raise UnauthorizedError("OAuth email is not verified.")

    session_token = auth_service.authenticate_with_oauth(
        provider="google",
        sub=userinfo["sub"],
        email=userinfo["email"]
    )

    response.set_cookie(
        key="session",
        value=session_token,
        max_age=int(SESSION_DURATION.total_seconds()),
        httponly=True,
        secure=not env_bool(os.getenv("OAUTH_DEV"), False),
        samesite="strict",
        path="/",
    )

    return {
        "sub": userinfo["sub"],
        "email": userinfo["email"],
        "email_verified": userinfo.get("email_verified"),
    }
