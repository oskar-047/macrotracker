import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import { useDeleteWeight } from "../hooks/useDeleteWeight";
import { useWeights } from "../hooks/useWeights";

type WeightDeleteFormProps = {
  date: string;
  onDateChange: (date: string) => void;
  onCancel: () => void;
};

export function WeightDeleteForm({ date, onDateChange, onCancel }: WeightDeleteFormProps) {
  const { t } = useTranslation("weights");
  const [isDeleted, setIsDeleted] = useState(false);
  const query = useWeights({ from_date: date, to_date: date });
  const mutation = useDeleteWeight();
  const weight = query.weights.find((item) => item.date === date);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!weight || query.isLoading || query.isError || mutation.isDeleting || isDeleted) return;

    try {
      await mutation.deleteWeight(weight.id);
      setIsDeleted(true);
    } catch {
      // The mutation exposes the request error below.
    }
  }

  return (
    <form
      className="gap-layout-section grid min-[620px]:grid-cols-[minmax(0,1fr)_auto_auto] min-[620px]:items-end min-[620px]:gap-4 min-[620px]:[&>p]:order-last min-[620px]:[&>p]:col-span-full"
      onSubmit={handleSubmit}
    >
      <ApiErrorMessage error={mutation.error ?? query.error} />
      <div className="grid gap-4 min-[550px]:grid-cols-[minmax(min-content,1fr)_minmax(0,1fr)] min-[620px]:items-end">
        {/* DATE INPUT */}
        <label className="text-text-primary grid gap-2 text-sm font-bold">
          {t("form.date_label")}
          <input
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent cursor-pointer border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
            disabled={mutation.isDeleting}
            required
            type="date"
            value={date}
            onChange={(event) => {
              onDateChange(event.target.value);
              setIsDeleted(false);
            }}
          />
        </label>
        {/* Current selected weight */}
        <label className="text-text-primary grid min-w-0 gap-2 text-sm font-bold">
          {t("delete.weight_label")}
          <input
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-muted min-w-0 border px-3 font-normal"
            readOnly
            type="text"
            value={
              !query.isLoading && !query.isError && !isDeleted && weight
                ? `${weight.weight} kg`
                : ""
            }
          />
        </label>
      </div>
      {/* text info for deletion, load and not weight not found */}
      {isDeleted ? (
        <p className="text-status-success text-sm font-bold" role="status">
          {t("feedback.deleted")}
        </p>
      ) : query.isLoading ? (
        <p className="text-text-muted text-sm" role="status">
          {t("delete.loading")}
        </p>
      ) : date && !query.isError && !weight ? (
        <p className="text-text-muted text-sm" role="status">
          {t("delete.empty")}
        </p>
      ) : null}

      {/* SUBMIT BUTTON */}
      <button
        className="h-control-icon rounded-dashboard-control bg-status-danger text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!weight || query.isLoading || query.isError || mutation.isDeleting || isDeleted}
        type="submit"
      >
        {mutation.isDeleting ? t("delete.deleting") : t("delete.submit")}
      </button>
      {/* CANCEL BUTTON */}
      <button
        className="h-control-icon rounded-dashboard-control border-border-raised bg-surface-raised text-text-primary focus-visible:outline-accent enabled:hover:bg-text-primary/15 enabled:active:bg-text-primary/25 w-full cursor-pointer border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={mutation.isDeleting}
        onClick={onCancel}
        type="button"
      >
        {t("delete.cancel")}
      </button>
    </form>
  );
}
