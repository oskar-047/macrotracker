from fastapi import FastAPI

from .core import create_app

app: FastAPI = create_app()
