import { food } from "@/features/foods/food.fixtures";

import type { DayMealApiResponse, DaySummaryApiResponse } from "./api/days.types";

export const dayMeal: DayMealApiResponse = {
  id: 3,
  quantity: 150,
  meal_date: "2026-09-25",
  meal_type: "lunch",
  consumed: false,
  food,
  nutrition: { kcal: "583.5", protein: "25.35", carbs: "99.45", fat: "10.35" },
};

export const daySummary: DaySummaryApiResponse = {
  date: "2026-09-25",
  nutrition: { kcal: "1200", protein: "80", carbs: "150", fat: "40" },
};
