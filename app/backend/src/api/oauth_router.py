from fastapi import APIRouter, Request
from src.core.oauth import oauth

router = APIRouter(prefix="/auth")


@router.get("/google/login")
async def google_login(request: Request):
    google = oauth.google

    if google is None:
        raise RuntimeError("Google OAuth client is not registered")

    redirect_uri = request.url_for("google_callback")

    return await google.authorize_redirect(request, redirect_uri)


@router.get("/google/callback")
async def google_callback(request: Request):
    token = await oauth.google.authorize_access_token(request)  # pyright: ignore

    userinfo = token["userinfo"]

    return {
        "sub": userinfo["sub"],
        "email": userinfo["email"],
        "email_verified": userinfo.get("email_verified"),
    }
