import useSWR from "swr";

import { getFoods } from "../api/foods.api";
import { foodsKeys } from "../api/foods.keys";
import type { FoodListApiFilters } from "../api/foods.types";

export function useFoods(filters: FoodListApiFilters = {}) {
  const { data, error, isLoading } = useSWR(foodsKeys.list(filters), () => getFoods(filters));

  return {
    foods: data?.items ?? [],
    pagination: data ? { page: data.page, perPage: data.per_page, total: data.total } : null,
    error,
    isError: Boolean(error),
    isLoading,
  };
}
