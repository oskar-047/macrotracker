import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { daysKeys } from "@/features/days/api/days.keys";
import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { patchFood } from "../api/foods.api";
import { foodsKeys } from "../api/foods.keys";
import type { FoodUpdateMutation } from "../api/foods.types";

export function usePatchFood() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(foodsKeys.all, makeMutation(patchFood));

  async function patch(data: FoodUpdateMutation) {
    const food = await mutation.trigger(data);
    await Promise.all([
      mutate((key) => typeof key === "string" && key.startsWith(foodsKeys.all)),
      mutate((key) => typeof key === "string" && key.startsWith(daysKeys.all)),
    ]);
    return food;
  }

  return { patchFood: patch, error: mutation.error, isPatching: mutation.isMutating };
}
