import useSWR from "swr";

import { getMeals } from "../api/meals.api";
import { mealsKeys } from "../api/meals.keys";
import type { MealListApiFilters } from "../api/meals.types";

export function useMeals(filters: MealListApiFilters = {}) {
  const { data, error, isLoading } = useSWR(mealsKeys.list(filters), () => getMeals(filters));

  return {
    meals: data?.items ?? [],
    pagination: data ? { page: data.page, perPage: data.per_page, total: data.total } : null,
    error,
    isError: Boolean(error),
    isLoading,
  };
}
