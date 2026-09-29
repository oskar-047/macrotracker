import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteWeight } from "./useDeleteWeight";
import { useUpsertWeight } from "./useUpsertWeight";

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

describe("weight mutation hooks", () => {
  it("upserts a weight and invalidates weight cache entries", async () => {
    const data = { date: "2026-09-25", weight: 80.5 };
    const weight = { id: 7, date: data.date, weight: "80.5" };
    trigger.mockResolvedValue(weight);
    const { result } = renderHook(() => useUpsertWeight());

    await expect(result.current.upsertWeight(data)).resolves.toEqual(weight);
    expect(trigger).toHaveBeenCalledWith(data);
    expect(mutate).toHaveBeenCalledOnce();
    const matches = mutate.mock.calls[0][0];
    expect(matches("/api/v1/weights")).toBe(true);
    expect(matches("/api/v1/weights?page=1")).toBe(true);
    expect(matches("/api/v1/weights/7")).toBe(true);
    expect(matches("/api/v1/weights/statistics-cache/2026-09-01/2026-09-25")).toBe(true);
    expect(matches("/api/v1/days/2026-09-25/summary")).toBe(false);
  });

  it("deletes a weight and invalidates weight cache entries", async () => {
    trigger.mockResolvedValue(undefined);
    const { result } = renderHook(() => useDeleteWeight());

    await expect(result.current.deleteWeight(7)).resolves.toBeUndefined();
    expect(trigger).toHaveBeenCalledWith(7);
    expect(mutate).toHaveBeenCalledOnce();
    const matches = mutate.mock.calls[0][0];
    expect(matches("/api/v1/weights")).toBe(true);
    expect(matches("/api/v1/weights/7")).toBe(true);
    expect(matches("/api/v1/weights/statistics-cache/2026-09-01/2026-09-25")).toBe(true);
    expect(matches("/api/v1/days/2026-09-25/summary")).toBe(false);
  });

  it("does not invalidate caches when a mutation fails", async () => {
    const error = new Error("Request failed");
    trigger.mockRejectedValue(error);
    const upsert = renderHook(() => useUpsertWeight());
    const remove = renderHook(() => useDeleteWeight());

    await expect(
      upsert.result.current.upsertWeight({ date: "2026-09-25", weight: 80.5 }),
    ).rejects.toBe(error);
    await expect(remove.result.current.deleteWeight(7)).rejects.toBe(error);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("exposes mutation errors", () => {
    const error = new Error("Request failed");
    mockError = error;

    expect(renderHook(() => useUpsertWeight()).result.current).toMatchObject({
      error,
      isUpserting: false,
    });
    expect(renderHook(() => useDeleteWeight()).result.current).toMatchObject({
      error,
      isDeleting: false,
    });
  });

  it("exposes pending mutation state", () => {
    mockIsMutating = true;

    expect(renderHook(() => useUpsertWeight()).result.current).toMatchObject({
      error: undefined,
      isUpserting: true,
    });
    expect(renderHook(() => useDeleteWeight()).result.current).toMatchObject({
      error: undefined,
      isDeleting: true,
    });
  });
});
