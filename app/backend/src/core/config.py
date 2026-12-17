from datetime import timedelta

from pydantic_settings import BaseSettings


class DatabaseSettings(BaseSettings):
    postgres_user: str
    postgres_password: str
    postgres_db: str
    postgres_host: str


class SessionSettings(DatabaseSettings):
    session_duration: timedelta = timedelta(hours=12)


class Settings(SessionSettings):
    app_env: str
    app_version: str
    service_name: str = "backend-api"

    enable_request_logging: bool = True

    google_client_id: str
    google_client_secret: str
    oauth_session_secret: str

    oauth_dev: bool = False
