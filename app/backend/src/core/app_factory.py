from fastapi import FastAPI
from src.api.api_router import router as api_router
from src.api.auth_router import router as oauth_router
from src.api.consent_router import router as consent_router
from src.db.session import get_session_local
from src.observability import setup_observability

from .config import Settings
from .handlers import setup_exception_handlers
from .health import router as healthz_router
from .lifespan import lifespan
from .middleware import setup_middlewares
from .oauth import create_oauth


def create_app(settings: Settings | None = None) -> FastAPI:
    app_settings = (
        settings
        if settings is not None
        else Settings()  # pyright: ignore[reportCallIssue]
    )
    app = FastAPI(lifespan=lifespan)
    app.state.settings = app_settings
    app.state.oauth = create_oauth(app_settings)
    app.state.session_local = get_session_local(app_settings)

    app.include_router(api_router)
    app.include_router(oauth_router)
    app.include_router(consent_router)
    app.include_router(healthz_router)
    setup_observability(app, app_settings)
    setup_middlewares(app, app_settings)
    setup_exception_handlers(app)

    return app
