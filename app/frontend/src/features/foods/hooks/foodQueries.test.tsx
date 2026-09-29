import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getFood, getFoods } from "../api/foods.api";
import { food } from "../food.fixtures";
import { useFood } from "./useFood";
import { useFoods } from "./useFoods";

vi.mock("../api/foods.api", () => ({ getFood: vi.fn(), getFoods: vi.fn() }));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      {children}
    </SWRConfig>
  );
}

beforeEach(() => {
  vi.mocked(getFood).mockReset();
  vi.mocked(getFoods).mockReset();
});

describe("useFood", () => {
  it("does not fetch when the food id is null", () => {
    const { result } = renderHook(() => useFood(null), { wrapper });

    expect(result.current).toEqual({
      food: undefined,
      error: undefined,
      isError: false,
      isLoading: false,
    });
    expect(getFood).not.toHaveBeenCalled();
  });

  it("reports loading while the request is pending", () => {
    vi.mocked(getFood).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useFood(7), { wrapper });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.food).toBeUndefined();
    expect(result.current.isError).toBe(false);
  });

  it("returns the food after loading it", async () => {
    vi.mocked(getFood).mockResolvedValue(food);

    const { result } = renderHook(() => useFood(7), { wrapper });

    await waitFor(() => expect(result.current.food).toEqual(food));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
    expect(getFood).toHaveBeenCalledWith(7);
  });

  it("exposes a failed request as an error", async () => {
    const error = new Error("Request failed");
    vi.mocked(getFood).mockRejectedValue(error);

    const { result } = renderHook(() => useFood(7), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.food).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });
});

describe("useFoods", () => {
  it("loads foods and maps pagination", async () => {
    const filters = { page: 2, per_page: 10 };
    vi.mocked(getFoods).mockResolvedValue({ items: [food], page: 2, per_page: 10, total: 11 });

    const { result } = renderHook(() => useFoods(filters), { wrapper });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.foods).toEqual([food]));
    expect(result.current.pagination).toEqual({ page: 2, perPage: 10, total: 11 });
    expect(result.current.isError).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(getFoods).toHaveBeenCalledWith(filters);
  });

  it("exposes errors and empty values when loading fails", async () => {
    const error = new Error("Request failed");
    vi.mocked(getFoods).mockRejectedValue(error);

    const { result } = renderHook(() => useFoods(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.foods).toEqual([]);
    expect(result.current.pagination).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });
});
