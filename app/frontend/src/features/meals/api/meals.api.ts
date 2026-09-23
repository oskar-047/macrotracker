import { http } from "@/shared/api/http";

import { mealsKeys } from "./meals.keys";
import type {
  MealApiResponse,
  MealCreateApiRequest,
  MealListApiFilters,
  MealListApiResponse,
  MealUpdateMutation,
} from "./meals.types";

export function getMeals(filters: MealListApiFilters = {}): Promise<MealListApiResponse> {
  return http<MealListApiResponse>(mealsKeys.list(filters));
}

export function getMeal(mealId: number): Promise<MealApiResponse> {
  return http<MealApiResponse>(mealsKeys.detail(mealId));
}

export function createMeal(data: MealCreateApiRequest): Promise<MealApiResponse> {
  return http<MealApiResponse>(mealsKeys.all, { method: "POST", body: data });
}

export function patchMeal({ mealId, data }: MealUpdateMutation): Promise<MealApiResponse> {
  return http<MealApiResponse>(mealsKeys.detail(mealId), {
    method: "PATCH",
    body: data,
  });
}

export function deleteMeal(mealId: number): Promise<void> {
  return http<void>(mealsKeys.detail(mealId), { method: "DELETE" });
}
