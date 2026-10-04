import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { getDateOrToday } from "@/shared/lib/date/getLocalDateString";

import type { FoodApiResponse, FoodCreateApiRequest } from "../api/foods.types";
import { FoodForm } from "../components/FoodForm";
import { FoodList } from "../components/FoodList";
import { useCreateFood } from "../hooks/useCreateFood";
import { usePatchFood } from "../hooks/usePatchFood";

export function FoodsPage() {
  const { t } = useTranslation("foods");
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultDate = getDateOrToday(searchParams.get("date"));
  const createMutation = useCreateFood();
  const patchMutation = usePatchFood();
  const foodFormSectionRef = useRef<HTMLElement>(null);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodApiResponse | null>(null);
  const [feedback, setFeedback] = useState<"created" | "updated" | null>(null);

  async function handleSubmit(data: FoodCreateApiRequest) {
    setFeedback(null);

    if (editingFood) {
      await patchMutation.patchFood({ foodId: editingFood.id, data });
      setEditingFood(null);
      setFeedback("updated");
      return;
    }

    await createMutation.createFood(data);
    setFeedback("created");
  }

  function handleEdit(food: FoodApiResponse) {
    setFeedback(null);
    setEditingFood(food);
    setIsCreateFormOpen(true);
    requestAnimationFrame(() => {
      foodFormSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function toggleFoodForm() {
    if (isCreateFormOpen) {
      setEditingFood(null);
    }

    setIsCreateFormOpen((isOpen) => !isOpen);
  }

  return (
    <main>
      <section className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card border">
        <header className="border-border-subtle pb-layout-section border-b">
          <h1 className="text-dashboard-title text-text-primary leading-none font-bold tracking-tight">
            {t("page.title")}
          </h1>
          <p className="text-text-muted mt-3 text-sm leading-6">{t("page.description")}</p>
          <label className="text-text-primary mt-4 grid gap-2 text-sm font-bold sm:w-64">
            {t("tracker.default_date_label")}
            <input
              className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full min-w-0 cursor-pointer border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
              type="date"
              title={t("tracker.default_date_tooltip")}
              value={defaultDate}
              onChange={(event) => {
                if (event.target.value) {
                  setSearchParams((params) => {
                    params.set("date", getDateOrToday(event.target.value));
                    return params;
                  });
                }
              }}
            />
          </label>
        </header>
        <section
          aria-labelledby="food-create-title"
          className="pt-layout-section"
          ref={foodFormSectionRef}
        >
          <div className="rounded-dashboard-panel border-border-subtle bg-surface-soft overflow-hidden border">
            <button
              aria-controls="food-create-form"
              aria-expanded={isCreateFormOpen}
              className="group rounded-dashboard-panel p-layout-card-compact focus-visible:outline-accent hover:bg-surface-raised active:bg-surface-raised flex w-full cursor-pointer items-center justify-between gap-4 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2"
              onClick={toggleFoodForm}
              type="button"
            >
              <span
                className="text-text-primary block text-xl font-bold tracking-tight"
                id="food-create-title"
              >
                {t(editingFood ? "edit.title" : "create.title")}
              </span>
              <ChevronIcon isOpen={isCreateFormOpen} />
            </button>
            <div
              className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isCreateFormOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
              id="food-create-form"
            >
              <div className="min-h-0">
                <div className="mx-layout-card-compact border-border-subtle mb-layout-card-compact border-t pt-4">
                  <p className="text-text-muted mb-4 text-sm">{t("form.nutrition_description")}</p>
                  <ApiErrorMessage error={createMutation.error ?? patchMutation.error} />
                  {feedback ? (
                    <p className="text-status-success mb-4 text-sm font-bold" role="status">
                      {t(`feedback.${feedback}`)}
                    </p>
                  ) : null}
                  <FoodForm
                    initialValues={editingFood ? toFoodCreateRequest(editingFood) : undefined}
                    isSubmitting={createMutation.isCreating || patchMutation.isPatching}
                    key={editingFood?.id ?? "create"}
                    resetOnSuccess={editingFood === null}
                    submitLabel={t(editingFood ? "form.update" : "form.submit")}
                    submittingLabel={t(editingFood ? "form.updating" : "form.submitting")}
                    onSubmit={handleSubmit}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        <FoodList defaultDate={defaultDate} onEdit={handleEdit} />
      </section>
    </main>
  );
}

function toFoodCreateRequest(food: FoodApiResponse): FoodCreateApiRequest {
  return {
    name: food.name,
    kcal: Number(food.kcal),
    protein: Number(food.protein),
    carbs: Number(food.carbs),
    fat: Number(food.fat),
  };
}

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`text-text-muted size-5 shrink-0 transition-transform duration-200 ${
        isOpen ? "rotate-90" : "rotate-0"
      }`}
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="m9 5 7 7-7 7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}
