import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import type { FoodCreateApiRequest } from "../api/foods.types";
import { FoodForm } from "../components/FoodForm";
import { useCreateFood } from "../hooks/useCreateFood";

export function FoodsPage() {
  const { t } = useTranslation("foods");
  const mutation = useCreateFood();
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  async function handleSubmit(data: FoodCreateApiRequest) {
    setIsSaved(false);
    await mutation.createFood(data);
    setIsSaved(true);
  }

  return (
    <main>
      <section className="rounded-dashboard-card border border-border-subtle bg-surface-card p-layout-card">
        <header className="border-b border-border-subtle pb-layout-section">
          <h1 className="text-dashboard-title leading-none font-bold tracking-tight text-text-primary">
            {t("page.title")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted">{t("page.description")}</p>
        </header>
        <section aria-labelledby="food-create-title" className="pt-layout-section">
          <div className="rounded-dashboard-panel border border-border-subtle bg-surface-soft p-layout-card-compact">
            <button
              aria-controls="food-create-form"
              aria-expanded={isCreateFormOpen}
              className="group flex w-full cursor-pointer items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => setIsCreateFormOpen((isOpen) => !isOpen)}
              type="button"
            >
              <span
                className="block text-xl font-bold tracking-tight text-text-primary"
                id="food-create-title"
              >
                {t("create.title")}
              </span>
              <ChevronIcon isOpen={isCreateFormOpen} />
            </button>
            <div
              className={`grid overflow-hidden transition-[grid-template-rows,margin,opacity] duration-200 ease-out ${
                isCreateFormOpen
                  ? "mt-4 grid-rows-[1fr] opacity-100"
                  : "mt-0 grid-rows-[0fr] opacity-0"
              }`}
              id="food-create-form"
            >
              <div className="min-h-0">
                <div className="border-t border-border-subtle pt-4">
                  <p className="mb-4 text-sm text-text-muted">{t("form.nutrition_description")}</p>
                  <ApiErrorMessage error={mutation.error} />
                  {isSaved ? (
                    <p className="mb-4 text-sm font-bold text-status-success" role="status">
                      {t("feedback.saved")}
                    </p>
                  ) : null}
                  <FoodForm
                    isSubmitting={mutation.isCreating}
                    resetOnSuccess
                    submitLabel={t("form.submit")}
                    onSubmit={handleSubmit}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`size-5 shrink-0 text-text-muted transition-transform duration-200 ${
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
