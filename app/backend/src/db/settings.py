from sqlalchemy import URL
from src.core.config import Settings


def get_database_url(settings: Settings | None = None) -> URL:
    app_settings = (
        settings
        if settings is not None
        else Settings()  # pyright: ignore[reportCallIssue]
    )
    DATABASE_URL = URL.create(
        drivername="postgresql+psycopg",
        username=app_settings.postgres_user,
        password=app_settings.postgres_password,
        host=app_settings.postgres_host,
        port=5432,
        database=app_settings.postgres_db,
    )

    return DATABASE_URL
