import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getOAuthAccounts } from "../api/settings.api";
import { useOAuthAccounts } from "./useOAuthAccounts";

vi.mock("../api/settings.api", () => ({ getOAuthAccounts: vi.fn() }));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      {children}
    </SWRConfig>
  );
}

beforeEach(() => {
  vi.mocked(getOAuthAccounts).mockReset();
});

describe("settings query hooks", () => {
  it("returns an empty list while OAuth accounts are loading", () => {
    vi.mocked(getOAuthAccounts).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useOAuthAccounts(), { wrapper });

    expect(result.current.oauthAccounts).toEqual([]);
    expect(result.current.isLoading).toBe(true);
  });

  it("loads OAuth accounts", async () => {
    const accounts = [{ id: 7, provider: "google", email: "alex@example.com" }];
    vi.mocked(getOAuthAccounts).mockResolvedValue({ items: accounts });

    const { result } = renderHook(() => useOAuthAccounts(), { wrapper });

    await waitFor(() => expect(result.current.oauthAccounts).toEqual(accounts));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
    expect(getOAuthAccounts).toHaveBeenCalledOnce();
  });

  it("exposes request errors with an empty account list", async () => {
    const error = new Error("Request failed");
    vi.mocked(getOAuthAccounts).mockRejectedValue(error);

    const { result } = renderHook(() => useOAuthAccounts(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
    expect(result.current.oauthAccounts).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });
});
