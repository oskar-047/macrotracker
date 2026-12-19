import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { HttpError } from "@/shared/api/HttpError";

import { getCurrentUser } from "../api/auth.api";
import { useCurrentUser } from "./useCurrentUser";

vi.mock("../api/auth.api", () => ({ getCurrentUser: vi.fn() }));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      {children}
    </SWRConfig>
  );
}

beforeEach(() => {
  vi.mocked(getCurrentUser).mockReset();
});

describe("auth query hooks", () => {
  it("reports loading while the session check is pending", () => {
    vi.mocked(getCurrentUser).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useCurrentUser(), { wrapper });

    expect(result.current).toEqual({ currentUser: null, error: null, isLoading: true });
  });

  it("returns the authenticated user", async () => {
    const user = {
      id: 1,
      name: "Alex",
      kcal_objective: "2000",
      protein_objective: "120",
      carbs_objective: "250",
      fat_objective: "70",
      default_foods_imported: false,
    };
    vi.mocked(getCurrentUser).mockResolvedValue(user);

    const { result } = renderHook(() => useCurrentUser(), { wrapper });

    await waitFor(() => expect(result.current.currentUser).toEqual(user));
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(getCurrentUser).toHaveBeenCalledOnce();
  });

  it("treats a 401 response as an unauthenticated session", async () => {
    vi.mocked(getCurrentUser).mockRejectedValue(new HttpError(401, null));

    const { result } = renderHook(() => useCurrentUser(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.currentUser).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("exposes other session check errors", async () => {
    const error = new HttpError(500, null);
    vi.mocked(getCurrentUser).mockRejectedValue(error);

    const { result } = renderHook(() => useCurrentUser(), { wrapper });

    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current.currentUser).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });
});
