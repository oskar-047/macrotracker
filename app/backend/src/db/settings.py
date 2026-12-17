from sqlalchemy import URL
from src.core.config import DatabaseSettings


def get_database_url(settings: DatabaseSettings | None = None) -> URL:
    if settings is None:
        settings = DatabaseSettings()  # pyright: ignore[reportCallIssue]
    DATABASE_URL = URL.create(
        drivername="postgresql+psycopg",
        username=settings.postgres_user,
        password=settings.postgres_password,
        host=settings.postgres_host,
        port=5432,
        database=settings.postgres_db,
    )

    return DATABASE_URL
