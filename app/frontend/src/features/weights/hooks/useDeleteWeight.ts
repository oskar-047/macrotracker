import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { deleteWeight } from "../api/weights.api";
import { weightsKeys } from "../api/weights.keys";

export function useDeleteWeight() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(weightsKeys.all, makeMutation(deleteWeight));

  async function remove(weightId: number) {
    await mutation.trigger(weightId);
    await mutate((key) => typeof key === "string" && key.startsWith(weightsKeys.all));
  }

  return { deleteWeight: remove, error: mutation.error, isDeleting: mutation.isMutating };
}
