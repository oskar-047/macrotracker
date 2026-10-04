import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NutrientProgressRing } from "./NutrientProgressRing";

function visiblePercentage(circle: Element): number {
  const circumference = Number(circle.getAttribute("stroke-dasharray"));
  const offset = Number(circle.getAttribute("stroke-dashoffset"));
  return 100 * (1 - offset / circumference);
}

describe("NutrientProgressRing", () => {
  it("shows calorie values and 60% progress without an overage ring", () => {
    render(
      <NutrientProgressRing
        ariaLabel="Calorie progress"
        consumedLabel="1,200"
        objectiveLabel="2,000"
        progress={60}
        overageProgress={0}
        size="large"
        nutrient="kcal"
        unit="kcal"
      />,
    );

    const ring = screen.getByRole("img", { name: "Calorie progress" });
    const progressArcs = ring.querySelectorAll("circle[stroke-dasharray]");

    expect(progressArcs).toHaveLength(1);
    expect(visiblePercentage(progressArcs[0])).toBeCloseTo(60);
    expect(screen.getByText("1,200")).toBeInTheDocument();
    expect(ring).toHaveTextContent("/ 2,000 kcal");
  });

  it("shows the overage ring at 25% after reaching the calorie objective", () => {
    render(
      <NutrientProgressRing
        ariaLabel="Calorie progress"
        consumedLabel="2,500"
        objectiveLabel="2,000"
        progress={100}
        overageProgress={25}
        size="large"
        nutrient="kcal"
        unit="kcal"
      />,
    );

    const ring = screen.getByRole("img", { name: "Calorie progress" });
    const progressArcs = ring.querySelectorAll("circle[stroke-dasharray]");

    expect(progressArcs).toHaveLength(2);
    expect(visiblePercentage(progressArcs[0])).toBeCloseTo(100);
    expect(visiblePercentage(progressArcs[1])).toBeCloseTo(25);
    expect(screen.getByText("2,500")).toBeInTheDocument();
    expect(ring).toHaveTextContent("/ 2,000 kcal");
  });
});
