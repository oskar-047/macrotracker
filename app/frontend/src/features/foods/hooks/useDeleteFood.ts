import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { daysKeys } from "@/features/days/api/days.keys";
import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { deleteFood } from "../api/foods.api";
import { foodsKeys } from "../api/foods.keys";

export function useDeleteFood() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(foodsKeys.all, makeMutation(deleteFood));

  async function remove(foodId: number) {
    await mutation.trigger(foodId);
    await Promise.all([
      mutate((key) => typeof key === "string" && key.startsWith(foodsKeys.all)),
      mutate((key) => typeof key === "string" && key.startsWith(daysKeys.all)),
    ]);
  }

  return { deleteFood: remove, error: mutation.error, isDeleting: mutation.isMutating };
}
