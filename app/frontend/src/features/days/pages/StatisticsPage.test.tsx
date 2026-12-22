import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import { useDaySummaries } from "../hooks/useDaySummaries";
import { StatisticsPage } from "./StatisticsPage";

type TooltipFormatter = (value: number, name: string, item: { dataKey: string }) => string | null;

const chartMock = vi.hoisted((): { data?: unknown; formatter?: TooltipFormatter } => ({}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));
vi.mock("@/features/auth/hooks/useCurrentUser", () => ({ useCurrentUser: vi.fn() }));
vi.mock("../hooks/useDaySummaries", () => ({ useDaySummaries: vi.fn() }));
vi.mock("@/shared/hooks/useMediaQuery", () => ({ useMediaQuery: () => false }));
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  LineChart: ({ data, children }: { data: unknown; children: ReactNode }) => {
    chartMock.data = data;
    return <div>{children}</div>;
  },
  CartesianGrid: () => null,
  Legend: () => null,
  XAxis: () => null,
  YAxis: ({ orientation, yAxisId }: { orientation: string; yAxisId: string }) => (
    <span data-testid={`axis-${orientation}`}>{yAxisId}</span>
  ),
  Line: ({ dataKey, yAxisId }: { dataKey: string; yAxisId: string }) => (
    <span data-testid={`line-${dataKey}`} data-axis={yAxisId} />
  ),
  ReferenceLine: ({ y, yAxisId }: { y: number; yAxisId: string }) => (
    <span data-testid="objective" data-axis={yAxisId}>
      {y}
    </span>
  ),
  Tooltip: ({ formatter }: { formatter: TooltipFormatter }) => {
    chartMock.formatter = formatter;
    return null;
  },
}));

beforeEach(() => {
  chartMock.data = undefined;
  chartMock.formatter = undefined;
  vi.mocked(useCurrentUser).mockReturnValue({
    currentUser: {
      id: 1,
      name: "Test User",
      kcal_objective: "2000",
      protein_objective: "120",
      carbs_objective: "250",
      fat_objective: "0",
      default_foods_imported: false,
    },
    isLoading: false,
    error: null,
  });
  vi.mocked(useDaySummaries)
    .mockReset()
    .mockReturnValue({
      summaries: [
        {
          date: getLocalDateString(),
          nutrition: { kcal: "1800", protein: "95.5", carbs: "210", fat: "60" },
        },
      ],
      isLoading: false,
      error: undefined,
    });
});

function getToggle(name: string) {
  return screen.getByRole("button", { name });
}

describe("StatisticsPage", () => {
  it("requests the last 30 days and shows only calories without objectives by default", () => {
    render(<StatisticsPage />);

    const today = getLocalDateString();
    expect(useDaySummaries).toHaveBeenCalledWith(addDays(today, -29), today);
    expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName("kcal");
    expect(screen.getByTestId("line-kcal")).toBeInTheDocument();
    expect(screen.queryAllByTestId(/^line-/)).toHaveLength(1);
    expect(screen.queryByTestId("objective")).not.toBeInTheDocument();
  });

  it("preserves each date and converts daily nutrient strings to numbers for the chart", () => {
    const today = getLocalDateString();
    const yesterday = addDays(today, -1);
    vi.mocked(useDaySummaries).mockReturnValue({
      summaries: [
        {
          date: yesterday,
          nutrition: { kcal: "1820.75", protein: "95.5", carbs: "210.25", fat: "66.4" },
        },
        {
          date: today,
          nutrition: { kcal: "180", protein: "0", carbs: "45", fat: "0" },
        },
      ],
      isLoading: false,
      error: undefined,
    });

    render(<StatisticsPage />);

    expect(chartMock.data).toEqual([
      { date: yesterday, kcal: 1820.75, protein: 95.5, carbs: 210.25, fat: 66.4 },
      { date: today, kcal: 180, protein: 0, carbs: 45, fat: 0 },
    ]);
  });

  it("toggles each nutrient independently without hiding the other selected lines", async () => {
    const user = userEvent.setup();
    render(<StatisticsPage />);

    for (const key of ["protein", "carbs", "fat"]) {
      await user.click(getToggle(`macronutrients.${key}.label`));
      expect(screen.getByTestId(`line-${key}`)).toBeInTheDocument();
    }
    expect(screen.getAllByTestId(/^line-/)).toHaveLength(4);

    await user.click(getToggle("kcal"));
    await user.click(getToggle("macronutrients.carbs.label"));
    expect(screen.queryByTestId("line-kcal")).not.toBeInTheDocument();
    expect(screen.queryByTestId("line-carbs")).not.toBeInTheDocument();
    expect(screen.getByTestId("line-protein")).toBeInTheDocument();
    expect(screen.getByTestId("line-fat")).toBeInTheDocument();
  });

  it("uses a separate gram axis only when calories and macros are shown together", async () => {
    const user = userEvent.setup();
    render(<StatisticsPage />);

    expect(screen.getByTestId("axis-left")).toHaveTextContent("kcal");
    expect(screen.queryByTestId("axis-right")).not.toBeInTheDocument();

    await user.click(getToggle("macronutrients.protein.label"));
    await user.click(getToggle("macronutrients.carbs.label"));
    expect(screen.getByTestId("axis-left")).toHaveTextContent("kcal");
    expect(screen.getByTestId("axis-right")).toHaveTextContent("g");
    expect(screen.getByTestId("line-kcal")).toHaveAttribute("data-axis", "kcal");
    expect(screen.getByTestId("line-protein")).toHaveAttribute("data-axis", "g");
    expect(screen.getByTestId("line-carbs")).toHaveAttribute("data-axis", "g");

    await user.click(getToggle("kcal"));
    expect(screen.getByTestId("axis-left")).toHaveTextContent("g");
    expect(screen.queryByTestId("axis-right")).not.toBeInTheDocument();
  });

  it("shows only positive objectives for visible nutrients on their respective axes", async () => {
    const user = userEvent.setup();
    render(<StatisticsPage />);

    await user.click(getToggle("macronutrients.protein.label"));
    await user.click(getToggle("macronutrients.fat.label"));
    await user.click(getToggle("statistics.objectives"));
    expect(screen.getAllByTestId("objective")).toHaveLength(2);
    expect(screen.getByText("2000")).toHaveAttribute("data-axis", "kcal");
    expect(screen.getByText("120")).toHaveAttribute("data-axis", "g");

    await user.click(getToggle("kcal"));
    expect(screen.getByTestId("objective")).toHaveTextContent("120");
    await user.click(getToggle("statistics.objectives"));
    expect(screen.queryByTestId("objective")).not.toBeInTheDocument();
  });

  it("formats tooltip amounts with their units and optional objectives", async () => {
    const user = userEvent.setup();
    render(<StatisticsPage />);

    await user.click(getToggle("macronutrients.protein.label"));
    expect(chartMock.formatter?.(95.5, "protein", { dataKey: "protein" })).toBe("95.5 g");

    await user.click(getToggle("statistics.objectives"));
    expect(chartMock.formatter?.(1800, "kcal", { dataKey: "kcal" })).toBe(
      "1,800 kcal / 2,000 kcal",
    );
    expect(chartMock.formatter?.(95.5, "protein", { dataKey: "protein" })).toBe("95.5 g / 120 g");
  });

  it("shows the empty state when all daily nutrient totals are zero", () => {
    vi.mocked(useDaySummaries).mockReturnValue({
      summaries: [
        {
          date: getLocalDateString(),
          nutrition: { kcal: "0", protein: "0", carbs: "0", fat: "0" },
        },
      ],
      isLoading: false,
      error: undefined,
    });
    render(<StatisticsPage />);

    expect(screen.getByRole("status")).toHaveTextContent("statistics.empty");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("hides the chart when no nutrients are selected and restores it when one is selected", async () => {
    const user = userEvent.setup();
    render(<StatisticsPage />);

    await user.click(getToggle("kcal"));
    expect(screen.getByRole("status")).toHaveTextContent("statistics.no_selection");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();

    await user.click(getToggle("macronutrients.fat.label"));
    expect(screen.getByRole("img", { name: "statistics.chart_label" })).toBeInTheDocument();
    expect(screen.getByTestId("line-fat")).toBeInTheDocument();
  });
});
