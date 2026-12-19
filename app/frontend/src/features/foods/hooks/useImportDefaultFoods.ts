import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { authKeys } from "@/features/auth/api/auth.keys";
import { HttpError } from "@/shared/api/HttpError";
import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { importDefaultFoods } from "../api/foods.api";
import { foodsKeys } from "../api/foods.keys";
import type { FoodImportApiRequest } from "../api/foods.types";

export function useImportDefaultFoods() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(foodsKeys.importDefaults, makeMutation(importDefaultFoods));

  async function importFoods(data: FoodImportApiRequest) {
    try {
      await mutation.trigger(data);
    } catch (error) {
      // A different tab may have completed the one-time import.
      if (!(error instanceof HttpError && error.status === 409)) return;
    }

    await Promise.all([
      mutate(authKeys.currentUser),
      mutate(
        (key) =>
          key === foodsKeys.all || (typeof key === "string" && key.startsWith(`${foodsKeys.all}?`)),
        undefined,
      ),
    ]);
  }

  return {
    importDefaultFoods: importFoods,
    importedCount: mutation.data?.imported,
    isImporting: mutation.isMutating,
    error: mutation.error,
  };
}
