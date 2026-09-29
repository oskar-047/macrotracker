import { beforeEach, describe, expect, it, vi } from "vitest";

import { http } from "@/shared/api/http";

import { dayMeal, daySummary } from "../day.fixtures";
import { getDayMeals, getDaySummaries, getDaySummary } from "./days.api";

vi.mock("@/shared/api/http", () => ({ http: vi.fn() }));

beforeEach(() => {
  vi.mocked(http).mockReset();
});

describe("days API", () => {
  it("gets meals for the requested date", async () => {
    const response = { date: "2026-09-25", items: [dayMeal] };
    vi.mocked(http).mockResolvedValue(response);

    await expect(getDayMeals("2026-09-25")).resolves.toEqual(response);
    expect(http).toHaveBeenCalledWith("/api/v1/days/2026-09-25/meals");
  });

  it("gets the summary for the requested date", async () => {
    vi.mocked(http).mockResolvedValue(daySummary);

    await expect(getDaySummary("2026-09-25")).resolves.toEqual(daySummary);
    expect(http).toHaveBeenCalledWith("/api/v1/days/2026-09-25/summary");
  });

  it("gets summaries for the requested date range", async () => {
    const response = { items: [daySummary] };
    vi.mocked(http).mockResolvedValue(response);

    await expect(
      getDaySummaries({ from_date: "2026-09-01", to_date: "2026-09-25" }),
    ).resolves.toEqual(response);
    expect(http).toHaveBeenCalledWith(
      "/api/v1/days/summaries?from_date=2026-09-01&to_date=2026-09-25",
    );
  });
});
