from typing import Annotated

from fastapi.responses import RedirectResponse
import httpx2 as httpx
from authlib.integrations.base_client.errors import OAuthError
from authlib.integrations.starlette_client import OAuth
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from starlette.status import HTTP_303_SEE_OTHER
from src.api.deps.app_deps import get_oauth, get_settings
from src.api.deps.auth_deps import get_auth_service
from src.core.config import Settings
from src.domain.errors import UnauthorizedError
from src.services.auth_service import AuthService

router = APIRouter(prefix="/auth")


@router.get("/google/login")
async def google_login(
    request: Request,
    oauth: Annotated[OAuth, Depends(get_oauth)],
):
    google = oauth.google

    if google is None:
        raise RuntimeError("Google OAuth client is not registered")

    redirect_uri = request.url_for("google_callback")

    return await google.authorize_redirect(request, redirect_uri)


@router.get("/google/callback")
async def google_callback(
    request: Request,
    response: Response,
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
    settings: Annotated[Settings, Depends(get_settings)],
    oauth: Annotated[OAuth, Depends(get_oauth)],
):
    try:
        token = await oauth.google.authorize_access_token(request)  # pyright: ignore
    except OAuthError as exc:
        raise UnauthorizedError("OAuth authentication failed.") from exc
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OAuth provider is temporarily unavailable.",
        ) from exc

    userinfo = token["userinfo"]

    if userinfo.get("email_verified") is not True:
        raise UnauthorizedError("OAuth email is not verified.")

    session_token = auth_service.authenticate_with_oauth(
        provider="google", sub=userinfo["sub"], email=userinfo["email"]
    )

    redirect_response = RedirectResponse(
        url="/test",
        status_code=status.HTTP_303_SEE_OTHER,
    )

    redirect_response.set_cookie(
        key="session",
        value=session_token,
        max_age=int(settings.session_duration.total_seconds()),
        httponly=True,
        secure=not settings.oauth_dev,
        samesite="strict",
        path="/",
    )

    return redirect_response
