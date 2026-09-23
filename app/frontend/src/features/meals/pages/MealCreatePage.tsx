import { useNavigate, useSearchParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import type { MealCreateApiRequest } from "../api/meals.types";
import { MealCreateForm } from "../components/MealCreateForm";
import { useCreateMeal } from "../hooks/useCreateMeal";

export function MealCreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialDate = searchParams.get("date") ?? getLocalDateString();
  const mutation = useCreateMeal();

  async function handleSubmit(data: MealCreateApiRequest) {
    await mutation.createMeal(data);
    navigate(`/home?date=${data.meal_date}`);
  }

  return (
    <main className="grid gap-4">
      <h1 className="text-2xl font-bold">Create meal</h1>
      <ApiErrorMessage error={mutation.error} />
      <MealCreateForm
        initialDate={initialDate}
        isSubmitting={mutation.isCreating}
        onSubmit={handleSubmit}
      />
    </main>
  );
}
