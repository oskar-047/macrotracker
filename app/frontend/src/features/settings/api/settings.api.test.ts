import { beforeEach, describe, expect, it, vi } from "vitest";

import { http } from "@/shared/api/http";

import {
  deleteOAuthAccount,
  exportCurrentUser,
  getOAuthAccounts,
  patchCurrentUser,
  revokeAllSessions,
} from "./settings.api";

vi.mock("@/shared/api/http", () => ({ http: vi.fn() }));

beforeEach(() => {
  vi.mocked(http).mockReset();
});

describe("settings API", () => {
  it("downloads the current user's export as a Blob", async () => {
    const blob = new Blob(['{"schema_version":1}'], { type: "application/json" });
    vi.mocked(http).mockResolvedValue(blob);

    await expect(exportCurrentUser()).resolves.toBe(blob);
    expect(http).toHaveBeenCalledWith("/api/v1/users/me/export", { responseType: "blob" });
  });

  it("patches the current user with the supplied fields", async () => {
    const data = { name: "Alex", kcal_objective: 2100 };
    const response = {
      id: 1,
      name: "Alex",
      kcal_objective: "2100",
      protein_objective: "120",
      carbs_objective: "250",
      fat_objective: "70",
    };
    vi.mocked(http).mockResolvedValue(response);

    await expect(patchCurrentUser(data)).resolves.toEqual(response);
    expect(http).toHaveBeenCalledWith("/api/v1/users/me", { method: "PATCH", body: data });
  });

  it("gets OAuth accounts", async () => {
    const response = { items: [{ id: 7, provider: "google", email: "alex@example.com" }] };
    vi.mocked(http).mockResolvedValue(response);

    await expect(getOAuthAccounts()).resolves.toEqual(response);
    expect(http).toHaveBeenCalledWith("/api/v1/oauth-accounts");
  });

  it("deletes the selected OAuth account", async () => {
    vi.mocked(http).mockResolvedValue(undefined);

    await expect(deleteOAuthAccount(7)).resolves.toBeUndefined();
    expect(http).toHaveBeenCalledWith("/api/v1/oauth-accounts/7", { method: "DELETE" });
  });

  it("revokes all sessions", async () => {
    vi.mocked(http).mockResolvedValue(undefined);

    await expect(revokeAllSessions()).resolves.toBeUndefined();
    expect(http).toHaveBeenCalledWith("/api/v1/session/all", { method: "DELETE" });
  });
});
