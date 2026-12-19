import { http } from "@/shared/api/http";

import { foodsKeys } from "./foods.keys";
import type {
  FoodApiResponse,
  FoodCreateApiRequest,
  FoodImportApiRequest,
  FoodImportApiResponse,
  FoodListApiFilters,
  FoodListApiResponse,
  FoodUpdateMutation,
} from "./foods.types";

export function getFoods(filters: FoodListApiFilters = {}): Promise<FoodListApiResponse> {
  return http<FoodListApiResponse>(foodsKeys.list(filters));
}

export function getFood(foodId: number): Promise<FoodApiResponse> {
  return http<FoodApiResponse>(foodsKeys.detail(foodId));
}

export function createFood(data: FoodCreateApiRequest): Promise<FoodApiResponse> {
  return http<FoodApiResponse>(foodsKeys.all, { method: "POST", body: data });
}

export function importDefaultFoods(data: FoodImportApiRequest): Promise<FoodImportApiResponse> {
  return http<FoodImportApiResponse>(foodsKeys.importDefaults, { method: "POST", body: data });
}

export function patchFood({ foodId, data }: FoodUpdateMutation): Promise<FoodApiResponse> {
  return http<FoodApiResponse>(foodsKeys.detail(foodId), {
    method: "PATCH",
    body: data,
  });
}

export function deleteFood(foodId: number): Promise<void> {
  return http<void>(foodsKeys.detail(foodId), { method: "DELETE" });
}
