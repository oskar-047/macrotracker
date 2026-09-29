import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { meal } from "../meal.fixtures";
import { useCreateMeal } from "./useCreateMeal";
import { useDeleteMeal } from "./useDeleteMeal";
import { usePatchMeal } from "./usePatchMeal";

const trigger = vi.fn<(arg: unknown) => Promise<unknown>>();
const mutate = vi.fn<(matches: (key: unknown) => boolean) => Promise<void>>();
let mockError: Error | undefined;
let mockIsMutating = false;

vi.mock("swr", () => ({ useSWRConfig: () => ({ mutate }) }));
vi.mock("swr/mutation", () => ({
  default: () => ({ trigger, error: mockError, isMutating: mockIsMutating }),
}));

beforeEach(() => {
  trigger.mockReset();
  mutate.mockReset();
  mutate.mockResolvedValue(undefined);
  mockError = undefined;
  mockIsMutating = false;
});

describe("meal mutation hooks", () => {
  it("creates a meal and invalidates meal and day entries", async () => {
    trigger.mockResolvedValue(meal);
    const { result } = renderHook(() => useCreateMeal());
    const data = {
      food_id: 7,
      quantity: 150,
      meal_date: "2026-09-25",
      meal_type: "lunch" as const,
    };

    await expect(result.current.createMeal(data)).resolves.toEqual(meal);
    expect(trigger).toHaveBeenCalledWith(data);
    expect(mutate).toHaveBeenCalledTimes(2);
    const matches = mutate.mock.calls.map(([filter]) => [
      filter("/api/v1/meals"),
      filter("/api/v1/meals/3"),
      filter("/api/v1/days/2026-09-25/meals"),
    ]);
    expect(matches).toEqual(
      expect.arrayContaining([
        [true, true, false],
        [false, false, true],
      ]),
    );
  });

  it("patches a meal and invalidates meal and day entries", async () => {
    const updated = { ...meal, consumed: true };
    trigger.mockResolvedValue(updated);
    const { result } = renderHook(() => usePatchMeal());
    const change = { mealId: 3, data: { consumed: true } };

    await expect(result.current.patchMeal(change)).resolves.toEqual(updated);
    expect(trigger).toHaveBeenCalledWith(change);
    expect(mutate).toHaveBeenCalledTimes(2);
    const matches = mutate.mock.calls.map(([filter]) => [
      filter("/api/v1/meals"),
      filter("/api/v1/meals/3"),
      filter("/api/v1/days/2026-09-25/meals"),
    ]);
    expect(matches).toEqual(
      expect.arrayContaining([
        [true, true, false],
        [false, false, true],
      ]),
    );
  });

  it("deletes a meal and invalidates meal and day entries", async () => {
    trigger.mockResolvedValue(undefined);
    const { result } = renderHook(() => useDeleteMeal());

    await expect(result.current.deleteMeal(3)).resolves.toBeUndefined();
    expect(trigger).toHaveBeenCalledWith(3);
    expect(mutate).toHaveBeenCalledTimes(2);
    const matches = mutate.mock.calls.map(([filter]) => [
      filter("/api/v1/meals"),
      filter("/api/v1/meals/3"),
      filter("/api/v1/days/2026-09-25/meals"),
    ]);
    expect(matches).toEqual(
      expect.arrayContaining([
        [true, true, false],
        [false, false, true],
      ]),
    );
  });

  it("does not invalidate caches when creation fails", async () => {
    const error = new Error("Request failed");
    trigger.mockRejectedValue(error);
    const { result } = renderHook(() => useCreateMeal());

    await expect(
      result.current.createMeal({
        food_id: 7,
        quantity: 150,
        meal_date: "2026-09-25",
        meal_type: "lunch",
      }),
    ).rejects.toBe(error);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("exposes mutation state", () => {
    const error = new Error("Request failed");
    mockError = error;
    mockIsMutating = true;

    expect(renderHook(() => useCreateMeal()).result.current).toMatchObject({
      error,
      isCreating: true,
    });
    expect(renderHook(() => usePatchMeal()).result.current).toMatchObject({
      error,
      isPatching: true,
    });
    expect(renderHook(() => useDeleteMeal()).result.current).toMatchObject({
      error,
      isDeleting: true,
    });
  });
});
