import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getDayMeals } from "@/features/days/api/days.api";
import { dayMeal } from "@/features/days/day.fixtures";
import { useDayMeals } from "@/features/days/hooks/useDayMeals";

import { patchMeal } from "../api/meals.api";
import type { MealApiResponse } from "../api/meals.types";
import { meal } from "../meal.fixtures";
import { usePatchMeal } from "./usePatchMeal";

vi.mock("@/features/days/api/days.api", () => ({ getDayMeals: vi.fn() }));
vi.mock("../api/meals.api", () => ({ patchMeal: vi.fn() }));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      {children}
    </SWRConfig>
  );
}

function renderMealHooks() {
  return renderHook(
    () => ({
      day: useDayMeals(dayMeal.meal_date),
      mutation: usePatchMeal(dayMeal.meal_date),
    }),
    { wrapper },
  );
}

beforeEach(() => {
  vi.mocked(getDayMeals).mockReset();
  vi.mocked(patchMeal).mockReset();
  vi.mocked(getDayMeals).mockResolvedValue({
    date: dayMeal.meal_date,
    items: [dayMeal],
  });
});

describe("optimistic meal updates", () => {
  it("updates consumed before the patch request completes", async () => {
    let resolveRequest!: (value: MealApiResponse) => void;
    vi.mocked(patchMeal).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const { result } = renderMealHooks();
    await waitFor(() => expect(result.current.day.meals).toEqual([dayMeal]));

    let completion!: Promise<MealApiResponse>;
    act(() => {
      completion = result.current.mutation.patchMeal({
        mealId: dayMeal.id,
        data: { consumed: true },
      });
    });

    await waitFor(() => expect(result.current.day.meals).toEqual([{ ...dayMeal, consumed: true }]));

    vi.mocked(getDayMeals).mockResolvedValue({
      date: dayMeal.meal_date,
      items: [{ ...dayMeal, consumed: true }],
    });
    await act(async () => {
      resolveRequest({ ...meal, consumed: true });
      await completion;
    });
    expect(result.current.day.meals).toEqual([{ ...dayMeal, consumed: true }]);
  });

  it("restores the previous consumed state when the patch request fails", async () => {
    let rejectRequest!: (error: Error) => void;
    vi.mocked(patchMeal).mockReturnValue(
      new Promise((_, reject) => {
        rejectRequest = reject;
      }),
    );
    const { result } = renderMealHooks();
    await waitFor(() => expect(result.current.day.meals).toEqual([dayMeal]));

    let completion!: Promise<unknown>;
    act(() => {
      completion = result.current.mutation
        .patchMeal({ mealId: dayMeal.id, data: { consumed: true } })
        .catch((error: unknown) => error);
    });

    await waitFor(() => expect(result.current.day.meals).toEqual([{ ...dayMeal, consumed: true }]));

    const error = new Error("Request failed");
    await act(async () => {
      rejectRequest(error);
      await expect(completion).resolves.toBe(error);
    });
    expect(result.current.day.meals).toEqual([dayMeal]);
  });
});
