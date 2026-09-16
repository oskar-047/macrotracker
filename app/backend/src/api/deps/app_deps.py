from authlib.integrations.starlette_client import OAuth
from fastapi import Request
from src.core.config import Settings


def get_settings(request: Request) -> Settings:
    return request.app.state.settings


def get_oauth(request: Request) -> OAuth:
    return request.app.state.oauth
