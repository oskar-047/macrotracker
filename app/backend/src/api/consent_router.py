from typing import Annotated, Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel
from src.api.deps.app_deps import get_settings
from src.api.deps.consent_deps import get_consent_service, get_pending_user_id
from src.api.deps.session_deps import AuthenticatedUserId, get_session_service
from src.api.deps.user_deps import get_user_service
from src.core.auth_cookies import set_session_cookie
from src.core.config import Settings
from src.core.pending_consent import clear_pending_consent_cookie
from src.services.consent_service import CONSENT_TEXT_VERSION, ConsentService
from src.services.session_service import SessionService
from src.services.user_service import UserService

router = APIRouter(prefix="/auth/consent")


def require_same_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if not origin or urlsplit(origin).netloc != request.headers.get("host"):
        raise HTTPException(status_code=403, detail="Same-origin request required.")


class ConsentAcceptance(BaseModel):
    accepted: Literal[True]
    text_version: str


@router.get("")
def get_pending_consent(user_id: Annotated[int, Depends(get_pending_user_id)]):
    return {"text_version": CONSENT_TEXT_VERSION}


@router.post("", status_code=204)
def accept_consent(
    data: ConsentAcceptance,
    request: Request,
    response: Response,
    user_id: Annotated[int, Depends(get_pending_user_id)],
    consents: Annotated[ConsentService, Depends(get_consent_service)],
    sessions: Annotated[SessionService, Depends(get_session_service)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> None:
    require_same_origin(request)
    if data.text_version != CONSENT_TEXT_VERSION:
        raise HTTPException(status_code=409, detail="Consent text has changed.")
    consents.accept(user_id)
    token = sessions.create(user_id)
    clear_pending_consent_cookie(response)
    set_session_cookie(response, token, settings)


@router.delete("/withdraw", status_code=204)
def withdraw_consent(
    request: Request,
    response: Response,
    user_id: AuthenticatedUserId,
    service: Annotated[UserService, Depends(get_user_service)],
) -> None:
    require_same_origin(request)
    # Account deletion cascades to consents and all sessions in one transaction.
    service.delete(user_id)
    request.session.clear()
    response.delete_cookie("session")
    response.delete_cookie("oauth_session")
    clear_pending_consent_cookie(response)
