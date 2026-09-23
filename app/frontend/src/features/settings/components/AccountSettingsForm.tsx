import { useState } from "react";

import type { CurrentUserApiResponse } from "@/features/auth/api/auth.types";

import type { CurrentUserUpdateApiRequest } from "../api/settings.types";

type AccountSettingsFormProps = {
  currentUser: CurrentUserApiResponse;
  isSubmitting: boolean;
  onSubmit: (data: CurrentUserUpdateApiRequest) => Promise<void>;
};

export function AccountSettingsForm({
  currentUser,
  isSubmitting,
  onSubmit,
}: AccountSettingsFormProps) {
  const [name, setName] = useState(currentUser.name);
  const [kcalObjective, setKcalObjective] = useState(Number(currentUser.kcal_objective));
  const [proteinObjective, setProteinObjective] = useState(Number(currentUser.protein_objective));
  const [carbsObjective, setCarbsObjective] = useState(Number(currentUser.carbs_objective));
  const [fatObjective, setFatObjective] = useState(Number(currentUser.fat_objective));

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      name,
      kcal_objective: kcalObjective,
      protein_objective: proteinObjective,
      carbs_objective: carbsObjective,
      fat_objective: fatObjective,
    });
  }

  return (
    <form className="grid max-w-md gap-4" onSubmit={handleSubmit}>
      <label>
        Name <input required value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        Kcal objective{" "}
        <input
          min="0"
          type="number"
          value={kcalObjective}
          onChange={(event) => setKcalObjective(Number(event.target.value))}
        />
      </label>
      <label>
        Protein objective{" "}
        <input
          min="0"
          type="number"
          value={proteinObjective}
          onChange={(event) => setProteinObjective(Number(event.target.value))}
        />
      </label>
      <label>
        Carbs objective{" "}
        <input
          min="0"
          type="number"
          value={carbsObjective}
          onChange={(event) => setCarbsObjective(Number(event.target.value))}
        />
      </label>
      <label>
        Fat objective{" "}
        <input
          min="0"
          type="number"
          value={fatObjective}
          onChange={(event) => setFatObjective(Number(event.target.value))}
        />
      </label>
      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving..." : "Save account"}
      </button>
    </form>
  );
}
