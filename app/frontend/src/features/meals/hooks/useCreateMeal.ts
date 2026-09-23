import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { daysKeys } from "@/features/days/api/days.keys";
import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { createMeal } from "../api/meals.api";
import { mealsKeys } from "../api/meals.keys";
import type { MealCreateApiRequest } from "../api/meals.types";

export function useCreateMeal() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(mealsKeys.all, makeMutation(createMeal));

  async function create(data: MealCreateApiRequest) {
    const meal = await mutation.trigger(data);
    await Promise.all([
      mutate((key) => typeof key === "string" && key.startsWith(mealsKeys.all)),
      mutate((key) => typeof key === "string" && key.startsWith(daysKeys.all)),
    ]);
    return meal;
  }

  return { createMeal: create, error: mutation.error, isCreating: mutation.isMutating };
}
