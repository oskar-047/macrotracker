import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { daysKeys } from "@/features/days/api/days.keys";
import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { deleteMeal } from "../api/meals.api";
import { mealsKeys } from "../api/meals.keys";

export function useDeleteMeal() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(mealsKeys.all, makeMutation(deleteMeal));

  async function remove(mealId: number) {
    await mutation.trigger(mealId);
    await Promise.all([
      mutate((key) => typeof key === "string" && key.startsWith(mealsKeys.all)),
      mutate((key) => typeof key === "string" && key.startsWith(daysKeys.all)),
    ]);
  }

  return { deleteMeal: remove, error: mutation.error, isDeleting: mutation.isMutating };
}
