import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteMeal } from "@/features/meals/hooks/useDeleteMeal";

import { dayMeal } from "../day.fixtures";
import { DailyMealsSummary } from "./DailyMealsSummary";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));
vi.mock("@/features/meals/hooks/useDeleteMeal", () => ({ useDeleteMeal: vi.fn() }));

const deleteMeal = vi.fn<(mealId: number) => Promise<void>>().mockResolvedValue(undefined);

beforeEach(() => {
  deleteMeal.mockClear();
  vi.mocked(useDeleteMeal).mockReturnValue({ deleteMeal, error: undefined, isDeleting: false });
});

describe("DailyMealsSummary", () => {
  it("shows loading and empty states", () => {
    const { rerender } = render(<DailyMealsSummary meals={[]} isLoading />);

    expect(screen.getByText("meals.loading")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "meals.title" })).toHaveAttribute(
      "aria-busy",
      "true",
    );

    rerender(<DailyMealsSummary meals={[]} isLoading={false} />);
    expect(screen.getByText("meals.empty_day")).toBeInTheDocument();
  });

  it("groups meals by type and shows their nutrition", () => {
    const lunch = {
      ...dayMeal,
      food: { ...dayMeal.food, name: "Oats" },
    };
    const dinner = {
      ...lunch,
      id: 4,
      meal_type: "dinner" as const,
      food: { ...lunch.food, id: 8, name: "Rice" },
    };
    render(<DailyMealsSummary meals={[dinner, lunch]} isLoading={false} />);

    expect(screen.getByRole("heading", { name: "types.lunch" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "types.dinner" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Oats" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rice" })).toBeInTheDocument();
    const kcalLabels = screen.getAllByText("meals.nutrition.kcal:");
    expect(kcalLabels).toHaveLength(2);
    for (const label of kcalLabels) {
      expect(label.nextElementSibling).toHaveTextContent("583.5 kcal");
    }
  });

  it("deletes the selected meal", async () => {
    const user = userEvent.setup();
    render(<DailyMealsSummary meals={[dayMeal]} isLoading={false} />);

    await user.click(screen.getByRole("button", { name: "actions.delete" }));

    expect(deleteMeal).toHaveBeenCalledWith(dayMeal.id);
  });

  it("shows deletion errors", () => {
    vi.mocked(useDeleteMeal).mockReturnValue({
      deleteMeal,
      error: new Error("Request failed"),
      isDeleting: false,
    });
    render(<DailyMealsSummary meals={[dayMeal]} isLoading={false} />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
