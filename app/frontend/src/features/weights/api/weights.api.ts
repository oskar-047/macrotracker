import { http } from "@/shared/api/http";

import { weightsKeys } from "./weights.keys";
import type {
  WeightApiResponse,
  WeightListApiFilters,
  WeightListApiResponse,
  WeightUpsertApiRequest,
} from "./weights.types";

export function getWeights(filters: WeightListApiFilters = {}): Promise<WeightListApiResponse> {
  return http<WeightListApiResponse>(weightsKeys.list(filters));
}

export function getWeight(weightId: number): Promise<WeightApiResponse> {
  return http<WeightApiResponse>(weightsKeys.detail(weightId));
}

export function upsertWeight(data: WeightUpsertApiRequest): Promise<WeightApiResponse> {
  return http<WeightApiResponse>(weightsKeys.all, { method: "POST", body: data });
}

export function deleteWeight(weightId: number): Promise<void> {
  return http<void>(weightsKeys.detail(weightId), { method: "DELETE" });
}
