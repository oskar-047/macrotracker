import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { daysKeys } from "@/features/days/api/days.keys";
import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { patchMeal } from "../api/meals.api";
import { mealsKeys } from "../api/meals.keys";
import type { MealUpdateMutation } from "../api/meals.types";

export function usePatchMeal() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(mealsKeys.all, makeMutation(patchMeal));

  async function patch(data: MealUpdateMutation) {
    const meal = await mutation.trigger(data);
    await Promise.all([
      mutate((key) => typeof key === "string" && key.startsWith(mealsKeys.all)),
      mutate((key) => typeof key === "string" && key.startsWith(daysKeys.all)),
    ]);
    return meal;
  }

  return { patchMeal: patch, error: mutation.error, isPatching: mutation.isMutating };
}
