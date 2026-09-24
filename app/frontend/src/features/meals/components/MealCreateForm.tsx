import { useState } from "react";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { useFoods } from "@/features/foods/hooks/useFoods";

import type { MealCreateApiRequest } from "../api/meals.types";
import { useMealTypeOptions } from "../hooks/useMealTypeOptions";
import { defaultMealType, type MealType } from "../model/mealTypes";

type MealCreateFormProps = {
  initialDate: string;
  isSubmitting: boolean;
  onSubmit: (data: MealCreateApiRequest) => Promise<void>;
};

export function MealCreateForm({ initialDate, isSubmitting, onSubmit }: MealCreateFormProps) {
  const { foods, error, isLoading } = useFoods({ per_page: 100 });
  const mealTypeOptions = useMealTypeOptions();
  const [foodId, setFoodId] = useState(0);
  const [quantity, setQuantity] = useState(100);
  const [mealDate, setMealDate] = useState(initialDate);
  const [mealType, setMealType] = useState<MealType>(defaultMealType);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({ food_id: foodId, quantity, meal_date: mealDate, meal_type: mealType });
  }

  return (
    <form className="grid max-w-md gap-4" onSubmit={handleSubmit}>
      <ApiErrorMessage error={error} />
      <label>
        Food
        <select
          disabled={isLoading}
          required
          value={foodId || ""}
          onChange={(event) => setFoodId(Number(event.target.value))}
        >
          <option disabled value="">
            Select a food
          </option>
          {foods.map((food) => (
            <option key={food.id} value={food.id}>
              {food.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Quantity (g)
        <input
          max="10000"
          min="1"
          required
          type="number"
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
        />
      </label>
      <label>
        Date
        <input
          required
          type="date"
          value={mealDate}
          onChange={(event) => setMealDate(event.target.value)}
        />
      </label>
      <label>
        Meal type
        <select value={mealType} onChange={(event) => setMealType(event.target.value as MealType)}>
          {mealTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <button disabled={isSubmitting || foodId === 0} type="submit">
        {isSubmitting ? "Saving..." : "Create meal"}
      </button>
    </form>
  );
}
