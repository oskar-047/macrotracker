import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NutrientProgressRing } from "./NutrientProgressRing";
import { NutritionRingsSummary } from "./NutritionRingsSummary";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));

vi.mock("./NutrientProgressRing", () => ({
  NutrientProgressRing: vi.fn(({ ariaLabel }: { ariaLabel: string }) => (
    <div aria-label={ariaLabel} role="img" />
  )),
}));

const objectives = { kcal: "2000", protein: "100", carbs: "150", fat: "50" };
const nutrition = { kcal: "1000", protein: "50", carbs: "75", fat: "25" };

beforeEach(() => {
  vi.mocked(NutrientProgressRing).mockClear();
});

function getNutrientSection(name: "kcal" | "protein" | "carbs" | "fat") {
  const heading = screen.getByRole("heading", {
    name: name === "kcal" ? "kcal" : `macronutrients.${name}.label`,
  });
  return heading.closest("section")!;
}

describe("NutritionRingsSummary", () => {
  it("passes the four nutrients, formatted values and progress to their ring variants", () => {
    render(
      <NutritionRingsSummary nutrition={nutrition} objectives={objectives} isLoading={false} />,
    );

    expect(screen.getAllByRole("img")).toHaveLength(4);
    const ringProps = vi.mocked(NutrientProgressRing).mock.calls.map(([props]) => props);
    expect(ringProps).toEqual([
      expect.objectContaining({
        nutrient: "kcal",
        size: "large",
        consumedLabel: "1,000",
        objectiveLabel: "2,000",
        progress: 50,
        overageProgress: 0,
        unit: "",
        ariaLabel: "calories.progress_label kcal",
      }),
      expect.objectContaining({
        nutrient: "protein",
        size: "small",
        consumedLabel: "50",
        objectiveLabel: "100",
        progress: 50,
        overageProgress: 0,
        unit: "",
        ariaLabel: "macronutrients.progress_label g",
      }),
      expect.objectContaining({
        nutrient: "carbs",
        size: "small",
        consumedLabel: "75",
        objectiveLabel: "150",
        progress: 50,
        overageProgress: 0,
        unit: "",
        ariaLabel: "macronutrients.progress_label g",
      }),
      expect.objectContaining({
        nutrient: "fat",
        size: "small",
        consumedLabel: "25",
        objectiveLabel: "50",
        progress: 50,
        overageProgress: 0,
        unit: "",
        ariaLabel: "macronutrients.progress_label g",
      }),
    ]);

    for (const [name, amount, unit] of [
      ["kcal", "1,000", "kcal"],
      ["protein", "50", "g"],
      ["carbs", "75", "g"],
      ["fat", "25", "g"],
    ] as const) {
      const section = getNutrientSection(name);
      const unitElement = within(section)
        .getAllByText(unit)
        .find((element) => element.parentElement?.tagName === "P");
      expect(unitElement).toHaveAttribute("translate", "no");
      expect(unitElement?.parentElement).toHaveTextContent(
        `${amount} ${unit} nutrition.remaining_label`,
      );
    }
  });

  it("shows excess for calories and macros, while an exact goal still shows zero remaining", () => {
    render(
      <NutritionRingsSummary
        nutrition={{ kcal: "2500", protein: "125", carbs: "150", fat: "20" }}
        objectives={objectives}
        isLoading={false}
      />,
    );

    for (const [name, amount, unit] of [
      ["kcal", "500", "kcal"],
      ["protein", "25", "g"],
    ] as const) {
      const section = getNutrientSection(name);
      expect(section).toHaveTextContent(`nutrition.excess_label ${amount} ${unit}`);
      expect(
        within(section).queryByText("nutrition.remaining_label", { exact: false }),
      ).not.toBeInTheDocument();
    }
    expect(getNutrientSection("carbs")).toHaveTextContent("0 g nutrition.remaining_label");
    expect(getNutrientSection("fat")).toHaveTextContent("30 g nutrition.remaining_label");

    const ringProps = vi.mocked(NutrientProgressRing).mock.calls.map(([props]) => props);
    expect(ringProps.slice(0, 2)).toEqual([
      expect.objectContaining({ nutrient: "kcal", progress: 100, overageProgress: 25 }),
      expect.objectContaining({ nutrient: "protein", progress: 100, overageProgress: 25 }),
    ]);
  });

  it("shows loading messages, then missing goals, without rendering rings", () => {
    const { rerender } = render(
      <NutritionRingsSummary nutrition={undefined} objectives={undefined} isLoading />,
    );

    expect(screen.getByText("calories.loading")).toBeInTheDocument();
    expect(screen.getAllByText("macronutrients.loading")).toHaveLength(3);
    for (const name of ["kcal", "protein", "carbs", "fat"] as const) {
      expect(getNutrientSection(name)).toHaveAttribute("aria-busy", "true");
    }
    expect(NutrientProgressRing).not.toHaveBeenCalled();

    rerender(
      <NutritionRingsSummary nutrition={nutrition} objectives={undefined} isLoading={false} />,
    );
    expect(screen.getByText("calories.goal_missing")).toBeInTheDocument();
    expect(screen.getAllByText("macronutrients.goal_missing")).toHaveLength(3);
    expect(screen.queryByText("calories.loading")).not.toBeInTheDocument();
    expect(NutrientProgressRing).not.toHaveBeenCalled();
  });

  it("handles a missing macro goal without hiding the other nutrients", () => {
    render(
      <NutritionRingsSummary
        nutrition={nutrition}
        objectives={{ ...objectives, protein: "0" }}
        isLoading={false}
      />,
    );

    expect(
      within(getNutrientSection("protein")).getByText("macronutrients.goal_missing"),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(vi.mocked(NutrientProgressRing).mock.calls.map(([props]) => props.nutrient)).toEqual([
      "kcal",
      "carbs",
      "fat",
    ]);
  });
});
