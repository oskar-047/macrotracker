import { beforeEach, describe, expect, it, vi } from "vitest";

import { http } from "@/shared/api/http";

import { food } from "../food.fixtures";
import { createFood, deleteFood, getFood, getFoods, patchFood } from "./foods.api";
import type { FoodCreateApiRequest } from "./foods.types";

vi.mock("@/shared/api/http", () => ({ http: vi.fn() }));

beforeEach(() => {
  vi.mocked(http).mockReset();
});

describe("foods API", () => {
  it("gets the food list with its filters", async () => {
    const list = { items: [food], page: 2, per_page: 10, total: 1 };
    vi.mocked(http).mockResolvedValue(list);

    await expect(
      getFoods({
        page: 2,
        per_page: 10,
        sort_by: "kcal",
        direction: "desc",
        include_deleted: true,
      }),
    ).resolves.toEqual(list);
    expect(http).toHaveBeenCalledWith(
      "/api/v1/foods?page=2&per_page=10&sort_by=kcal&direction=desc&include_deleted=true",
    );
  });

  it("gets a food by id", async () => {
    vi.mocked(http).mockResolvedValue(food);

    await expect(getFood(7)).resolves.toEqual(food);
    expect(http).toHaveBeenCalledWith("/api/v1/foods/7");
  });

  it("creates a food", async () => {
    const data: FoodCreateApiRequest = {
      name: "Oats",
      kcal: 389,
      protein: 16.9,
      carbs: 66.3,
      fat: 6.9,
    };
    vi.mocked(http).mockResolvedValue(food);

    await expect(createFood(data)).resolves.toEqual(food);
    expect(http).toHaveBeenCalledWith("/api/v1/foods", { method: "POST", body: data });
  });

  it("patches the requested food with only the supplied fields", async () => {
    const updatedFood = { ...food, name: "Rolled oats" };
    vi.mocked(http).mockResolvedValue(updatedFood);

    await expect(patchFood({ foodId: 7, data: { name: "Rolled oats" } })).resolves.toEqual(
      updatedFood,
    );
    expect(http).toHaveBeenCalledWith("/api/v1/foods/7", {
      method: "PATCH",
      body: { name: "Rolled oats" },
    });
  });

  it("deletes a food", async () => {
    vi.mocked(http).mockResolvedValue(undefined);

    await expect(deleteFood(7)).resolves.toBeUndefined();
    expect(http).toHaveBeenCalledWith("/api/v1/foods/7", { method: "DELETE" });
  });
});
