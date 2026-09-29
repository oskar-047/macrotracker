import { describe, expect, it } from "vitest";

import { getObjectiveProgress } from "./getObjectiveProgress";

describe("getObjectiveProgress", () => {
  it("calculates progress below the objective", () => {
    expect(getObjectiveProgress("1200", "2000")).toEqual({
      consumed: 1200,
      objective: 2000,
      completion: 0.6,
      percentage: 60,
      remaining: 800,
      overage: 0,
      isOverObjective: false,
    });
  });

  it("caps completion at the objective and reports the overage", () => {
    expect(getObjectiveProgress("2500", "2000")).toEqual({
      consumed: 2500,
      objective: 2000,
      completion: 1,
      percentage: 100,
      remaining: 0,
      overage: 500,
      isOverObjective: true,
    });
  });

  it.each([
    [undefined, "2000"],
    ["1200", undefined],
    ["1200", "0"],
    ["-1", "2000"],
    ["1200", "invalid"],
    ["Infinity", "2000"],
  ])("returns null for invalid inputs (%s, %s)", (consumed, objective) => {
    expect(getObjectiveProgress(consumed, objective)).toBeNull();
  });
});
