import { describe, expect, it } from "vitest";

import { buildApiUrl } from "./buildApiUrl";

describe("buildApiUrl", () => {
  it("returns the base URL when no query values are present", () => {
    expect(buildApiUrl("/api/v1/foods", {})).toBe("/api/v1/foods");
    expect(buildApiUrl("/api/v1/foods", { page: null, search: undefined })).toBe("/api/v1/foods");
  });

  it("includes string and number values in query order", () => {
    expect(buildApiUrl("/api/v1/foods", { page: 2, per_page: 10, sort_by: "name" })).toBe(
      "/api/v1/foods?page=2&per_page=10&sort_by=name",
    );
  });

  it("keeps false, zero and empty strings while omitting nullish values", () => {
    expect(
      buildApiUrl("/api/v1/foods", {
        active: false,
        page: 0,
        search: "",
        skipped: null,
        optional: undefined,
      }),
    ).toBe("/api/v1/foods?active=false&page=0&search=");
  });

  it("encodes special characters in query keys and values", () => {
    expect(buildApiUrl("/api/v1/foods", { "food name": "oats & milk" })).toBe(
      "/api/v1/foods?food+name=oats+%26+milk",
    );
  });
});
