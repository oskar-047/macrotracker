import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HttpError } from "@/shared/api/HttpError";

import { useApiErrorMessage } from "./useApiErrorMessage";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => `translated:${key}` }),
}));

describe("useApiErrorMessage", () => {
  it.each([
    { status: 403, key: "errors.403" },
    { status: 404, key: "errors.404" },
    { status: 405, key: "errors.405" },
    { status: 422, key: "errors.422" },
  ])("uses the configured translation for status $status", ({ status, key }) => {
    const { result } = renderHook(() => useApiErrorMessage());

    expect(result.current(new HttpError(status, null))).toBe(`translated:${key}`);
  });

  it("uses translated defaults for other client, server, and unknown errors", () => {
    const { result } = renderHook(() => useApiErrorMessage());

    expect(result.current(new HttpError(400, null))).toBe("translated:errors.client");
    expect(result.current(new HttpError(500, { detail: "Private detail" }))).toBe(
      "translated:errors.server",
    );
    expect(result.current(null)).toBe("translated:errors.unknown");
  });

  it("keeps usable API details and ordinary error messages", () => {
    const { result } = renderHook(() => useApiErrorMessage());

    expect(result.current(new HttpError(422, { detail: "Invalid value" }))).toBe("Invalid value");
    expect(result.current(new Error("Network error"))).toBe("Network error");
  });
});
