from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from src.api.v1.deps.session_deps import (
    get_session_service,
    get_session_token,
    get_user_id_by_token,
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
    _user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[SessionService, Depends(get_session_service)],
) -> None:
    service.revoke(token)
    response.delete_cookie(key="session")
