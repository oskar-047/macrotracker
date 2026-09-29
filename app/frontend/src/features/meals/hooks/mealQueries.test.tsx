import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getMeal, getMeals } from "../api/meals.api";
import { meal } from "../meal.fixtures";
import { useMeal } from "./useMeal";
import { useMeals } from "./useMeals";

vi.mock("../api/meals.api", () => ({ getMeal: vi.fn(), getMeals: vi.fn() }));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      {children}
    </SWRConfig>
  );
}

beforeEach(() => {
  vi.mocked(getMeal).mockReset();
  vi.mocked(getMeals).mockReset();
});

describe("meal query hooks", () => {
  it("does not fetch a meal when its id is null", () => {
    const { result } = renderHook(() => useMeal(null), { wrapper });

    expect(result.current).toEqual({
      meal: undefined,
      error: undefined,
      isError: false,
      isLoading: false,
    });
    expect(getMeal).not.toHaveBeenCalled();
  });

  it("reports loading while a meal request is pending", () => {
    vi.mocked(getMeal).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useMeal(3), { wrapper });

    expect(result.current.meal).toBeUndefined();
    expect(result.current.isLoading).toBe(true);
  });

  it("loads a meal by id", async () => {
    vi.mocked(getMeal).mockResolvedValue(meal);

    const { result } = renderHook(() => useMeal(3), { wrapper });

    await waitFor(() => expect(result.current.meal).toEqual(meal));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
    expect(getMeal).toHaveBeenCalledWith(3);
  });

  it("exposes a meal request failure", async () => {
    const error = new Error("Request failed");
    vi.mocked(getMeal).mockRejectedValue(error);

    const { result } = renderHook(() => useMeal(3), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.meal).toBeUndefined();
  });

  it("loads meals and maps pagination", async () => {
    const filters = { page: 2, per_page: 10, from_date: "2026-09-01" };
    vi.mocked(getMeals).mockResolvedValue({ items: [meal], page: 2, per_page: 10, total: 11 });

    const { result } = renderHook(() => useMeals(filters), { wrapper });

    await waitFor(() => expect(result.current.meals).toEqual([meal]));
    expect(result.current.pagination).toEqual({ page: 2, perPage: 10, total: 11 });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
    expect(getMeals).toHaveBeenCalledWith(filters);
  });

  it("exposes a list request failure with empty values", async () => {
    const error = new Error("Request failed");
    vi.mocked(getMeals).mockRejectedValue(error);

    const { result } = renderHook(() => useMeals(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.meals).toEqual([]);
    expect(result.current.pagination).toBeNull();
  });
});
