import hashlib

from fastapi import Response
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from src.core.config import Settings
from src.domain.errors import UnauthorizedError

PENDING_CONSENT_COOKIE = "pending_consent"
PENDING_CONSENT_SECONDS = 600
PENDING_CONSENT_PATH = "/auth/consent"


def _serializer(settings: Settings) -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(
        settings.oauth_session_secret,
        salt="macrotrack.pending-consent.v1",
        signer_kwargs={"digest_method": hashlib.sha256},
    )


def set_pending_consent_cookie(
    response: Response, user_id: int, settings: Settings
) -> None:
    token = _serializer(settings).dumps({"user_id": user_id})
    response.set_cookie(
        key=PENDING_CONSENT_COOKIE,
        value=token,
        max_age=PENDING_CONSENT_SECONDS,
        httponly=True,
        secure=not settings.oauth_dev,
        samesite="strict",
        path=PENDING_CONSENT_PATH,
    )


def get_pending_consent_user_id(token: str | None, settings: Settings) -> int:
    if token is None:
        raise UnauthorizedError("No pending consent. Sign in again.")
    try:
        data = _serializer(settings).loads(token, max_age=PENDING_CONSENT_SECONDS)
    except SignatureExpired as exc:
        raise UnauthorizedError("Pending consent expired. Sign in again.") from exc
    except BadSignature as exc:
        raise UnauthorizedError("Invalid pending consent. Sign in again.") from exc
    user_id = data.get("user_id") if isinstance(data, dict) else None
    if type(user_id) is not int or user_id <= 0:
        raise UnauthorizedError("Invalid pending consent. Sign in again.")
    return user_id


def clear_pending_consent_cookie(response: Response) -> None:
    response.delete_cookie(PENDING_CONSENT_COOKIE, path=PENDING_CONSENT_PATH)
