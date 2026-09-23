import useSWR from "swr";

import { getWeight } from "../api/weights.api";
import { weightsKeys } from "../api/weights.keys";

export function useWeight(weightId: number | null) {
  const { data, error, isLoading } = useSWR(
    weightId === null ? null : weightsKeys.detail(weightId),
    () => getWeight(weightId!),
  );

  return { weight: data, error, isError: Boolean(error), isLoading };
}
