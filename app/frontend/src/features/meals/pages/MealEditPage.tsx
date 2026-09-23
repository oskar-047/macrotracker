import { useNavigate, useParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import type { MealUpdateApiRequest } from "../api/meals.types";
import { MealEditForm } from "../components/MealEditForm";
import { useMeal } from "../hooks/useMeal";
import { usePatchMeal } from "../hooks/usePatchMeal";

export function MealEditPage() {
  const navigate = useNavigate();
  const params = useParams();
  const mealId = Number(params.mealId);
  const validMealId = Number.isInteger(mealId) && mealId > 0 ? mealId : null;
  const { meal, error, isLoading } = useMeal(validMealId);
  const mutation = usePatchMeal();

  if (validMealId === null) return <p>Invalid meal ID.</p>;
  if (isLoading) return <p>Loading meal...</p>;
  if (!meal) return <ApiErrorMessage error={error} />;

  async function handleSubmit(data: MealUpdateApiRequest) {
    await mutation.patchMeal({ mealId, data });
    navigate("/meals");
  }

  return (
    <main className="grid gap-4">
      <h1 className="text-2xl font-bold">Edit meal</h1>
      <ApiErrorMessage error={mutation.error} />
      <MealEditForm meal={meal} isSubmitting={mutation.isPatching} onSubmit={handleSubmit} />
    </main>
  );
}
