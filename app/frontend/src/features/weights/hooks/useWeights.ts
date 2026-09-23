import useSWR from "swr";

import { getWeights } from "../api/weights.api";
import { weightsKeys } from "../api/weights.keys";
import type { WeightListApiFilters } from "../api/weights.types";

export function useWeights(filters: WeightListApiFilters = {}) {
  const { data, error, isLoading } = useSWR(weightsKeys.list(filters), () => getWeights(filters));

  return {
    weights: data?.items ?? [],
    pagination: data ? { page: data.page, perPage: data.per_page, total: data.total } : null,
    error,
    isError: Boolean(error),
    isLoading,
  };
}
