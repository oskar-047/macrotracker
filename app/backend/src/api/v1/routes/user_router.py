from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response, status
from src.api.deps.session_deps import AuthenticatedUserId
from src.api.deps.user_deps import get_user_service
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES, ResponseSpec
from src.api.v1.schemas.user_export_schema import UserExportResponse
from src.api.v1.schemas.user_schema import UserResponse, UserUpdateRequest
from src.core.handlers.problem_detail import ProblemDetail
from src.core.pending_consent import clear_pending_consent_cookie
from src.domain.models.user_model import User, UserUpdateIn
from src.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])

USER_NOT_FOUND_RESPONSE: ResponseSpec = {
    404: {"description": "User not found", "model": ProblemDetail}
}
USER_ERROR_RESPONSES: ResponseSpec = {
    **AUTHENTICATED_ERROR_RESPONSES,
    **USER_NOT_FOUND_RESPONSE,
}


@router.get(
    "/me",
    response_model=UserResponse,
    response_description="Current user",
    responses=USER_ERROR_RESPONSES,
)
def get_current_user(
    user_id: AuthenticatedUserId,
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    user = service.get_by_id(user_id)
    return map_domain_to_response(user)


@router.get(
    "/me/export",
    response_model=UserExportResponse,
    response_description="Current user's profile, goals, foods, meals, and weights",
    responses=USER_ERROR_RESPONSES,
)
def export_current_user(
    user_id: AuthenticatedUserId,
    service: Annotated[UserService, Depends(get_user_service)],
) -> Response:
    data = service.get_export_data(user_id)
    export = UserExportResponse.model_validate(data, from_attributes=True)
    return Response(
        content=export.model_dump_json(),
        media_type="application/json",
        headers={
            "Content-Disposition": 'attachment; filename="kcal-tracker-data.json"',
            "Cache-Control": "no-store",
        },
    )


@router.patch(
    "/me",
    response_model=UserResponse,
    response_description="Current user updated",
    responses=USER_ERROR_RESPONSES,
)
def update_current_user(
    data: UserUpdateRequest,
    user_id: AuthenticatedUserId,
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    user = service.update(user_id, map_update_request_to_domain(data))
    return map_domain_to_response(user)


@router.delete(
    "/me",
    status_code=status.HTTP_204_NO_CONTENT,
    response_description="Current user and all owned account data permanently deleted",
    responses=USER_ERROR_RESPONSES,
)
def delete_current_user(
    request: Request,
    response: Response,
    user_id: AuthenticatedUserId,
    service: Annotated[UserService, Depends(get_user_service)],
) -> None:
    service.delete(user_id)
    response.delete_cookie(key="session")
    request.session.clear()
    response.delete_cookie(key="oauth_session")
    clear_pending_consent_cookie(response)


def map_update_request_to_domain(data: UserUpdateRequest) -> UserUpdateIn:
    return UserUpdateIn(**data.model_dump())


def map_domain_to_response(user: User) -> UserResponse:
    return UserResponse.model_validate(user, from_attributes=True)
