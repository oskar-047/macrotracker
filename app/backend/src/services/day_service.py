from datetime import date

from src.domain.models.day_model import DayMeal, DaySummary
from src.interfaces.protocols.day_repo_interface import DayRepo


class DayService:
    def __init__(self, day_repo: DayRepo) -> None:
        self._day_repo = day_repo

    def list_meals(self, user_id: int, target_date: date) -> list[DayMeal]:
        return self._day_repo.list_meals(user_id, target_date)

    def get_summary(self, user_id: int, target_date: date) -> DaySummary:
        return self._day_repo.get_summary(user_id, target_date)
