import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { getDateOrToday } from "@/shared/lib/date/getLocalDateString";

import type { FoodApiResponse, FoodCreateApiRequest } from "../api/foods.types";
import { FoodForm } from "../components/FoodForm";
import { FoodList } from "../components/FoodList";
import { FoodRecordingDate } from "../components/FoodRecordingDate";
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
  const [feedback, setFeedback] = useState<
    { type: "created"; name: string } | { type: "updated" } | null
  >(null);

  async function handleSubmit(data: FoodCreateApiRequest) {
    setFeedback(null);

    if (editingFood) {
      await patchMutation.patchFood({
        foodId: editingFood.id,
        data: { name: data.name },
      });
      setFeedback({ type: "updated" });
      return;
    }

    const food = await createMutation.createFood(data);
    setFeedback({ type: "created", name: food.name });
  }

  function handleEdit(food: FoodApiResponse) {
    setFeedback(null);
    setEditingFood(food);
    setIsCreateFormOpen(true);
    requestAnimationFrame(() => {
      foodFormSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function handleDateChange(value: string) {
    if (value) {
      setSearchParams((params) => {
        params.set("date", getDateOrToday(value));
        return params;
      });
    }
  }

  function toggleFoodForm() {
    setFeedback(null);
    if (isCreateFormOpen) {
      setEditingFood(null);
    }

    setIsCreateFormOpen((isOpen) => !isOpen);
  }

  return (
    <main>
      <section className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card border">
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-dashboard-title text-text-primary min-w-0 leading-none font-bold tracking-tight max-[385px]:text-[clamp(var(--font-size-meal-title),calc(var(--font-size-dashboard-title)-(385px-100vw)*0.16),var(--font-size-dashboard-title))]">
            {t("page.title")}
          </h1>
          <button
            aria-controls="food-create-form"
            aria-expanded={isCreateFormOpen}
            className="rounded-dashboard-control bg-accent text-text-inverse text-meal-field focus-visible:outline-accent flex min-h-8.75 shrink-0 cursor-pointer items-center gap-2 px-3 py-1 font-bold transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:opacity-90 max-[385px]:min-h-[clamp(--spacing(7.5),calc(var(--spacing)*8.75-(385px-100vw)*0.0875),--spacing(8.75))] max-[385px]:gap-[clamp(var(--spacing),calc(var(--spacing)*2-(385px-100vw)*0.02),--spacing(2))] max-[385px]:px-[clamp(--spacing(2),calc(var(--spacing)*3-(385px-100vw)*0.03),--spacing(3))]"
            onClick={toggleFoodForm}
            type="button"
          >
            <span
              className="max-[385px]:text-[clamp(var(--font-size-meal-detail),calc(var(--font-size-meal-field)-(385px-100vw)*0.05),var(--font-size-meal-field))]"
              id="food-create-title"
            >
              {t(editingFood ? "edit.title" : "create.title")}
            </span>
            <ChevronIcon isOpen={isCreateFormOpen} />
          </button>
        </header>
        <section
          aria-labelledby="food-create-title"
          className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
            isCreateFormOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
          id="food-create-form"
          inert={!isCreateFormOpen}
          ref={foodFormSectionRef}
        >
          <div className="min-h-0">
            <div className="rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact mt-3 border">
              {editingFood === null ? (
                <p className="text-text-muted mb-4 text-sm">{t("form.nutrition_description")}</p>
              ) : null}
              <ApiErrorMessage error={createMutation.error ?? patchMutation.error} />
              {feedback ? (
                <p className="text-status-success mb-4 text-sm font-bold" role="status">
                  {feedback.type === "created"
                    ? t("feedback.created", { name: feedback.name })
                    : t("feedback.updated")}
                </p>
              ) : null}
              <FoodForm
                hideNutrition={editingFood !== null}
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
        </section>
        <FoodList
          dateControl={<FoodRecordingDate value={defaultDate} onChange={handleDateChange} />}
          defaultDate={defaultDate}
          onEdit={handleEdit}
        />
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
      className={`size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none max-[385px]:size-[clamp(--spacing(3),calc(var(--spacing)*4-(385px-100vw)*0.04),--spacing(4))] ${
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
