from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Request, Response, status
from src.api.deps.meal_deps import get_meal_service
from src.api.deps.session_deps import AuthenticatedUserId
from src.api.v1.responses import AUTHENTICATED_ERROR_RESPONSES, ResponseSpec
from src.api.v1.schemas.meal_schema import (
    MealCreateRequest,
    MealListFilters,
    MealListResponse,
    MealResponse,
    MealUpdateRequest,
)
from src.core.handlers.problem_detail import ProblemDetail
from src.domain.models.meal_model import (
    Meal,
    MealCreateIn,
    MealFilters,
    MealListOut,
    MealType,
    MealUpdateIn,
)
from src.services.meal_service import MealService

router = APIRouter(prefix="/meals", tags=["meals"])

MealId = Annotated[int, Path(ge=1)]

MEAL_NOT_FOUND_RESPONSE: ResponseSpec = {
    404: {"description": "Meal or related food not found", "model": ProblemDetail}
}
MEAL_ERROR_RESPONSES: ResponseSpec = {
    **AUTHENTICATED_ERROR_RESPONSES,
    **MEAL_NOT_FOUND_RESPONSE,
}


@router.post(
    "",
    response_model=MealResponse,
    status_code=status.HTTP_201_CREATED,
    response_description="Meal created",
    responses=MEAL_ERROR_RESPONSES,
)
def create_meal(
    data: MealCreateRequest,
    request: Request,
    response: Response,
    user_id: AuthenticatedUserId,
    service: Annotated[MealService, Depends(get_meal_service)],
) -> MealResponse:
    meal = service.create(user_id, map_create_request_to_domain(data))
    response.headers["Location"] = str(request.url_for("get_meal", meal_id=meal.id))
    return map_domain_to_response(meal)


@router.get(
    "",
    response_model=MealListResponse,
    response_description="Meals retrieved",
    responses=AUTHENTICATED_ERROR_RESPONSES,
)
def list_meals(
    filters: Annotated[MealListFilters, Query()],
    user_id: AuthenticatedUserId,
    service: Annotated[MealService, Depends(get_meal_service)],
) -> MealListResponse:
    result = service.list_meals(user_id, map_list_query_to_domain(filters))
    return map_domain_list_to_response(result)


@router.get(
    "/{meal_id}",
    response_model=MealResponse,
    response_description="Meal retrieved",
    responses=MEAL_ERROR_RESPONSES,
)
def get_meal(
    meal_id: MealId,
    user_id: AuthenticatedUserId,
    service: Annotated[MealService, Depends(get_meal_service)],
) -> MealResponse:
    meal = service.get_by_id(user_id, meal_id)
    return map_domain_to_response(meal)


@router.patch(
    "/{meal_id}",
    response_model=MealResponse,
    description=(
        "Set `consumed` to `true` to mark the meal as eaten or `false` to clear "
        "the mark. Changing this flag only affects the visual reminder, not "
        "nutrition totals."
    ),
    response_description="Meal updated",
    responses=MEAL_ERROR_RESPONSES,
)
def update_meal(
    meal_id: MealId,
    data: MealUpdateRequest,
    user_id: AuthenticatedUserId,
    service: Annotated[MealService, Depends(get_meal_service)],
) -> MealResponse:
    meal = service.update(user_id, meal_id, map_update_request_to_domain(data))
    return map_domain_to_response(meal)


@router.delete(
    "/{meal_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_description="Meal deleted",
    responses=MEAL_ERROR_RESPONSES,
)
def delete_meal(
    meal_id: MealId,
    user_id: AuthenticatedUserId,
    service: Annotated[MealService, Depends(get_meal_service)],
) -> None:
    service.delete(user_id, meal_id)


def map_create_request_to_domain(data: MealCreateRequest) -> MealCreateIn:
    return MealCreateIn(
        food_id=data.food_id,
        quantity=data.quantity,
        meal_date=data.meal_date,
        meal_type=MealType(data.meal_type.value),
    )


def map_update_request_to_domain(data: MealUpdateRequest) -> MealUpdateIn:
    return MealUpdateIn(
        quantity=data.quantity,
        meal_date=data.meal_date,
        meal_type=(
            MealType(data.meal_type.value) if data.meal_type is not None else None
        ),
        consumed=data.consumed,
    )


def map_list_query_to_domain(filters: MealListFilters) -> MealFilters:
    return MealFilters(**filters.model_dump())


def map_domain_to_response(meal: Meal) -> MealResponse:
    return MealResponse.model_validate(meal, from_attributes=True)


def map_domain_list_to_response(result: MealListOut) -> MealListResponse:
    return MealListResponse(
        items=[map_domain_to_response(item) for item in result.items],
        page=result.page,
        per_page=result.per_page,
        total=result.total,
    )
