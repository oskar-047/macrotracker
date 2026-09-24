from datetime import date
from typing import Protocol

from src.domain.models.day_model import DayMeal, DaySummary, DaySummaryFilters


class DayRepo(Protocol):
    def list_meals(self, user_id: int, target_date: date) -> list[DayMeal]: ...

    def get_summary(self, user_id: int, target_date: date) -> DaySummary: ...

    def list_summaries(
        self,
        user_id: int,
        filters: DaySummaryFilters,
    ) -> list[DaySummary]: ...
