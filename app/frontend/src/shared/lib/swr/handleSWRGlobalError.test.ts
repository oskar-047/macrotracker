import { describe, expect, it, vi } from "vitest";

import { HttpError } from "@/shared/api/HttpError";

import { handleSWRGlobalError } from "./handleSWRGlobalError";

const currentUserKey = "/api/v1/users/me";

describe("handleSWRGlobalError", () => {
  it("clears the cached user and redirects after a 401 response", async () => {
    const navigate = vi.fn();
    const mutate = vi.fn().mockResolvedValue(undefined);

    await handleSWRGlobalError(new HttpError(401, null), navigate, mutate, currentUserKey);

    expect(mutate).toHaveBeenCalledOnce();
    expect(mutate).toHaveBeenCalledWith(currentUserKey, null, { revalidate: false });
    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith("/session-expired", { replace: true });
  });

  it.each([new Error("Network error"), new HttpError(403, null), new HttpError(500, null), null])(
    "does nothing for an error other than HTTP 401",
    async (error) => {
      const navigate = vi.fn();
      const mutate = vi.fn();

      await handleSWRGlobalError(error, navigate, mutate, currentUserKey);

      expect(mutate).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it("does not navigate if clearing the cached user fails", async () => {
    const navigate = vi.fn();
    const cacheError = new Error("Cache update failed");
    const mutate = vi.fn().mockRejectedValue(cacheError);

    await expect(
      handleSWRGlobalError(new HttpError(401, null), navigate, mutate, currentUserKey),
    ).rejects.toBe(cacheError);
    expect(navigate).not.toHaveBeenCalled();
  });
});
