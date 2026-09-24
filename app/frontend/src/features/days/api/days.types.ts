import type { FoodApiResponse } from "@/features/foods/api/foods.types";
import type { MealType } from "@/features/meals/model/mealTypes";

export type NutritionApiResponse = {
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
};

export type DayMealApiResponse = {
  id: number;
  quantity: number;
  meal_date: string;
  meal_type: MealType;
  consumed: boolean;
  food: FoodApiResponse;
  nutrition: NutritionApiResponse;
};

export type DayMealsApiResponse = {
  date: string;
  items: DayMealApiResponse[];
};

export type DaySummaryApiResponse = {
  date: string;
  nutrition: NutritionApiResponse;
};

export type DaySummaryListApiResponse = {
  items: DaySummaryApiResponse[];
};

export type DaySummaryListApiFilters = {
  from_date: string;
  to_date: string;
};
