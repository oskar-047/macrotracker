import useSWR from "swr";

import { getFood } from "../api/foods.api";
import { foodsKeys } from "../api/foods.keys";

export function useFood(foodId: number | null) {
  const { data, error, isLoading } = useSWR(foodId === null ? null : foodsKeys.detail(foodId), () =>
    getFood(foodId!),
  );

  return { food: data, error, isError: Boolean(error), isLoading };
}
