import { useNavigate, useParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import type { FoodCreateApiRequest } from "../api/foods.types";
import { FoodForm } from "../components/FoodForm";
import { useFood } from "../hooks/useFood";
import { usePatchFood } from "../hooks/usePatchFood";

export function FoodEditPage() {
  const navigate = useNavigate();
  const params = useParams();
  const foodId = Number(params.foodId);
  const validFoodId = Number.isInteger(foodId) && foodId > 0 ? foodId : null;
  const { food, error, isLoading } = useFood(validFoodId);
  const mutation = usePatchFood();

  if (validFoodId === null) {
    return <p>Invalid food ID.</p>;
  }

  if (isLoading) {
    return <p>Loading food...</p>;
  }

  if (!food) {
    return <ApiErrorMessage error={error} />;
  }

  const initialValues: FoodCreateApiRequest = {
    name: food.name,
    kcal: Number(food.kcal),
    protein: Number(food.protein),
    carbs: Number(food.carbs),
    fat: Number(food.fat),
  };

  async function handleSubmit(data: FoodCreateApiRequest) {
    await mutation.patchFood({ foodId, data });
    navigate("/foods");
  }

  return (
    <main className="grid gap-4">
      <h1 className="text-2xl font-bold">Edit food</h1>
      <ApiErrorMessage error={mutation.error} />
      <FoodForm
        initialValues={initialValues}
        isSubmitting={mutation.isPatching}
        submitLabel="Save food"
        onSubmit={handleSubmit}
      />
    </main>
  );
}
