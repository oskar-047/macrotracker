from typing import Annotated

import httpx2 as httpx
from authlib.integrations.base_client.errors import OAuthError
from authlib.integrations.starlette_client import OAuth
from fastapi import APIRouter, Depends, Request, status
from fastapi.responses import RedirectResponse
from src.api.deps.app_deps import get_oauth, get_settings
from src.api.deps.auth_deps import get_auth_service
from src.core.auth_cookies import set_session_cookie
from src.core.config import Settings
from src.core.oauth_error import OAuthFlowError
from src.core.pending_consent import (
    clear_pending_consent_cookie,
    set_pending_consent_cookie,
)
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

    try:
        return await google.authorize_redirect(request, redirect_uri)
    except httpx.HTTPError as exc:
        raise OAuthFlowError("provider_unavailable") from exc


@router.get("/google/callback")
async def google_callback(
    request: Request,
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
    settings: Annotated[Settings, Depends(get_settings)],
    oauth: Annotated[OAuth, Depends(get_oauth)],
):
    try:
        token = await oauth.google.authorize_access_token(request)  # pyright: ignore
    except OAuthError as exc:
        if exc.error == "access_denied":
            raise OAuthFlowError("access_cancelled") from exc
        if exc.error == "mismatching_state":
            raise OAuthFlowError("invalid_state") from exc
        raise OAuthFlowError("internal_error") from exc
    except httpx.HTTPError as exc:
        raise OAuthFlowError("provider_unavailable") from exc

    userinfo = token["userinfo"]

    if userinfo.get("email_verified") is not True:
        raise OAuthFlowError("email_not_verified")

    user_id, session_token = auth_service.authenticate_with_oauth(
        provider="google", sub=userinfo["sub"], email=userinfo["email"]
    )

    redirect_response = RedirectResponse(
        url="/home" if session_token else "/consent",
        status_code=status.HTTP_303_SEE_OTHER,
    )

    if session_token:
        set_session_cookie(redirect_response, session_token, settings)
        clear_pending_consent_cookie(redirect_response)
    else:
        set_pending_consent_cookie(redirect_response, user_id, settings)
        redirect_response.delete_cookie("session")

    return redirect_response
