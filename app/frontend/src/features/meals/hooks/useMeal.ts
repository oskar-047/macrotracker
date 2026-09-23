import useSWR from "swr";

import { getMeal } from "../api/meals.api";
import { mealsKeys } from "../api/meals.keys";

export function useMeal(mealId: number | null) {
  const { data, error, isLoading } = useSWR(mealId === null ? null : mealsKeys.detail(mealId), () =>
    getMeal(mealId!),
  );

  return { meal: data, error, isError: Boolean(error), isLoading };
}
