from datetime import date, timedelta
from decimal import Decimal

from src.domain.models.day_model import (
    DayMeal,
    DaySummary,
    DaySummaryFilters,
    Nutrition,
)
from src.interfaces.protocols.day_repo_interface import DayRepo


class DayService:
    def __init__(self, day_repo: DayRepo) -> None:
        self._day_repo = day_repo

    def list_meals(self, user_id: int, target_date: date) -> list[DayMeal]:
        return self._day_repo.list_meals(user_id, target_date)

    def get_summary(self, user_id: int, target_date: date) -> DaySummary:
        return self._day_repo.get_summary(user_id, target_date)

    def list_summaries(
        self,
        user_id: int,
        filters: DaySummaryFilters,
    ) -> list[DaySummary]:
        summaries = self._day_repo.list_summaries(user_id, filters)
        summaries_by_date = {summary.date: summary for summary in summaries}
        result: list[DaySummary] = []
        current_date = filters.from_date
        while current_date <= filters.to_date:
            summary = summaries_by_date.get(current_date)
            if summary is None:
                summary = DaySummary(
                    date=current_date,
                    nutrition=Nutrition(
                        kcal=Decimal("0"),
                        protein=Decimal("0"),
                        carbs=Decimal("0"),
                        fat=Decimal("0"),
                    ),
                )
            result.append(summary)
            current_date += timedelta(days=1)
        return result
