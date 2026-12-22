import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { food } from "../food.fixtures";
import { useCreateFood } from "./useCreateFood";
import { useDeleteFood } from "./useDeleteFood";
import { usePatchFood } from "./usePatchFood";

const trigger = vi.fn<(arg: unknown) => Promise<unknown>>(() => Promise.resolve());
const mutate = vi.fn<(matches: (key: unknown) => boolean) => Promise<void>>(() =>
  Promise.resolve(),
);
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

describe("food mutation hooks", () => {
  it("creates a food and invalidates food cache entries", async () => {
    trigger.mockResolvedValue(food);
    const { result } = renderHook(() => useCreateFood());
    const data = { name: "Oats", kcal: 389, protein: 16.9, carbs: 66.3, fat: 6.9 };

    await expect(result.current.createFood(data)).resolves.toEqual(food);
    expect(trigger).toHaveBeenCalledWith(data);
    expect(mutate).toHaveBeenCalledOnce();
    const matches = mutate.mock.calls[0][0];
    expect(matches("/api/v1/foods?page=1")).toBe(true);
    expect(matches("/api/v1/days/2026-09-25")).toBe(false);
  });

  it("patches a food and invalidates food and day cache entries", async () => {
    trigger.mockResolvedValue({ ...food, name: "Rolled oats" });
    const { result } = renderHook(() => usePatchFood());
    const change = { foodId: 7, data: { name: "Rolled oats" } };

    await expect(result.current.patchFood(change)).resolves.toEqual({
      ...food,
      name: "Rolled oats",
    });
    expect(trigger).toHaveBeenCalledWith(change);
    expect(mutate).toHaveBeenCalledTimes(2);
    const results = mutate.mock.calls.map(([matches]) => [
      matches("/api/v1/foods/7"),
      matches("/api/v1/days/2026-09-25/meals"),
    ]);

    expect(results).toHaveLength(2);
    expect(results).toEqual(
      expect.arrayContaining([
        [true, false], // foods filter
        [false, true], // days filter
      ]),
    );
  });

  it("deletes a food and invalidates food and day cache entries", async () => {
    trigger.mockResolvedValue(undefined);
    const { result } = renderHook(() => useDeleteFood());

    await expect(result.current.deleteFood(7)).resolves.toBeUndefined();
    expect(trigger).toHaveBeenCalledWith(7);
    expect(mutate).toHaveBeenCalledTimes(2);
    const results = mutate.mock.calls.map(([matches]) => [
      matches("/api/v1/foods/7"),
      matches("/api/v1/days/2026-09-25/meals"),
    ]);

    expect(results).toEqual(
      expect.arrayContaining([
        [true, false],
        [false, true],
      ]),
    );
  });

  it("does not invalidate caches when a mutation fails", async () => {
    const error = new Error("Request failed");
    trigger.mockRejectedValue(error);
    const { result } = renderHook(() => useCreateFood());

    await expect(
      result.current.createFood({ name: "Oats", kcal: 389, protein: 16.9, carbs: 66.3, fat: 6.9 }),
    ).rejects.toBe(error);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("exposes mutation state", () => {
    const error = new Error("Request failed");
    mockError = error;
    mockIsMutating = true;

    expect(renderHook(() => useCreateFood()).result.current).toMatchObject({
      error,
      isCreating: true,
    });
    expect(renderHook(() => usePatchFood()).result.current).toMatchObject({
      error,
      isPatching: true,
    });
    expect(renderHook(() => useDeleteFood()).result.current).toMatchObject({
      error,
      isDeleting: true,
    });
  });
});
