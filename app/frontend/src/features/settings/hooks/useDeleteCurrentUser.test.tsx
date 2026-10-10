import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import useSWR, { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { deleteCurrentUser } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";
import { useDeleteCurrentUser } from "./useDeleteCurrentUser";

vi.mock("../api/settings.api", () => ({ deleteCurrentUser: vi.fn() }));

const cachedData: Record<string, unknown> = {
  [settingsKeys.currentUser]: { id: 1, name: "Alex" },
  "/api/v1/foods": { items: [{ id: 2, name: "Rice" }] },
  "/api/v1/meals": { items: [{ id: 3, food_id: 2 }] },
  "/api/v1/weights": { items: [{ id: 4, weight: "80.5" }] },
  [settingsKeys.oauthAccounts]: { items: [{ id: 5, provider: "google" }] },
};
const fetcher = vi.fn(async (key: string) => cachedData[key]);

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig
      value={{
        provider: () => new Map(),
        shouldRetryOnError: false,
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
      }}
    >
      {children}
    </SWRConfig>
  );
}

function useAccountHooks() {
  const currentUser = useSWR(settingsKeys.currentUser, fetcher);
  const foods = useSWR("/api/v1/foods", fetcher);
  const meals = useSWR("/api/v1/meals", fetcher);
  const weights = useSWR("/api/v1/weights", fetcher);
  const accounts = useSWR(settingsKeys.oauthAccounts, fetcher);
  const mutation = useDeleteCurrentUser();

  return {
    data: [currentUser.data, foods.data, meals.data, weights.data, accounts.data],
    mutation,
  };
}

beforeEach(() => {
  vi.mocked(deleteCurrentUser).mockReset();
  fetcher.mockClear();
});

describe("useDeleteCurrentUser", () => {
  it("keeps data while pending and clears every cache after success without revalidation", async () => {
    let resolveRequest!: () => void;
    vi.mocked(deleteCurrentUser).mockReturnValue(
      new Promise<void>((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const { result } = renderHook(useAccountHooks, { wrapper });
    await waitFor(() => expect(result.current.data).toEqual(Object.values(cachedData)));
    const initialFetchCount = fetcher.mock.calls.length;

    let completion!: Promise<void>;
    act(() => {
      completion = result.current.mutation.deleteCurrentUser();
    });

    await waitFor(() => expect(result.current.mutation.isDeleting).toBe(true));
    expect(result.current.data).toEqual(Object.values(cachedData));

    await act(async () => {
      resolveRequest();
      await completion;
    });

    expect(deleteCurrentUser).toHaveBeenCalledTimes(1);
    expect(result.current.data).toEqual([undefined, undefined, undefined, undefined, undefined]);
    expect(result.current.mutation.isDeleting).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(initialFetchCount);
  });

  it("preserves every cache and exposes the error when deletion fails", async () => {
    const error = new Error("Account deletion failed");
    vi.mocked(deleteCurrentUser).mockRejectedValue(error);
    const { result } = renderHook(useAccountHooks, { wrapper });
    await waitFor(() => expect(result.current.data).toEqual(Object.values(cachedData)));
    const initialFetchCount = fetcher.mock.calls.length;

    await act(async () => {
      await expect(result.current.mutation.deleteCurrentUser()).rejects.toBe(error);
    });

    expect(result.current.data).toEqual(Object.values(cachedData));
    expect(result.current.mutation.error).toBe(error);
    expect(result.current.mutation.isDeleting).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(initialFetchCount);
  });
});
