from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Request, Response, status
from src.api.deps.food_deps import get_food_service
from src.api.deps.session_deps import AuthenticatedUserId
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES, ResponseSpec
from src.api.v1.schemas.food_schema import (
    FoodCreateRequest,
    FoodImportRequest,
    FoodImportResponse,
    FoodListFilters,
    FoodListResponse,
    FoodResponse,
    FoodUpdateRequest,
)
from src.core.handlers.problem_detail import ProblemDetail
from src.domain.models.food_model import (
    Food,
    FoodCreateIn,
    FoodFilters,
    FoodListOut,
    FoodSortField,
    FoodUpdateIn,
    SortDirection,
)
from src.services.food_service import FoodService

router = APIRouter(prefix="/foods", tags=["foods"])

FoodId = Annotated[int, Path(ge=1)]

FOOD_NOT_FOUND_RESPONSE: ResponseSpec = {
    404: {"description": "Food not found", "model": ProblemDetail}
}
FOOD_ERROR_RESPONSES: ResponseSpec = {
    **AUTHENTICATED_ERROR_RESPONSES,
    **FOOD_NOT_FOUND_RESPONSE,
}


@router.post(
    "",
    response_model=FoodResponse,
    status_code=status.HTTP_201_CREATED,
    response_description="Food created",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def create_food(
    data: FoodCreateRequest,
    request: Request,
    response: Response,
    user_id: AuthenticatedUserId,
    service: Annotated[FoodService, Depends(get_food_service)],
) -> FoodResponse:
    food = service.create(user_id, map_create_request_to_domain(data))
    response.headers["Location"] = str(request.url_for("get_food", food_id=food.id))
    return map_domain_to_response(food)


@router.post(
    "/import-defaults",
    response_model=FoodImportResponse,
    status_code=status.HTTP_201_CREATED,
    description=(
        "Import the default catalog once per account. The selected language sets "
        "the initial food names. Imported foods can be renamed or deleted like "
        "manually created foods."
    ),
    response_description="Number of foods imported",
    responses={
        **AUTHENTICATED_ERROR_RESPONSES,
        404: {"description": "User not found", "model": ProblemDetail},
        409: {"description": "Default foods already imported", "model": ProblemDetail},
    },
)
def import_default_foods(
    data: FoodImportRequest,
    user_id: AuthenticatedUserId,
    service: Annotated[FoodService, Depends(get_food_service)],
) -> FoodImportResponse:
    imported = service.import_defaults(user_id, data.language)
    return FoodImportResponse(imported=imported)


@router.get(
    "",
    response_model=FoodListResponse,
    response_description="Foods retrieved",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def list_foods(
    filters: Annotated[FoodListFilters, Query()],
    user_id: AuthenticatedUserId,
    service: Annotated[FoodService, Depends(get_food_service)],
) -> FoodListResponse:
    result = service.list_foods(user_id, map_list_query_to_domain(filters))
    return map_domain_list_to_response(result)


@router.get(
    "/{food_id}",
    response_model=FoodResponse,
    response_description="Food retrieved",
    responses=FOOD_ERROR_RESPONSES,
)
def get_food(
    food_id: FoodId,
    user_id: AuthenticatedUserId,
    service: Annotated[FoodService, Depends(get_food_service)],
) -> FoodResponse:
    food = service.get_by_id(user_id, food_id)
    return map_domain_to_response(food)


@router.patch(
    "/{food_id}",
    response_model=FoodResponse,
    summary="Rename a food",
    description=(
        "Only `name` can be updated. Nutritional values are read-only to preserve "
        "nutrition totals for previously recorded meals."
    ),
    response_description="Food renamed",
    responses=FOOD_ERROR_RESPONSES,
)
def update_food(
    food_id: FoodId,
    data: FoodUpdateRequest,
    user_id: AuthenticatedUserId,
    service: Annotated[FoodService, Depends(get_food_service)],
) -> FoodResponse:
    food = service.update(user_id, food_id, map_update_request_to_domain(data))
    return map_domain_to_response(food)


@router.delete(
    "/{food_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_description="Food deleted",
    responses=FOOD_ERROR_RESPONSES,
)
def delete_food(
    food_id: FoodId,
    user_id: AuthenticatedUserId,
    service: Annotated[FoodService, Depends(get_food_service)],
) -> None:
    service.soft_delete(user_id, food_id)


def map_create_request_to_domain(data: FoodCreateRequest) -> FoodCreateIn:
    return FoodCreateIn(**data.model_dump())


def map_update_request_to_domain(data: FoodUpdateRequest) -> FoodUpdateIn:
    return FoodUpdateIn(**data.model_dump())


def map_list_query_to_domain(filters: FoodListFilters) -> FoodFilters:
    return FoodFilters(
        page=filters.page,
        per_page=filters.per_page,
        sort_by=FoodSortField(filters.sort_by.value),
        direction=SortDirection(filters.direction.value),
        include_deleted=filters.include_deleted,
        name=filters.name,
        min_word_similarity=filters.min_word_similarity,
    )


def map_domain_to_response(food: Food) -> FoodResponse:
    return FoodResponse.model_validate(food, from_attributes=True)


def map_domain_list_to_response(result: FoodListOut) -> FoodListResponse:
    return FoodListResponse(
        items=[map_domain_to_response(item) for item in result.items],
        page=result.page,
        per_page=result.per_page,
        total=result.total,
    )
