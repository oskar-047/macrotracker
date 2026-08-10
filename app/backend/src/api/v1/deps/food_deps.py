from fastapi import Depends
from sqlalchemy.orm import Session
from src.db.deps import get_db
from src.repositories.postgres.food_repo import PostgresFoodRepo
from src.services.food_service import FoodService


def get_food_service(db: Session = Depends(get_db)) -> FoodService:
    food_repo = PostgresFoodRepo(db=db)
    return FoodService(food_repo=food_repo)
