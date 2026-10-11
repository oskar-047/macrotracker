import { Link, useSearchParams } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { addDays, getDateOrToday } from "@/shared/lib/date/getLocalDateString";

import { NutritionRingsSummary } from "../components/NutritionRingsSummary";
import { DailyMealsSummary } from "../components/DailyMealsSummary";
import { HomeDateNavigator } from "../components/HomeDateNavigator";
import { useDayMeals } from "../hooks/useDayMeals";
import { useDaySummary } from "../hooks/useDaySummary";
import { useTranslation } from "react-i18next";

export function HomePage() {
  const { t } = useTranslation("days");
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDate = getDateOrToday(searchParams.get("date"));
  const summaryQuery = useDaySummary(selectedDate);
  const dayMealsQuery = useDayMeals(selectedDate);
  const sessionQuery = useCurrentUser();

  function selectDate(date: string) {
    setSearchParams({ date });
  }

  return (
    <main className="gap-layout-section grid">
      <section className="border-border-subtle rounded-dashboard-card bg-surface-card px-layout-nutrition-card-inline py-layout-card border">
        <h1 className="sr-only">{t("home.summary_title")}</h1>
        <NutritionRingsSummary
          isLoading={summaryQuery.isLoading || sessionQuery.isLoading}
          nutrition={summaryQuery.summary?.nutrition}
          objectives={
            sessionQuery.currentUser
              ? {
                  kcal: sessionQuery.currentUser.kcal_objective,
                  protein: sessionQuery.currentUser.protein_objective,
                  carbs: sessionQuery.currentUser.carbs_objective,
                  fat: sessionQuery.currentUser.fat_objective,
                }
              : undefined
          }
        />
      </section>
      <DailyMealsSummary
        dateNavigator={
          <HomeDateNavigator
            onDateChange={selectDate}
            onNextDay={() => selectDate(addDays(selectedDate, 1))}
            onPreviousDay={() => selectDate(addDays(selectedDate, -1))}
            selectedDate={selectedDate}
          />
        }
        isLoading={dayMealsQuery.isLoading}
        meals={dayMealsQuery.meals}
      />
      <ApiErrorMessage error={summaryQuery.error ?? sessionQuery.error ?? dayMealsQuery.error} />
      <footer className="border-border-subtle border-t pt-6 text-center text-sm">
        <Link
          className="text-text-muted focus-visible:outline-accent hover:text-text-primary active:text-text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          to="/privacy-policy"
        >
          {t("legal.privacy_policy", { ns: "common" })}
        </Link>
      </footer>
    </main>
  );
}
