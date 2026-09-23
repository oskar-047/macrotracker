import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { createFood } from "../api/foods.api";
import { foodsKeys } from "../api/foods.keys";
import type { FoodCreateApiRequest } from "../api/foods.types";

export function useCreateFood() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(foodsKeys.all, makeMutation(createFood));

  async function create(data: FoodCreateApiRequest) {
    const food = await mutation.trigger(data);
    await mutate((key) => typeof key === "string" && key.startsWith(foodsKeys.all));
    return food;
  }

  return { createFood: create, error: mutation.error, isCreating: mutation.isMutating };
}
