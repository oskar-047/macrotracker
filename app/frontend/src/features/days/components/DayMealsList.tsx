import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { getMealTypeTranslationKey } from "@/features/meals/model/mealTypes";

import type { DayMealApiResponse } from "../api/days.types";
import { formatNutritionValue } from "../lib/formatNutritionValue";

type DayMealsListProps = {
  meals: DayMealApiResponse[];
};

export function DayMealsList({ meals }: DayMealsListProps) {
  const { t } = useTranslation("meals");

  if (meals.length === 0) {
    return <p>No meals recorded for this day.</p>;
  }

  return (
    <ul className="grid gap-3">
      {meals.map((meal) => (
        <li className="border bg-white p-4" key={meal.id}>
          <strong>{t(getMealTypeTranslationKey(meal.meal_type))}</strong>: {meal.food.name},{" "}
          {meal.quantity} g
          <div>
            {formatNutritionValue(meal.nutrition.kcal)} kcal ·{" "}
            {formatNutritionValue(meal.nutrition.protein)} g protein ·{" "}
            {formatNutritionValue(meal.nutrition.carbs)} g carbs ·{" "}
            {formatNutritionValue(meal.nutrition.fat)} g fat
          </div>
          <div>
            <Link to={`/meals/${meal.id}/edit`}>Edit meal</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
