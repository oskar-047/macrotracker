import { describe, expect, it } from "vitest";

import { parseBoolean } from "./parseBoolean";

describe("parseBoolean", () => {
  it("defaults an undefined value to false", () => {
    expect(parseBoolean(undefined)).toBe(false);
  });

  it.each([true, "true", "TRUE", 1, "1"])("parses %s as true", (value) => {
    expect(parseBoolean(value)).toBe(true);
  });

  it.each([false, "false", "FALSE", 0, "0"])("parses %s as false", (value) => {
    expect(parseBoolean(value)).toBe(false);
  });

  it.each([null, "", "yes", " true ", 2])("rejects an invalid value of %s", (value) => {
    expect(() => parseBoolean(value)).toThrow(
      `Invalid boolean environment value: ${String(value)}`,
    );
  });
});
