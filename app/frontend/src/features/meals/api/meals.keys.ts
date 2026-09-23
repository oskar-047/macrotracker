import { buildApiUrl } from "@/shared/api/buildApiUrl";

import type { MealListApiFilters } from "./meals.types";

const MEALS_BASE_URL = "/api/v1/meals";

export const mealsKeys = {
  all: MEALS_BASE_URL,
  list: (filters: MealListApiFilters = {}) => buildApiUrl(MEALS_BASE_URL, filters),
  detail: (mealId: number) => `${MEALS_BASE_URL}/${mealId}`,
};
