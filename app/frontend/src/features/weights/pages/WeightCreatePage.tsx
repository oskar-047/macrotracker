import { useNavigate } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import type { WeightUpsertApiRequest } from "../api/weights.types";
import { WeightForm } from "../components/WeightForm";
import { useUpsertWeight } from "../hooks/useUpsertWeight";

export function WeightCreatePage() {
  const navigate = useNavigate();
  const mutation = useUpsertWeight();

  async function handleSubmit(data: WeightUpsertApiRequest) {
    await mutation.upsertWeight(data);
    navigate("/weight/history");
  }

  return (
    <main className="grid gap-4">
      <h1 className="text-2xl font-bold">Record weight</h1>
      <ApiErrorMessage error={mutation.error} />
      <WeightForm
        initialDate={getLocalDateString()}
        isSubmitting={mutation.isUpserting}
        onSubmit={handleSubmit}
      />
    </main>
  );
}
