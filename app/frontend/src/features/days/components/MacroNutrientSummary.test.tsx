import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { daySummary } from "../day.fixtures";
import { MacroNutrientSummary } from "./MacroNutrientSummary";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));

const objectives = { protein: "100", carbs: "200", fat: "50" };

describe("MacroNutrientSummary", () => {
  it("shows progress for all three nutrients", () => {
    render(
      <MacroNutrientSummary
        nutrition={daySummary.nutrition}
        objectives={objectives}
        isLoading={false}
      />,
    );

    expect(
      screen.getByRole("progressbar", { name: "macronutrients.protein.label" }),
    ).toHaveAttribute("aria-valuenow", "80");
    expect(screen.getByRole("progressbar", { name: "macronutrients.carbs.label" })).toHaveAttribute(
      "aria-valuemax",
      "200",
    );
    expect(screen.getByRole("progressbar", { name: "macronutrients.fat.label" })).toHaveAttribute(
      "aria-valuenow",
      "40",
    );
    expect(screen.getAllByText("macronutrients.remaining")).toHaveLength(3);
  });

  it("caps the accessible progress and marks a completed objective", () => {
    render(
      <MacroNutrientSummary
        nutrition={daySummary.nutrition}
        objectives={{ ...objectives, protein: "50" }}
        isLoading={false}
      />,
    );

    expect(
      screen.getByRole("progressbar", { name: "macronutrients.protein.label" }),
    ).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("macronutrients.objective_completed")).toBeInTheDocument();
  });

  it("shows a missing goal for an invalid nutrient objective", () => {
    render(
      <MacroNutrientSummary
        nutrition={daySummary.nutrition}
        objectives={{ ...objectives, protein: "0" }}
        isLoading={false}
      />,
    );

    expect(screen.getByText("macronutrients.goal_missing")).toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")).toHaveLength(2);
  });

  it("shows loading and missing goal messages when data is unavailable", () => {
    const { rerender } = render(
      <MacroNutrientSummary nutrition={undefined} objectives={undefined} isLoading />,
    );

    expect(screen.getByText("macronutrients.loading")).toBeInTheDocument();

    rerender(
      <MacroNutrientSummary nutrition={undefined} objectives={undefined} isLoading={false} />,
    );
    expect(screen.getByText("macronutrients.goal_missing")).toBeInTheDocument();
  });
});
