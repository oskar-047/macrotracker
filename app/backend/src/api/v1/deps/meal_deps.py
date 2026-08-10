from fastapi import Depends
from sqlalchemy.orm import Session
from src.db.deps import get_db
from src.repositories.postgres.food_repo import PostgresFoodRepo
from src.repositories.postgres.meal_repo import PostgresMealRepo
from src.services.meal_service import MealService


def get_meal_service(db: Session = Depends(get_db)) -> MealService:
    meal_repo = PostgresMealRepo(db=db)
    food_repo = PostgresFoodRepo(db=db)
    return MealService(meal_repo=meal_repo, food_repo=food_repo)
