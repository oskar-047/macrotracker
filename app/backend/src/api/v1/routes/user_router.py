from typing import Annotated

from fastapi import APIRouter, Depends
from src.api.deps.session_deps import get_user_id_by_token
from src.api.deps.user_deps import get_user_service
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES, ResponseSpec
from src.api.v1.schemas.user_schema import UserResponse, UserUpdateRequest
from src.core.handlers.problem_detail import ProblemDetail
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
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    user = service.get_by_id(user_id)
    return map_domain_to_response(user)


@router.patch(
    "/me",
    response_model=UserResponse,
    response_description="Current user updated",
    responses=USER_ERROR_RESPONSES,
)
def update_current_user(
    data: UserUpdateRequest,
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[UserService, Depends(get_user_service)],
) -> UserResponse:
    user = service.update(user_id, map_update_request_to_domain(data))
    return map_domain_to_response(user)


def map_update_request_to_domain(data: UserUpdateRequest) -> UserUpdateIn:
    return UserUpdateIn(**data.model_dump())


def map_domain_to_response(user: User) -> UserResponse:
    return UserResponse.model_validate(user, from_attributes=True)
