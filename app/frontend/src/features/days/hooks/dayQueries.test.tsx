import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getDayMeals, getDaySummaries, getDaySummary } from "../api/days.api";
import { dayMeal, daySummary } from "../day.fixtures";
import { useDayMeals } from "./useDayMeals";
import { useDaySummaries } from "./useDaySummaries";
import { useDaySummary } from "./useDaySummary";

vi.mock("../api/days.api", () => ({
  getDayMeals: vi.fn(),
  getDaySummaries: vi.fn(),
  getDaySummary: vi.fn(),
}));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      {children}
    </SWRConfig>
  );
}

beforeEach(() => {
  vi.mocked(getDayMeals).mockReset();
  vi.mocked(getDaySummaries).mockReset();
  vi.mocked(getDaySummary).mockReset();
});

describe("day query hooks", () => {
  it("reports loading while day meals are pending", () => {
    vi.mocked(getDayMeals).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useDayMeals("2026-09-25"), { wrapper });

    expect(result.current.meals).toEqual([]);
    expect(result.current.isLoading).toBe(true);
  });

  it("loads meals for the selected date", async () => {
    vi.mocked(getDayMeals).mockResolvedValue({ date: "2026-09-25", items: [dayMeal] });

    const { result } = renderHook(() => useDayMeals("2026-09-25"), { wrapper });

    await waitFor(() => expect(result.current.meals).toEqual([dayMeal]));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
    expect(getDayMeals).toHaveBeenCalledWith("2026-09-25");
  });

  it("exposes a meal request failure with an empty list", async () => {
    const error = new Error("Request failed");
    vi.mocked(getDayMeals).mockRejectedValue(error);

    const { result } = renderHook(() => useDayMeals("2026-09-25"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.meals).toEqual([]);
  });

  it("loads the summary for the selected date", async () => {
    vi.mocked(getDaySummary).mockResolvedValue(daySummary);

    const { result } = renderHook(() => useDaySummary("2026-09-25"), { wrapper });

    await waitFor(() => expect(result.current.summary).toEqual(daySummary));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
    expect(getDaySummary).toHaveBeenCalledWith("2026-09-25");
  });

  it("exposes a summary request failure", async () => {
    const error = new Error("Request failed");
    vi.mocked(getDaySummary).mockRejectedValue(error);

    const { result } = renderHook(() => useDaySummary("2026-09-25"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.summary).toBeUndefined();
  });

  it("loads summaries for the requested date range", async () => {
    vi.mocked(getDaySummaries).mockResolvedValue({ items: [daySummary] });

    const { result } = renderHook(() => useDaySummaries("2026-09-01", "2026-09-25"), { wrapper });

    await waitFor(() => expect(result.current.summaries).toEqual([daySummary]));
    expect(result.current.isLoading).toBe(false);
    expect(getDaySummaries).toHaveBeenCalledWith({
      from_date: "2026-09-01",
      to_date: "2026-09-25",
    });
  });

  it("exposes a date range request failure with an empty list", async () => {
    const error = new Error("Request failed");
    vi.mocked(getDaySummaries).mockRejectedValue(error);

    const { result } = renderHook(() => useDaySummaries("2026-09-01", "2026-09-25"), { wrapper });

    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current.summaries).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });
});
