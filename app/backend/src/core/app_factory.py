from fastapi import FastAPI
from src.api.api_router import router as api_router
from src.api.oauth_router import router as oauth_router
from src.observability import setup_observability

from .handlers import setup_exception_handlers
from .health import router as healthz_router
from .lifespan import lifespan
from .middleware import setup_middlewares


def create_app() -> FastAPI:
    app = FastAPI(lifespan=lifespan)

    app.include_router(api_router)
    app.include_router(oauth_router)
    app.include_router(healthz_router)
    setup_observability(app)
    setup_middlewares(app)
    setup_exception_handlers(app)

    return app
