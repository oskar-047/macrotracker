import type { MealType } from "../api/meals.types";

export const mealTypeLabels: Record<MealType, string> = {
  breakfast: "Breakfast",
  mid_morning: "Mid-morning",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

export const mealTypeOptions = (Object.entries(mealTypeLabels) as [MealType, string][]).map(
  ([value, label]) => ({ value, label }),
);
