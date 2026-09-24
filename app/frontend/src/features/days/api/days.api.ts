import { http } from "@/shared/api/http";

import { daysKeys } from "./days.keys";
import type {
  DayMealsApiResponse,
  DaySummaryApiResponse,
  DaySummaryListApiFilters,
  DaySummaryListApiResponse,
} from "./days.types";

export function getDayMeals(date: string): Promise<DayMealsApiResponse> {
  return http<DayMealsApiResponse>(daysKeys.meals(date));
}

export function getDaySummary(date: string): Promise<DaySummaryApiResponse> {
  return http<DaySummaryApiResponse>(daysKeys.summary(date));
}

export function getDaySummaries(
  filters: DaySummaryListApiFilters,
): Promise<DaySummaryListApiResponse> {
  return http<DaySummaryListApiResponse>(daysKeys.summaries(filters));
}
