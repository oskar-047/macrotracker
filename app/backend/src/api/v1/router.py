from fastapi import APIRouter
from src.api.v1.routes.day_router import router as day_router
from src.api.v1.routes.food_router import router as food_router
from src.api.v1.routes.meal_router import router as meal_router
from src.api.v1.routes.oauth_account_router import router as oauth_account_router
from src.api.v1.routes.session_router import router as session_router
from src.api.v1.routes.user_router import router as user_router
from src.api.v1.routes.weight_router import router as weight_router

router = APIRouter(prefix="/v1")
router.include_router(day_router)
router.include_router(food_router)
router.include_router(weight_router)
router.include_router(meal_router)
router.include_router(user_router)
router.include_router(session_router)
router.include_router(oauth_account_router)
