import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteOAuthAccount } from "./useDeleteOAuthAccount";
import { usePatchCurrentUser } from "./usePatchCurrentUser";
import { useRevokeAllSessions } from "./useRevokeAllSessions";

const trigger = vi.fn<(arg: unknown) => Promise<unknown>>();
const mutate =
  vi.fn<(key: string, data?: unknown, options?: { revalidate: boolean }) => Promise<unknown>>();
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

describe("settings mutation hooks", () => {
  it("patches the user and updates the cached current user", async () => {
    const data = { name: "Alex Smith", protein_objective: 125.5 };
    const user = {
      id: 1,
      name: "Alex Smith",
      kcal_objective: "2000",
      protein_objective: "125.5",
      carbs_objective: "250",
      fat_objective: "70",
    };
    trigger.mockResolvedValue(user);
    const { result } = renderHook(() => usePatchCurrentUser());

    await expect(result.current.patchCurrentUser(data)).resolves.toEqual(user);
    expect(trigger).toHaveBeenCalledWith(data);
    expect(mutate).toHaveBeenCalledOnce();
    expect(mutate).toHaveBeenCalledWith("/api/v1/users/me", user, { revalidate: false });
  });

  it("deletes the selected OAuth account and invalidates the account list", async () => {
    trigger.mockResolvedValue(undefined);
    const { result } = renderHook(() => useDeleteOAuthAccount());

    await expect(result.current.deleteOAuthAccount(7)).resolves.toBeUndefined();
    expect(trigger).toHaveBeenCalledWith(7);
    expect(mutate).toHaveBeenCalledOnce();
    expect(mutate).toHaveBeenCalledWith("/api/v1/oauth-accounts");
  });

  it("revokes all sessions and clears the cached current user", async () => {
    trigger.mockResolvedValue(undefined);
    const { result } = renderHook(() => useRevokeAllSessions());

    await expect(result.current.revokeAllSessions()).resolves.toBeUndefined();
    expect(trigger).toHaveBeenCalledWith(undefined);
    expect(mutate).toHaveBeenCalledOnce();
    expect(mutate).toHaveBeenCalledWith("/api/v1/users/me", null, { revalidate: false });
  });

  it("does not update caches when a mutation fails", async () => {
    const error = new Error("Request failed");
    trigger.mockRejectedValue(error);

    const patch = renderHook(() => usePatchCurrentUser());
    const remove = renderHook(() => useDeleteOAuthAccount());
    const revoke = renderHook(() => useRevokeAllSessions());

    await expect(patch.result.current.patchCurrentUser({ name: "Alex" })).rejects.toBe(error);
    await expect(remove.result.current.deleteOAuthAccount(7)).rejects.toBe(error);
    await expect(revoke.result.current.revokeAllSessions()).rejects.toBe(error);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("exposes mutation errors", () => {
    const error = new Error("Request failed");
    mockError = error;

    expect(renderHook(() => usePatchCurrentUser()).result.current).toMatchObject({
      error,
      isPatching: false,
    });
    expect(renderHook(() => useDeleteOAuthAccount()).result.current).toMatchObject({
      error,
      isDeleting: false,
    });
    expect(renderHook(() => useRevokeAllSessions()).result.current).toMatchObject({
      error,
      isRevoking: false,
    });
  });

  it("exposes pending mutation state", () => {
    mockIsMutating = true;

    expect(renderHook(() => usePatchCurrentUser()).result.current).toMatchObject({
      error: undefined,
      isPatching: true,
    });
    expect(renderHook(() => useDeleteOAuthAccount()).result.current).toMatchObject({
      error: undefined,
      isDeleting: true,
    });
    expect(renderHook(() => useRevokeAllSessions()).result.current).toMatchObject({
      error: undefined,
      isRevoking: true,
    });
  });
});
