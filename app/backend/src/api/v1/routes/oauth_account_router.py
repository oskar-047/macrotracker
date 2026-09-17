from typing import Annotated

from fastapi import APIRouter, Depends, Path, status
from src.api.deps.oauth_account_deps import get_oauth_account_service
from src.api.deps.session_deps import get_user_id_by_token
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES, ResponseSpec
from src.api.v1.schemas.oauth_account_schema import (
    OAuthAccountListResponse,
    OAuthAccountResponse,
)
from src.core.handlers.problem_detail import ProblemDetail
from src.domain.models.oauth_account_model import OAuthAccount
from src.services.oauth_account_service import OAuthAccountService

router = APIRouter(prefix="/oauth-accounts", tags=["oauth-accounts"])

OAuthAccountId = Annotated[int, Path(ge=1)]

OAUTH_ACCOUNT_NOT_FOUND_RESPONSE: ResponseSpec = {
    404: {"description": "OAuth account or user not found", "model": ProblemDetail}
}
OAUTH_ACCOUNT_CONFLICT_RESPONSE: ResponseSpec = {
    409: {"description": "Last OAuth account cannot be deleted", "model": ProblemDetail}
}
OAUTH_ACCOUNT_ERROR_RESPONSES: ResponseSpec = {
    **AUTHENTICATED_ERROR_RESPONSES,
    **OAUTH_ACCOUNT_NOT_FOUND_RESPONSE,
    **OAUTH_ACCOUNT_CONFLICT_RESPONSE,
}


@router.get(
    "",
    response_model=OAuthAccountListResponse,
    response_description="OAuth accounts retrieved",
    responses={**AUTHENTICATED_ERROR_RESPONSES, **OAUTH_ACCOUNT_NOT_FOUND_RESPONSE},
)
def list_oauth_accounts(
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[OAuthAccountService, Depends(get_oauth_account_service)],
) -> OAuthAccountListResponse:
    accounts = service.list_by_user_id(user_id)
    return map_domain_list_to_response(accounts)


@router.delete(
    "/{oauth_account_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_description="OAuth account deleted",
    responses=OAUTH_ACCOUNT_ERROR_RESPONSES,
)
def delete_oauth_account(
    oauth_account_id: OAuthAccountId,
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[OAuthAccountService, Depends(get_oauth_account_service)],
) -> None:
    service.delete(user_id, oauth_account_id)


def map_domain_to_response(account: OAuthAccount) -> OAuthAccountResponse:
    return OAuthAccountResponse.model_validate(account, from_attributes=True)


def map_domain_list_to_response(
    accounts: list[OAuthAccount],
) -> OAuthAccountListResponse:
    return OAuthAccountListResponse(
        items=[map_domain_to_response(account) for account in accounts]
    )
