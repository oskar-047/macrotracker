import { useNavigate } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import type { FoodCreateApiRequest } from "../api/foods.types";
import { FoodForm } from "../components/FoodForm";
import { useCreateFood } from "../hooks/useCreateFood";

export function FoodCreatePage() {
  const navigate = useNavigate();
  const mutation = useCreateFood();

  async function handleSubmit(data: FoodCreateApiRequest) {
    await mutation.createFood(data);
    navigate("/foods");
  }

  return (
    <main className="grid gap-4">
      <h1 className="text-2xl font-bold">Create food</h1>
      <ApiErrorMessage error={mutation.error} />
      <FoodForm
        isSubmitting={mutation.isCreating}
        submitLabel="Create food"
        onSubmit={handleSubmit}
      />
    </main>
  );
}
