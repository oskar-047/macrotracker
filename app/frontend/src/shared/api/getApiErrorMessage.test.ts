import { describe, expect, it } from "vitest";

import { HttpError } from "./HttpError";
import { getApiErrorMessage } from "./getApiErrorMessage";
import type { ApiErrorMessages } from "./getApiErrorMessage";

const messages: ApiErrorMessages = {
  defaultClientError: "Client request failed",
  defaultServerError: "Server request failed",
  fallback: "Unexpected error",
  statusMessages: {
    401: "Sign in again",
    503: "Service unavailable",
  },
};

describe("getApiErrorMessage", () => {
  it("prefers a client error's detail over its title and status message", () => {
    const error = new HttpError(401, { detail: "Invalid session", title: "Unauthorized" });

    expect(getApiErrorMessage(error, messages)).toBe("Invalid session");
  });

  it("uses the title when the detail is blank or invalid", () => {
    expect(
      getApiErrorMessage(
        new HttpError(422, {
          detail: "   ",
          title: "Invalid weight",
        }),
        messages,
      ),
    ).toBe("Invalid weight");
    expect(
      getApiErrorMessage(
        new HttpError(422, {
          detail: 42,
          title: "Invalid date",
        }),
        messages,
      ),
    ).toBe("Invalid date");
  });

  it("uses a configured status message when no usable problem text exists", () => {
    expect(getApiErrorMessage(new HttpError(401, null), messages)).toBe("Sign in again");
    expect(
      getApiErrorMessage(
        new HttpError(401, {
          detail: "",
          title: "   ",
        }),
        messages,
      ),
    ).toBe("Sign in again");
  });

  it("does not show server-provided details for server errors", () => {
    const body = { detail: "Internal database detail", title: "Database failure" };

    expect(getApiErrorMessage(new HttpError(500, body), messages)).toBe("Server request failed");
    expect(getApiErrorMessage(new HttpError(503, body), messages)).toBe("Service unavailable");
  });

  it("uses default messages when a status has no configured message", () => {
    expect(getApiErrorMessage(new HttpError(422, { detail: 42 }), messages)).toBe(
      "Client request failed",
    );
    expect(getApiErrorMessage(new HttpError(502, null), messages)).toBe("Server request failed");
    expect(getApiErrorMessage(new HttpError(302, null), messages)).toBe("Unexpected error");
  });

  it("uses ordinary error messages and a fallback for other values", () => {
    expect(getApiErrorMessage(new Error("Network unavailable"), messages)).toBe(
      "Network unavailable",
    );
    expect(getApiErrorMessage("Request failed", messages)).toBe("Unexpected error");
    expect(getApiErrorMessage(null, messages)).toBe("Unexpected error");
  });
});
