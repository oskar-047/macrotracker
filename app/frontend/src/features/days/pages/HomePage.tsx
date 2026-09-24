import { useSearchParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { useCurrentSession } from "@/features/auth/hooks/useCurrentSession";
import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import { DailyCalorieSummary } from "../components/DailyCalorieSummary";
import { DailyMealsSummary } from "../components/DailyMealsSummary";
import { HomeDateNavigator } from "../components/HomeDateNavigator";
import { MacroNutrientSummary } from "../components/MacroNutrientSummary";
import { useDayMeals } from "../hooks/useDayMeals";
import { useDaySummary } from "../hooks/useDaySummary";
import { useTranslation } from "react-i18next";

export function HomePage() {
  const { t } = useTranslation("days");
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDate = searchParams.get("date") ?? getLocalDateString();
  const summaryQuery = useDaySummary(selectedDate);
  const dayMealsQuery = useDayMeals(selectedDate);
  const sessionQuery = useCurrentSession();

  function selectDate(date: string) {
    setSearchParams({ date });
  }

  return (
    <main className="grid gap-layout-section">
      <section className="border-border-subtle rounded-dashboard-card border bg-surface-card p-layout-card">
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-layout-section lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-dashboard-title leading-none font-bold tracking-tight text-text-primary">
              {t("home.summary_title")}
            </h1>
            {/* <p className="mt-3 text-sm text-text-muted">{t("home.summary_description")}</p> */}
          </div>
          <HomeDateNavigator
            onDateChange={selectDate}
            onNextDay={() => selectDate(addDays(selectedDate, 1))}
            onPreviousDay={() => selectDate(addDays(selectedDate, -1))}
            selectedDate={selectedDate}
          />
        </div>
        <div className="pt-layout-section">
          <DailyCalorieSummary
            consumedKcal={summaryQuery.summary?.nutrition.kcal}
            isLoading={summaryQuery.isLoading || sessionQuery.isLoading}
            objectiveKcal={sessionQuery.currentUser?.kcal_objective}
          />
        </div>
        <div className="mt-layout-section border-t border-border-subtle pt-layout-section">
          <MacroNutrientSummary
            isLoading={summaryQuery.isLoading || sessionQuery.isLoading}
            nutrition={summaryQuery.summary?.nutrition}
            objectives={
              sessionQuery.currentUser
                ? {
                    protein: sessionQuery.currentUser.protein_objective,
                    carbs: sessionQuery.currentUser.carbs_objective,
                    fat: sessionQuery.currentUser.fat_objective,
                  }
                : undefined
            }
          />
        </div>
      </section>
      <DailyMealsSummary isLoading={dayMealsQuery.isLoading} meals={dayMealsQuery.meals} />
      <ApiErrorMessage error={summaryQuery.error ?? sessionQuery.error ?? dayMealsQuery.error} />
    </main>
  );
}
