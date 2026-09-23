import { Link, useSearchParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import { DayMealsList } from "../components/DayMealsList";
import { useDayMeals } from "../hooks/useDayMeals";
import { useDaySummary } from "../hooks/useDaySummary";
import { formatNutritionValue } from "../lib/formatNutritionValue";

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDate = searchParams.get("date") ?? getLocalDateString();
  const mealsQuery = useDayMeals(selectedDate);
  const summaryQuery = useDaySummary(selectedDate);

  function selectDate(date: string) {
    setSearchParams({ date });
  }

  return (
    <main className="grid gap-6">
      <h1 className="text-2xl font-bold">Daily overview</h1>
      <div className="flex items-center gap-4">
        <button onClick={() => selectDate(addDays(selectedDate, -1))} type="button">
          Previous day
        </button>
        <input
          type="date"
          value={selectedDate}
          onChange={(event) => selectDate(event.target.value)}
        />
        <button onClick={() => selectDate(addDays(selectedDate, 1))} type="button">
          Next day
        </button>
      </div>
      <div className="flex flex-wrap gap-4">
        <Link to="/foods/new">Create food</Link>
        <Link to={`/meals/new?date=${selectedDate}`}>Record meal</Link>
        <Link to="/weight/new">Record weight</Link>
      </div>
      <ApiErrorMessage error={mealsQuery.error ?? summaryQuery.error} />
      <section>
        <h2 className="text-xl font-semibold">Nutrition</h2>
        {summaryQuery.isLoading ? <p>Loading summary...</p> : null}
        {summaryQuery.summary ? (
          <p>
            {formatNutritionValue(summaryQuery.summary.nutrition.kcal)} kcal ·{" "}
            {formatNutritionValue(summaryQuery.summary.nutrition.protein)} g protein ·{" "}
            {formatNutritionValue(summaryQuery.summary.nutrition.carbs)} g carbs ·{" "}
            {formatNutritionValue(summaryQuery.summary.nutrition.fat)} g fat
          </p>
        ) : null}
      </section>
      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">Meals</h2>
        {mealsQuery.isLoading ? <p>Loading meals...</p> : <DayMealsList meals={mealsQuery.meals} />}
      </section>
    </main>
  );
}
