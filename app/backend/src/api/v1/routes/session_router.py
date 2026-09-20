from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from src.api.deps.session_deps import (
    AuthenticatedUserId,
    get_session_service,
    get_session_token,
)
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES
from src.services.session_service import SessionService

router = APIRouter(prefix="/session", tags=["session"])


@router.delete(
    "/current",
    status_code=status.HTTP_204_NO_CONTENT,
    response_description="Current session revoked",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def revoke_current_session(
    response: Response,
    token: Annotated[str, Depends(get_session_token)],
    _user_id: AuthenticatedUserId,
    service: Annotated[SessionService, Depends(get_session_service)],
) -> None:
    service.revoke(token)
    response.delete_cookie(key="session")


@router.delete(
    "/all",
    status_code=status.HTTP_204_NO_CONTENT,
    response_description="All user sessions revoked",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def revoke_all_sessions(
    response: Response,
    user_id: AuthenticatedUserId,
    service: Annotated[SessionService, Depends(get_session_service)],
) -> None:
    service.revoke_all(user_id)
    response.delete_cookie(key="session")
