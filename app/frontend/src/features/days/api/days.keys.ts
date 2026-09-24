import { buildApiUrl } from "@/shared/api/buildApiUrl";

import type { DaySummaryListApiFilters } from "./days.types";

const DAYS_BASE_URL = "/api/v1/days";

export const daysKeys = {
  all: DAYS_BASE_URL,
  meals: (date: string) => `${DAYS_BASE_URL}/${date}/meals`,
  summary: (date: string) => `${DAYS_BASE_URL}/${date}/summary`,
  summaries: (filters: DaySummaryListApiFilters) =>
    buildApiUrl(`${DAYS_BASE_URL}/summaries`, filters),
};
