from sqlalchemy import URL
from src.core.config import settings


def get_database_url():
    DATABASE_URL = URL.create(
        drivername="postgresql+psycopg",
        username=settings.postgres_user,
        password=settings.postgres_password,
        host="db",
        port=5432,
        database=settings.postgres_db,
    )

    return DATABASE_URL
