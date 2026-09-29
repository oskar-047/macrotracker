import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DailyCalorieSummary } from "./DailyCalorieSummary";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { progress?: number }) =>
      options?.progress === undefined ? key : `${key}: ${options.progress}`,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));

describe("DailyCalorieSummary", () => {
  it("shows consumed, objective and remaining calories", () => {
    render(<DailyCalorieSummary consumedKcal="1200" objectiveKcal="2000" isLoading={false} />);

    const ring = screen.getByRole("img", { name: "calories.progress_label" });
    expect(ring).toBeInTheDocument();
    expect(screen.getByText("1,200")).toBeInTheDocument();
    expect(ring).toHaveTextContent("/ 2,000 kcal");
    expect(
      screen.getByRole("heading", { name: "calories.objective_progress: 60" }),
    ).toBeInTheDocument();
    expect(screen.getByText("calories.remaining_label")).toBeInTheDocument();
    expect(screen.getByText("800")).toBeInTheDocument();
  });

  it("shows the overage when the objective is exceeded", () => {
    render(<DailyCalorieSummary consumedKcal="2500" objectiveKcal="2000" isLoading={false} />);

    expect(
      screen.getByRole("heading", { name: "calories.objective_progress: 100" }),
    ).toBeInTheDocument();
    expect(screen.getByText("calories.overage_label")).toBeInTheDocument();
    expect(screen.getByText("500")).toBeInTheDocument();
  });

  it("shows a loading message before a usable objective is available", () => {
    render(<DailyCalorieSummary consumedKcal={undefined} objectiveKcal={undefined} isLoading />);

    expect(screen.getByText("calories.loading")).toBeInTheDocument();
  });

  it("shows the missing objective message when loading has ended", () => {
    render(<DailyCalorieSummary consumedKcal="1200" objectiveKcal="0" isLoading={false} />);

    expect(screen.getByText("calories.goal_missing")).toBeInTheDocument();
  });
});
