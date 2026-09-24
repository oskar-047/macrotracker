export const mealTypes = [
  "breakfast",
  "mid_morning",
  "lunch",
  "snack",
  "dinner",
] as const;

export type MealType = (typeof mealTypes)[number];
export const defaultMealType: MealType = mealTypes[0];

export function getMealTypeTranslationKey(mealType: MealType): `types.${MealType}` {
  return `types.${mealType}`;
}
