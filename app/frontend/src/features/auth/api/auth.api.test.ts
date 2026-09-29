import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { http } from "@/shared/api/http";

import { getCurrentUser, revokeCurrentSession, startGoogleOAuthLogin } from "./auth.api";

vi.mock("@/shared/api/http", () => ({ http: vi.fn() }));

beforeEach(() => {
  vi.mocked(http).mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("auth API", () => {
  it("gets the current user", async () => {
    const user = {
      id: 1,
      name: "Alex",
      kcal_objective: "2000",
      protein_objective: "120",
      carbs_objective: "250",
      fat_objective: "70",
    };
    vi.mocked(http).mockResolvedValue(user);

    await expect(getCurrentUser()).resolves.toEqual(user);
    expect(http).toHaveBeenCalledWith("/api/v1/users/me");
  });

  it("starts Google OAuth login at the configured URL", () => {
    const assign = vi.fn();
    vi.stubGlobal("window", { location: { assign } });

    startGoogleOAuthLogin();

    expect(assign).toHaveBeenCalledOnce();
    expect(assign).toHaveBeenCalledWith("/auth/google/login");
  });

  it("revokes the current session", async () => {
    vi.mocked(http).mockResolvedValue(undefined);

    await expect(revokeCurrentSession()).resolves.toBeUndefined();
    expect(http).toHaveBeenCalledWith("/api/v1/session/current", { method: "DELETE" });
  });
});
