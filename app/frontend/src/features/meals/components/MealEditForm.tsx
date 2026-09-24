import { useState } from "react";

import type { MealApiResponse, MealUpdateApiRequest } from "../api/meals.types";
import { useMealTypeOptions } from "../hooks/useMealTypeOptions";
import type { MealType } from "../model/mealTypes";

type MealEditFormProps = {
  meal: MealApiResponse;
  isSubmitting: boolean;
  onSubmit: (data: MealUpdateApiRequest) => Promise<void>;
};

export function MealEditForm({ meal, isSubmitting, onSubmit }: MealEditFormProps) {
  const mealTypeOptions = useMealTypeOptions();
  const [quantity, setQuantity] = useState(meal.quantity);
  const [mealDate, setMealDate] = useState(meal.meal_date);
  const [mealType, setMealType] = useState<MealType>(meal.meal_type);
  const [consumed, setConsumed] = useState(meal.consumed);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({ quantity, meal_date: mealDate, meal_type: mealType, consumed });
  }

  return (
    <form className="grid max-w-md gap-4" onSubmit={handleSubmit}>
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
      <label>
        <input
          checked={consumed}
          type="checkbox"
          onChange={(event) => setConsumed(event.target.checked)}
        />
        Consumed
      </label>
      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving..." : "Save meal"}
      </button>
    </form>
  );
}
