import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateMeal } from "@/features/meals/hooks/useCreateMeal";
import type { MealCreateApiRequest, MealApiResponse } from "@/features/meals/api/meals.types";

import { food } from "../food.fixtures";
import { useDeleteFood } from "../hooks/useDeleteFood";
import { useFoods } from "../hooks/useFoods";
import { FoodList } from "./FoodList";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { name?: string }) =>
      options?.name ? `${key}: ${options.name}` : key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));
vi.mock("../hooks/useFoods", () => ({ useFoods: vi.fn() }));
vi.mock("../hooks/useDeleteFood", () => ({ useDeleteFood: vi.fn() }));
vi.mock("@/features/meals/hooks/useCreateMeal", () => ({ useCreateMeal: vi.fn() }));

const deleteFood = vi.fn<(foodId: number) => Promise<void>>().mockResolvedValue(undefined);
const createMeal = vi.fn(async (data: MealCreateApiRequest): Promise<MealApiResponse> => ({
  id: 1,
  food_id: data.food_id,
  quantity: data.quantity,
  meal_date: data.meal_date,
  meal_type: data.meal_type,
  consumed: false,
}));

beforeEach(() => {
  deleteFood.mockClear();
  createMeal.mockClear();
  vi.mocked(useFoods).mockReset();
  vi.mocked(useFoods).mockReturnValue({
    foods: [food],
    pagination: null,
    error: undefined,
    isError: false,
    isLoading: false,
  });
  vi.mocked(useDeleteFood).mockReturnValue({ deleteFood, error: undefined, isDeleting: false });
  vi.mocked(useCreateMeal).mockReturnValue({ createMeal, error: undefined, isCreating: false });
});

describe("FoodList", () => {
  it("shows a loading message while foods are loading", () => {
    vi.mocked(useFoods).mockReturnValue({
      foods: [],
      pagination: null,
      error: undefined,
      isError: false,
      isLoading: true,
    });

    render(<FoodList onEdit={vi.fn()} />);

    expect(screen.getByText("list.loading")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "list.title" })).toHaveAttribute("aria-busy", "true");
  });

  it("shows an empty message when no foods are available", () => {
    vi.mocked(useFoods).mockReturnValue({
      foods: [],
      pagination: null,
      error: undefined,
      isError: false,
      isLoading: false,
    });

    render(<FoodList onEdit={vi.fn()} />);

    expect(screen.getByText("list.empty")).toBeInTheDocument();
  });

  it("shows a request error", () => {
    vi.mocked(useFoods).mockReturnValue({
      foods: [],
      pagination: null,
      error: new Error("Request failed"),
      isError: true,
      isLoading: false,
    });

    render(<FoodList onEdit={vi.fn()} />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("shows food details", () => {
    render(<FoodList onEdit={vi.fn()} />);

    expect(screen.getByRole("heading", { name: food.name })).toBeInTheDocument();
    expect(screen.getByText("list.kcal:").nextElementSibling).toHaveTextContent("389 kcal");
  });

  it("forwards editing of the selected food", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<FoodList onEdit={onEdit} />);

    await user.click(screen.getByRole("button", { name: "actions.edit" }));
    expect(onEdit).toHaveBeenCalledWith(food);
  });

  it("deletes only after confirmation", async () => {
    const user = userEvent.setup();
    render(<FoodList onEdit={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "actions.delete" }));
    const dialog = screen.getByRole("dialog", { name: "delete_confirmation.title" });
    expect(dialog).toHaveAccessibleDescription(`delete.confirmation: ${food.name}`);
    expect(deleteFood).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "actions.cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteFood).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "actions.delete" }));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "actions.delete" }),
    );
    expect(deleteFood).toHaveBeenCalledExactlyOnceWith(food.id);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("updates filters and resets the page when sorting changes", async () => {
    const user = userEvent.setup();
    vi.mocked(useFoods).mockReturnValue({
      foods: [food],
      pagination: { page: 1, perPage: 10, total: 20 },
      error: undefined,
      isError: false,
      isLoading: false,
    });
    render(<FoodList onEdit={vi.fn()} />);

    expect(screen.getByRole("combobox", { name: "list.sort_label" })).toHaveValue("name");
    expect(screen.getByRole("combobox", { name: "list.direction_label" })).toHaveValue("asc");
    expect(useFoods).toHaveBeenLastCalledWith({ page: 1, sort_by: "name", direction: "asc" });

    await user.click(screen.getByRole("button", { name: "pagination.next" }));
    expect(useFoods).toHaveBeenLastCalledWith({
      page: 2,
      sort_by: "name",
      direction: "asc",
    });

    await user.selectOptions(screen.getByRole("combobox", { name: "list.sort_label" }), "kcal");
    expect(useFoods).toHaveBeenLastCalledWith({ page: 1, sort_by: "kcal", direction: "asc" });

    await user.selectOptions(
      screen.getByRole("combobox", { name: "list.direction_label" }),
      "desc",
    );
    expect(useFoods).toHaveBeenLastCalledWith({ page: 1, sort_by: "kcal", direction: "desc" });

    await user.click(screen.getByRole("button", { name: "pagination.next" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "list.sort_label" }), "name");
    expect(useFoods).toHaveBeenLastCalledWith({ page: 1, sort_by: "name", direction: "desc" });
  });

  it("passes the trimmed search name and removes the filter when cleared", async () => {
    const user = userEvent.setup();
    render(<FoodList onEdit={vi.fn()} />);
    const search = screen.getByRole("searchbox", { name: "list.search_label" });

    await user.type(search, "  rice  ");

    await waitFor(() =>
      expect(useFoods).toHaveBeenLastCalledWith({
        name: "rice",
        page: 1,
        sort_by: "name",
        direction: "asc",
      }),
    );

    await user.clear(search);

    await waitFor(() =>
      expect(useFoods).toHaveBeenLastCalledWith({
        name: undefined,
        page: 1,
        sort_by: "name",
        direction: "asc",
      }),
    );
  });

  it("resets the page and preserves sorting when searching", async () => {
    const user = userEvent.setup();
    vi.mocked(useFoods).mockReturnValue({
      foods: [food],
      pagination: { page: 1, perPage: 10, total: 20 },
      error: undefined,
      isError: false,
      isLoading: false,
    });
    render(<FoodList onEdit={vi.fn()} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "list.sort_label" }), "kcal");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "list.direction_label" }),
      "desc",
    );
    await user.click(screen.getByRole("button", { name: "pagination.next" }));
    expect(useFoods).toHaveBeenLastCalledWith({
      name: undefined,
      page: 2,
      sort_by: "kcal",
      direction: "desc",
    });

    await user.type(screen.getByRole("searchbox", { name: "list.search_label" }), "rice");

    await waitFor(() =>
      expect(useFoods).toHaveBeenLastCalledWith({
        name: "rice",
        page: 1,
        sort_by: "kcal",
        direction: "desc",
      }),
    );
  });

  it("shows a no-results message for an empty search result", async () => {
    const user = userEvent.setup();
    vi.mocked(useFoods).mockReturnValue({
      foods: [],
      pagination: null,
      error: undefined,
      isError: false,
      isLoading: false,
    });
    render(<FoodList onEdit={vi.fn()} />);

    await user.type(screen.getByRole("searchbox", { name: "list.search_label" }), "rice");

    expect(await screen.findByText("list.no_results")).toBeInTheDocument();
    expect(screen.queryByText("list.empty")).not.toBeInTheDocument();
  });

  it("opens the meal tracker and submits its values", async () => {
    const user = userEvent.setup();
    render(<FoodList onEdit={vi.fn()} />);

    const trackerButton = screen.getByRole("button", { name: `list.track_food: ${food.name}` });
    expect(trackerButton).toHaveAttribute("aria-expanded", "false");
    await user.click(trackerButton);
    expect(trackerButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.change(screen.getByLabelText("tracker.date_label"), {
      target: { value: "2026-09-25" },
    });
    const quantity = screen.getByRole("spinbutton", { name: /tracker\.quantity_label/ });
    await user.clear(quantity);
    await user.type(quantity, "150");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "tracker.meal_type_label" }),
      "lunch",
    );
    await user.click(screen.getByRole("button", { name: "tracker.submit" }));

    expect(createMeal).toHaveBeenCalledWith({
      food_id: food.id,
      quantity: 150,
      meal_date: "2026-09-25",
      meal_type: "lunch",
    });
    expect(await screen.findByRole("status")).toHaveTextContent("tracker.saved");
  });
});
