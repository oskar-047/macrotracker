from fastapi import Depends
from sqlalchemy.orm import Session
from src.db.deps import get_db
from src.repositories.postgres.day_repo import PostgresDayRepo
from src.services.day_service import DayService


def get_day_service(db: Session = Depends(get_db)) -> DayService:
    return DayService(day_repo=PostgresDayRepo(db))
