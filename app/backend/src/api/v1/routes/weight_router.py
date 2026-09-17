from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, status
from src.api.deps.session_deps import get_user_id_by_token
from src.api.deps.weight_deps import get_weight_service
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES, ResponseSpec
from src.api.v1.schemas.weight_schema import (
    WeightCreateRequest,
    WeightListFilters,
    WeightListResponse,
    WeightResponse,
)
from src.core.handlers.problem_detail import ProblemDetail
from src.domain.models.weight_model import (
    Weight,
    WeightCreateIn,
    WeightFilters,
    WeightListOut,
)
from src.services.weight_service import WeightService

router = APIRouter(prefix="/weights", tags=["weights"])

WeightId = Annotated[int, Path(ge=1)]

WEIGHT_NOT_FOUND_RESPONSE: ResponseSpec = {
    404: {"description": "Weight not found", "model": ProblemDetail}
}
WEIGHT_ERROR_RESPONSES: ResponseSpec = {
    **AUTHENTICATED_ERROR_RESPONSES,
    **WEIGHT_NOT_FOUND_RESPONSE,
}


@router.post(
    "",
    response_model=WeightResponse,
    status_code=status.HTTP_200_OK,
    summary="Create or update a weight",
    description=(
        "Upserts a weight by user and date. Returns 200 whether the weight is "
        "created or updated."
    ),
    response_description="Weight created or updated",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def upsert_weight(
    data: WeightCreateRequest,
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[WeightService, Depends(get_weight_service)],
) -> WeightResponse:
    weight = service.upsert(user_id, map_create_request_to_domain(data))
    return map_domain_to_response(weight)


@router.get(
    "",
    response_model=WeightListResponse,
    response_description="Weights retrieved",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def list_weights(
    filters: Annotated[WeightListFilters, Query()],
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[WeightService, Depends(get_weight_service)],
) -> WeightListResponse:
    result = service.list_weights(user_id, map_list_query_to_domain(filters))
    return map_domain_list_to_response(result)


@router.get(
    "/{weight_id}",
    response_model=WeightResponse,
    response_description="Weight retrieved",
    responses=WEIGHT_ERROR_RESPONSES,
)
def get_weight(
    weight_id: WeightId,
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[WeightService, Depends(get_weight_service)],
) -> WeightResponse:
    weight = service.get_by_id(user_id, weight_id)
    return map_domain_to_response(weight)


@router.delete(
    "/{weight_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_description="Weight deleted",
    responses=WEIGHT_ERROR_RESPONSES,
)
def delete_weight(
    weight_id: WeightId,
    user_id: Annotated[int, Depends(get_user_id_by_token)],
    service: Annotated[WeightService, Depends(get_weight_service)],
) -> None:
    service.delete(user_id, weight_id)


def map_create_request_to_domain(data: WeightCreateRequest) -> WeightCreateIn:
    return WeightCreateIn(**data.model_dump())


def map_list_query_to_domain(filters: WeightListFilters) -> WeightFilters:
    return WeightFilters(**filters.model_dump())


def map_domain_to_response(weight: Weight) -> WeightResponse:
    return WeightResponse.model_validate(weight, from_attributes=True)


def map_domain_list_to_response(result: WeightListOut) -> WeightListResponse:
    return WeightListResponse(
        items=[map_domain_to_response(item) for item in result.items],
        page=result.page,
        per_page=result.per_page,
        total=result.total,
    )
