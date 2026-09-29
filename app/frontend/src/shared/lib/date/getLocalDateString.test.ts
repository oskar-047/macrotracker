import { afterEach, describe, expect, it, vi } from "vitest";

import { addDays, getLocalDateString } from "./getLocalDateString";

afterEach(() => {
  vi.useRealTimers();
});

describe("getLocalDateString", () => {
  it("formats local date parts with two-digit months and days", () => {
    expect(getLocalDateString(new Date(2026, 0, 2, 23, 30))).toBe("2026-01-02");
    expect(getLocalDateString(new Date(2026, 8, 25, 0, 30))).toBe("2026-09-25");
  });

  it("uses today's local date when no argument is provided", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 25, 23, 30));

    expect(getLocalDateString()).toBe("2026-09-25");
  });
});

describe("addDays", () => {
  it.each([
    { date: "2026-09-25", amount: 0, expected: "2026-09-25" },
    { date: "2026-01-31", amount: 1, expected: "2026-02-01" },
    { date: "2026-03-01", amount: -1, expected: "2026-02-28" },
    { date: "2024-02-28", amount: 1, expected: "2024-02-29" },
    { date: "2026-12-31", amount: 1, expected: "2027-01-01" },
    { date: "2026-01-01", amount: -1, expected: "2025-12-31" },
  ])("adds $amount days to $date", ({ date, amount, expected }) => {
    expect(addDays(date, amount)).toBe(expected);
  });
});
