import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { upsertWeight } from "../api/weights.api";
import { weightsKeys } from "../api/weights.keys";
import type { WeightUpsertApiRequest } from "../api/weights.types";

export function useUpsertWeight() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(weightsKeys.all, makeMutation(upsertWeight));

  async function upsert(data: WeightUpsertApiRequest) {
    const weight = await mutation.trigger(data);
    await mutate((key) => typeof key === "string" && key.startsWith(weightsKeys.all));
    return weight;
  }

  return { upsertWeight: upsert, error: mutation.error, isUpserting: mutation.isMutating };
}
