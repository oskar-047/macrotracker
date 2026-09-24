import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { PaginationControls } from "@/shared/components/PaginationControls";

import { useDeleteMeal } from "../hooks/useDeleteMeal";
import { useMeals } from "../hooks/useMeals";
import { getMealTypeTranslationKey } from "../model/mealTypes";

export function MealsPage() {
  const { t } = useTranslation("meals");
  const [page, setPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const { meals, pagination, error, isLoading } = useMeals({
    page,
    from_date: fromDate || undefined,
    to_date: toDate || undefined,
  });
  const deleteMutation = useDeleteMeal();

  return (
    <main className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Meals</h1>
        <Link to="/meals/new">Create meal</Link>
      </div>
      <div className="flex gap-4">
        <label>
          From{" "}
          <input
            type="date"
            value={fromDate}
            onChange={(event) => {
              setPage(1);
              setFromDate(event.target.value);
            }}
          />
        </label>
        <label>
          To{" "}
          <input
            type="date"
            value={toDate}
            onChange={(event) => {
              setPage(1);
              setToDate(event.target.value);
            }}
          />
        </label>
      </div>
      {isLoading ? <p>Loading meals...</p> : null}
      <ApiErrorMessage error={error ?? deleteMutation.error} />
      {!isLoading && meals.length === 0 ? <p>No meals found.</p> : null}
      <ul className="grid gap-3">
        {meals.map((meal) => (
          <li className="border bg-white p-4" key={meal.id}>
            <strong>{t(getMealTypeTranslationKey(meal.meal_type))}</strong> — food #{meal.food_id},{" "}
            {meal.quantity} g, {" "}
            {meal.meal_date}, {meal.consumed ? "consumed" : "not consumed"}
            <div className="mt-2 flex gap-3">
              <Link to={`/meals/${meal.id}/edit`}>Edit</Link>
              <button
                disabled={deleteMutation.isDeleting}
                onClick={() => void deleteMutation.deleteMeal(meal.id)}
                type="button"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {pagination ? <PaginationControls {...pagination} onPageChange={setPage} /> : null}
    </main>
  );
}
