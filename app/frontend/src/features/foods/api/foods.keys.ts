import { buildApiUrl } from "@/shared/api/buildApiUrl";

import type { FoodListApiFilters } from "./foods.types";

const FOODS_BASE_URL = "/api/v1/foods";

export const foodsKeys = {
  all: FOODS_BASE_URL,
  importDefaults: `${FOODS_BASE_URL}/import-defaults`,
  list: (filters: FoodListApiFilters = {}) => buildApiUrl(FOODS_BASE_URL, filters),
  detail: (foodId: number) => `${FOODS_BASE_URL}/${foodId}`,
};
