import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteMeal } from "@/features/meals/hooks/useDeleteMeal";
import { usePatchMeal } from "@/features/meals/hooks/usePatchMeal";
import type { MealApiResponse, MealUpdateMutation } from "@/features/meals/api/meals.types";
import { meal } from "@/features/meals/meal.fixtures";

import { dayMeal } from "../day.fixtures";
import { DailyMealsSummary } from "./DailyMealsSummary";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));
vi.mock("@/features/meals/hooks/useDeleteMeal", () => ({ useDeleteMeal: vi.fn() }));
vi.mock("@/features/meals/hooks/usePatchMeal", () => ({ usePatchMeal: vi.fn() }));

const deleteMeal = vi.fn<(mealId: number) => Promise<void>>().mockResolvedValue(undefined);
const patchMeal = vi.fn<(data: MealUpdateMutation) => Promise<MealApiResponse>>();

beforeEach(() => {
  deleteMeal.mockClear();
  patchMeal.mockReset();
  patchMeal.mockResolvedValue(meal);
  vi.mocked(useDeleteMeal).mockReturnValue({ deleteMeal, error: undefined, isDeleting: false });
  vi.mocked(usePatchMeal).mockReturnValue({ patchMeal, error: undefined, isPatching: false });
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

  it("deletes the selected meal only after confirmation", async () => {
    const user = userEvent.setup();
    const otherMeal = {
      ...dayMeal,
      id: 4,
      quantity: 300,
      food: { ...dayMeal.food, name: "Rice" },
    };
    render(<DailyMealsSummary meals={[dayMeal, otherMeal]} isLoading={false} />);
    const [, secondCard] = screen.getAllByRole("article");
    const remove = within(secondCard).getByRole("button", { name: "actions.delete" });

    await user.click(remove);
    const dialog = screen.getByRole("dialog", { name: "delete_confirmation.title" });
    expect(dialog).toHaveAccessibleDescription("meals.delete_confirmation");
    expect(deleteMeal).not.toHaveBeenCalled();
    expect(patchMeal).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "actions.cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteMeal).not.toHaveBeenCalled();

    await user.click(remove);
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "actions.delete" }),
    );
    expect(deleteMeal).toHaveBeenCalledExactlyOnceWith(otherMeal.id);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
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

  it.each(["actions.cancel", "actions.edit"])(
    "closes with %s and restores recorded values when reopened",
    async (closeAction) => {
      const user = userEvent.setup();
      render(<DailyMealsSummary meals={[dayMeal]} isLoading={false} />);

      const edit = screen.getByRole("button", { name: "actions.edit" });
      const editor = document.getElementById(edit.getAttribute("aria-controls")!);
      const remove = screen.getByRole("button", { name: "actions.delete" });
      expect(edit).toHaveAttribute("aria-expanded", "false");
      expect(editor).toHaveAttribute("inert");

      await user.click(edit);
      expect(edit).toHaveAttribute("aria-expanded", "true");
      expect(editor).not.toHaveAttribute("inert");
      expect(edit).toBeEnabled();
      expect(remove).toBeEnabled();
      const quantity = screen.getByRole("spinbutton", { name: /edit\.quantity_label/ });
      expect(quantity).toHaveValue(dayMeal.quantity);
      expect(screen.getByRole("combobox", { name: "edit.meal_type_label" })).toHaveValue(
        dayMeal.meal_type,
      );

      await user.clear(quantity);
      await user.type(quantity, "250");
      await user.selectOptions(
        screen.getByRole("combobox", { name: "edit.meal_type_label" }),
        "dinner",
      );
      await user.click(screen.getByRole("button", { name: closeAction }));

      expect(edit).toHaveAttribute("aria-expanded", "false");
      expect(editor).toHaveAttribute("inert");
      expect(remove).toBeEnabled();
      expect(patchMeal).not.toHaveBeenCalled();

      await user.click(edit);
      expect(screen.getByRole("spinbutton", { name: /edit\.quantity_label/ })).toHaveValue(
        dayMeal.quantity,
      );
      expect(screen.getByRole("combobox", { name: "edit.meal_type_label" })).toHaveValue(
        dayMeal.meal_type,
      );
    },
  );

  it("edits the selected meal and closes its editor after saving", async () => {
    const user = userEvent.setup();
    const otherMeal = {
      ...dayMeal,
      id: 4,
      quantity: 300,
      food: { ...dayMeal.food, name: "Rice" },
    };
    render(<DailyMealsSummary meals={[dayMeal, otherMeal]} isLoading={false} />);
    const [firstCard, secondCard] = screen.getAllByRole("article");
    const edit = within(secondCard).getByRole("button", { name: "actions.edit" });

    await user.click(edit);
    expect(within(firstCard).getByRole("button", { name: "actions.edit" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    const quantity = within(secondCard).getByRole("spinbutton", {
      name: /edit\.quantity_label/,
    });
    expect(quantity).toHaveValue(otherMeal.quantity);
    await user.clear(quantity);
    await user.type(quantity, "400");
    await user.click(within(secondCard).getByRole("button", { name: "actions.save" }));

    expect(patchMeal).toHaveBeenCalledExactlyOnceWith({
      mealId: otherMeal.id,
      data: { quantity: 400, meal_type: otherMeal.meal_type },
    });
    await waitFor(() => expect(edit).toHaveAttribute("aria-expanded", "false"));
  });
});
