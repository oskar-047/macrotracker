import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getWeight, getWeights } from "../api/weights.api";
import { useWeight } from "./useWeight";
import { useWeights } from "./useWeights";
import { useWeightStats } from "./useWeightStats";

vi.mock("../api/weights.api", () => ({ getWeight: vi.fn(), getWeights: vi.fn() }));

const weight = { id: 7, date: "2026-09-25", weight: "80.5" };

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      {children}
    </SWRConfig>
  );
}

beforeEach(() => {
  vi.mocked(getWeight).mockReset();
  vi.mocked(getWeights).mockReset();
});

describe("weight query hooks", () => {
  it("does not fetch a weight when the id is null", () => {
    const { result } = renderHook(() => useWeight(null), { wrapper });

    expect(result.current.weight).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
    expect(getWeight).not.toHaveBeenCalled();
  });

  it("loads a weight by id", async () => {
    vi.mocked(getWeight).mockResolvedValue(weight);

    const { result } = renderHook(() => useWeight(7), { wrapper });

    await waitFor(() => expect(result.current.weight).toEqual(weight));
    expect(result.current.isError).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(getWeight).toHaveBeenCalledWith(7);
  });

  it("exposes errors when loading a weight fails", async () => {
    const error = new Error("Request failed");
    vi.mocked(getWeight).mockRejectedValue(error);

    const { result } = renderHook(() => useWeight(7), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.weight).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });

  it("loads filtered weights and maps pagination", async () => {
    const filters = { page: 2, per_page: 10 };
    vi.mocked(getWeights).mockResolvedValue({ items: [weight], page: 2, per_page: 10, total: 11 });

    const { result } = renderHook(() => useWeights(filters), { wrapper });

    await waitFor(() => expect(result.current.weights).toEqual([weight]));
    expect(result.current.pagination).toEqual({ page: 2, perPage: 10, total: 11 });
    expect(result.current.isError).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(getWeights).toHaveBeenCalledWith(filters);
  });

  it("exposes errors with an empty weight list", async () => {
    const error = new Error("Request failed");
    vi.mocked(getWeights).mockRejectedValue(error);

    const { result } = renderHook(() => useWeights(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.weights).toEqual([]);
    expect(result.current.pagination).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("combines all statistics pages with the preceding weight", async () => {
    const firstWeight = { id: 8, date: "2026-09-02", weight: "80" };
    const secondWeight = { id: 9, date: "2026-09-03", weight: "81" };
    const previousWeight = { id: 6, date: "2026-09-01", weight: "79.5" };
    vi.mocked(getWeights).mockImplementation(async (filters = {}) => {
      if (filters.to_date === "2026-09-01") {
        return { items: [previousWeight], page: 1, per_page: 1, total: 1 };
      }
      if (filters.page === 1) {
        return { items: [firstWeight], page: 1, per_page: 100, total: 101 };
      }
      if (filters.page === 2) {
        return { items: [secondWeight], page: 2, per_page: 100, total: 101 };
      }
      throw new Error("Unexpected weight filters");
    });

    const { result } = renderHook(() => useWeightStats("2026-09-02", "2026-09-03"), { wrapper });

    await waitFor(() => expect(result.current.weights).toEqual([firstWeight, secondWeight]));
    expect(result.current.previousWeight).toEqual(previousWeight);
    expect(result.current.isLoading).toBe(false);
    expect(getWeights).toHaveBeenCalledWith({
      page: 1,
      per_page: 100,
      from_date: "2026-09-02",
      to_date: "2026-09-03",
    });
    expect(getWeights).toHaveBeenCalledWith({ page: 1, per_page: 1, to_date: "2026-09-01" });
    expect(getWeights).toHaveBeenCalledWith({
      page: 2,
      per_page: 100,
      from_date: "2026-09-02",
      to_date: "2026-09-03",
    });
  });

  it("exposes statistics request errors with empty results", async () => {
    const error = new Error("Request failed");
    vi.mocked(getWeights).mockRejectedValue(error);

    const { result } = renderHook(() => useWeightStats("2026-09-02", "2026-09-03"), { wrapper });

    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current.weights).toEqual([]);
    expect(result.current.previousWeight).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });
});
