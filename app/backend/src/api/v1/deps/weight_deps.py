from fastapi import Depends
from sqlalchemy.orm import Session
from src.db.deps import get_db
from src.repositories.postgres.weight_repo import PostgresWeightRepo
from src.services.weight_service import WeightService


def get_weight_service(db: Session = Depends(get_db)) -> WeightService:
    weight_repo = PostgresWeightRepo(db=db)
    return WeightService(weight_repo=weight_repo)
