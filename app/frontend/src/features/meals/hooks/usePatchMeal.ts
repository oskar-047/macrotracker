import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { daysKeys } from "@/features/days/api/days.keys";
import type { DayMealsApiResponse } from "@/features/days/api/days.types";
import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { patchMeal } from "../api/meals.api";
import { mealsKeys } from "../api/meals.keys";
import type { MealApiResponse, MealUpdateMutation } from "../api/meals.types";

export function usePatchMeal(date?: string) {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(mealsKeys.all, makeMutation(patchMeal));

  async function patch(data: MealUpdateMutation) {
    const request = mutation.trigger(data);
    const consumed = data.data.consumed;

    if (date && consumed !== undefined) {
      await mutate<DayMealsApiResponse | undefined, MealApiResponse>(
        daysKeys.meals(date),
        request,
        {
          optimisticData: (current) =>
            current
              ? {
                  ...current,
                  items: current.items.map((meal) =>
                    meal.id === data.mealId ? { ...meal, consumed } : meal,
                  ),
                }
              : current,
          populateCache: (updatedMeal, current) =>
            current
              ? {
                  ...current,
                  items: current.items.map((meal) =>
                    meal.id === updatedMeal.id ? { ...meal, consumed: updatedMeal.consumed } : meal,
                  ),
                }
              : current,
          rollbackOnError: true,
          revalidate: false,
        },
      );
    }

    const meal = await request;
    await Promise.all([
      mutate((key) => typeof key === "string" && key.startsWith(mealsKeys.all)),
      mutate((key) => typeof key === "string" && key.startsWith(daysKeys.all)),
    ]);
    return meal;
  }

  return { patchMeal: patch, error: mutation.error, isPatching: mutation.isMutating };
}
