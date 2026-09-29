import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLogout } from "./useLogout";

const trigger = vi.fn<() => Promise<void>>();
const mutate =
  vi.fn<(key: string, data: null, options: { revalidate: boolean }) => Promise<unknown>>();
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

describe("auth mutation hooks", () => {
  it("clears the cached current user after logout succeeds", async () => {
    trigger.mockResolvedValue(undefined);
    const { result } = renderHook(() => useLogout());

    await expect(result.current.trigger()).resolves.toBeUndefined();
    expect(trigger).toHaveBeenCalledOnce();
    expect(trigger).toHaveBeenCalledWith();
    expect(mutate).toHaveBeenCalledOnce();
    expect(mutate).toHaveBeenCalledWith("/api/v1/users/me", null, { revalidate: false });
  });

  it("does not clear the current user when logout fails", async () => {
    const error = new Error("Request failed");
    trigger.mockRejectedValue(error);
    const { result } = renderHook(() => useLogout());

    await expect(result.current.trigger()).rejects.toBe(error);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("exposes a logout error without a pending state", () => {
    const error = new Error("Request failed");
    mockError = error;

    expect(renderHook(() => useLogout()).result.current).toMatchObject({
      error,
      isMutating: false,
    });
  });

  it("exposes a pending logout without an error", () => {
    mockIsMutating = true;

    expect(renderHook(() => useLogout()).result.current).toMatchObject({
      error: undefined,
      isMutating: true,
    });
  });
});
