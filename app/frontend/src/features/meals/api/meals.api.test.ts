import { beforeEach, describe, expect, it, vi } from "vitest";

import { http } from "@/shared/api/http";

import { meal } from "../meal.fixtures";
import { createMeal, deleteMeal, getMeal, getMeals, patchMeal } from "./meals.api";
import type { MealCreateApiRequest } from "./meals.types";

vi.mock("@/shared/api/http", () => ({ http: vi.fn() }));

beforeEach(() => {
  vi.mocked(http).mockReset();
});

describe("meals API", () => {
  it("gets meals with the requested filters", async () => {
    const response = { items: [meal], page: 2, per_page: 10, total: 11 };
    vi.mocked(http).mockResolvedValue(response);

    await expect(
      getMeals({ page: 2, per_page: 10, from_date: "2026-09-01", to_date: "2026-09-25" }),
    ).resolves.toEqual(response);
    expect(http).toHaveBeenCalledWith(
      "/api/v1/meals?page=2&per_page=10&from_date=2026-09-01&to_date=2026-09-25",
    );
  });

  it("gets a meal by id", async () => {
    vi.mocked(http).mockResolvedValue(meal);

    await expect(getMeal(3)).resolves.toEqual(meal);
    expect(http).toHaveBeenCalledWith("/api/v1/meals/3");
  });

  it("creates a meal", async () => {
    const data: MealCreateApiRequest = {
      food_id: 7,
      quantity: 150,
      meal_date: "2026-09-25",
      meal_type: "lunch",
    };
    vi.mocked(http).mockResolvedValue(meal);

    await expect(createMeal(data)).resolves.toEqual(meal);
    expect(http).toHaveBeenCalledWith("/api/v1/meals", { method: "POST", body: data });
  });

  it("patches only the supplied meal fields", async () => {
    const updated = { ...meal, consumed: true };
    vi.mocked(http).mockResolvedValue(updated);

    await expect(patchMeal({ mealId: 3, data: { consumed: true } })).resolves.toEqual(updated);
    expect(http).toHaveBeenCalledWith("/api/v1/meals/3", {
      method: "PATCH",
      body: { consumed: true },
    });
  });

  it("deletes a meal", async () => {
    vi.mocked(http).mockResolvedValue(undefined);

    await expect(deleteMeal(3)).resolves.toBeUndefined();
    expect(http).toHaveBeenCalledWith("/api/v1/meals/3", { method: "DELETE" });
  });
});
