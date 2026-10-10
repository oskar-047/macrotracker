import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import useSWR, { SWRConfig, useSWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { exportCurrentUser } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";
import { useExportCurrentUser } from "./useExportCurrentUser";

vi.mock("../api/settings.api", () => ({ exportCurrentUser: vi.fn() }));

const currentUser = { id: 1, name: "Alex" };
const fetcher = vi.fn(async () => currentUser);
const createObjectURL = vi.fn(() => "blob:account-export");
const revokeObjectURL = vi.fn();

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

function useAccountExport() {
  const user = useSWR(settingsKeys.currentUser, fetcher);
  const mutation = useExportCurrentUser();
  const { cache } = useSWRConfig();
  return { user: user.data, mutation, cache };
}

beforeEach(() => {
  vi.mocked(exportCurrentUser).mockReset();
  fetcher.mockClear();
  createObjectURL.mockClear();
  revokeObjectURL.mockClear();
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = revokeObjectURL;
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("useExportCurrentUser", () => {
  it("downloads the returned Blob, cleans up, and preserves caches without revalidation", async () => {
    const blob = new Blob(['{"schema_version":1}'], { type: "application/json" });
    let resolveRequest!: (blob: Blob) => void;
    vi.mocked(exportCurrentUser).mockReturnValue(
      new Promise<Blob>((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      expect(this.href).toBe("blob:account-export");
      expect(this.download).toBe("kcal-tracker-data.json");
      expect(this.isConnected).toBe(true);
    });
    const { result } = renderHook(useAccountExport, { wrapper });
    await waitFor(() => expect(result.current.user).toEqual(currentUser));

    let completion!: Promise<void>;
    act(() => {
      completion = result.current.mutation.exportCurrentUser();
    });

    await waitFor(() => expect(result.current.mutation.isExporting).toBe(true));
    expect(createObjectURL).not.toHaveBeenCalled();

    await act(async () => {
      resolveRequest(blob);
      await completion;
    });

    expect(exportCurrentUser).toHaveBeenCalledOnce();
    expect(createObjectURL).toHaveBeenCalledExactlyOnceWith(blob);
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith("blob:account-export");
    expect(document.querySelector('a[download="kcal-tracker-data.json"]')).toBeNull();
    expect(result.current.mutation.isExporting).toBe(false);
    expect(result.current.user).toEqual(currentUser);
    expect(result.current.cache.get(settingsKeys.dataExport)?.data).toBeUndefined();
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("exposes request errors without downloading or changing cached account data", async () => {
    const error = new Error("Export failed");
    vi.mocked(exportCurrentUser).mockRejectedValue(error);
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const { result } = renderHook(useAccountExport, { wrapper });
    await waitFor(() => expect(result.current.user).toEqual(currentUser));

    await act(async () => {
      await expect(result.current.mutation.exportCurrentUser()).rejects.toBe(error);
    });

    expect(result.current.mutation.error).toBe(error);
    expect(result.current.mutation.isExporting).toBe(false);
    expect(result.current.user).toEqual(currentUser);
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    expect(revokeObjectURL).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledOnce();
  });
});
