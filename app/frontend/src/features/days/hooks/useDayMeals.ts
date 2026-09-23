import useSWR from "swr";

import { getDayMeals } from "../api/days.api";
import { daysKeys } from "../api/days.keys";

export function useDayMeals(date: string) {
  const { data, error, isLoading } = useSWR(daysKeys.meals(date), () => getDayMeals(date));

  return {
    meals: data?.items ?? [],
    error,
    isError: Boolean(error),
    isLoading,
  };
}
