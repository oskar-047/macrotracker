import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDaySummaries } from "@/features/days/hooks/useDaySummaries";
import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import { useWeightStats } from "../hooks/useWeightStats";
import { WeightStatsSection } from "./WeightStatsSection";

type ChartPoint = {
  date: string;
  weight: number | null;
  weightSource: "recorded" | "interpolated" | "carried_forward" | null;
  kcal: number | null;
};

type TooltipFormatter = (
  value: number,
  name: string,
  item: { dataKey: string; payload: ChartPoint },
) => [string, string];

const chartMock = vi.hoisted(() => ({ formatter: undefined as TooltipFormatter | undefined }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));
vi.mock("@/features/days/hooks/useDaySummaries", () => ({ useDaySummaries: vi.fn() }));
vi.mock("../hooks/useWeightStats", () => ({ useWeightStats: vi.fn() }));
vi.mock("@/shared/hooks/useMediaQuery", () => ({ useMediaQuery: () => false }));
vi.mock("@/shared/hooks/useDebouncedValue", () => ({
  useDebouncedValue: (value: string) => value,
}));
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  LineChart: ({ data, children }: { data: unknown; children: ReactNode }) => (
    <>
      <div data-testid="weight-chart">{JSON.stringify(data)}</div>
      {children}
    </>
  ),
  CartesianGrid: () => null,
  Legend: () => null,
  Line: () => null,
  Tooltip: ({ formatter }: { formatter: TooltipFormatter }) => {
    chartMock.formatter = formatter;
    return null;
  },
  XAxis: () => null,
  YAxis: () => null,
}));

beforeEach(() => {
  chartMock.formatter = undefined;
  vi.mocked(useWeightStats).mockReset();
  vi.mocked(useDaySummaries).mockReset();
  vi.mocked(useWeightStats).mockReturnValue({
    weights: [],
    previousWeight: null,
    error: undefined,
    isLoading: false,
  });
  vi.mocked(useDaySummaries).mockReturnValue({
    summaries: [],
    error: undefined,
    isLoading: false,
  });
});

describe("WeightStatsSection", () => {
  it("requests the default 30-day range and shows the empty state", () => {
    render(<WeightStatsSection />);

    const toDate = getLocalDateString();
    const fromDate = addDays(toDate, -29);
    expect(useWeightStats).toHaveBeenCalledWith(fromDate, toDate);
    expect(useDaySummaries).toHaveBeenCalledWith(fromDate, toDate);
    expect(screen.getByText("statistics.empty")).toBeInTheDocument();
  });

  it("shows loading while statistics are pending", () => {
    vi.mocked(useWeightStats).mockReturnValue({
      weights: [],
      previousWeight: null,
      error: undefined,
      isLoading: true,
    });

    render(<WeightStatsSection />);

    expect(screen.getByText("statistics.loading")).toBeInTheDocument();
    expect(screen.queryByTestId("weight-chart")).not.toBeInTheDocument();
  });

  it("interpolates from the previous measurement and carries forward the last weight", async () => {
    const user = userEvent.setup();
    const toDate = getLocalDateString();
    const fromDate = addDays(toDate, -6);
    const recordedDate = addDays(fromDate, 2);
    vi.mocked(useWeightStats).mockReturnValue({
      weights: [{ id: 8, date: recordedDate, weight: "80.5" }],
      previousWeight: { id: 7, date: addDays(fromDate, -1), weight: "79.5" },
      error: undefined,
      isLoading: false,
    });
    vi.mocked(useDaySummaries).mockReturnValue({
      summaries: [
        {
          date: recordedDate,
          nutrition: { kcal: "1800", protein: "0", carbs: "0", fat: "0" },
        },
      ],
      error: undefined,
      isLoading: false,
    });

    render(<WeightStatsSection />);
    await user.selectOptions(screen.getByRole("combobox", { name: "statistics.range_label" }), "7");

    expect(useWeightStats).toHaveBeenLastCalledWith(fromDate, toDate);
    expect(useDaySummaries).toHaveBeenLastCalledWith(fromDate, toDate);
    const points = getChartPoints();
    expect(points).toHaveLength(7);
    expect(points[0].weight).toBeCloseTo(79.5 + 1 / 3);
    expect(points[1].weight).toBeCloseTo(79.5 + 2 / 3);
    expect(points[0].weightSource).toBe("interpolated");
    expect(points[1].weightSource).toBe("interpolated");
    expect(points[2]).toEqual({
      date: recordedDate,
      weight: 80.5,
      weightSource: "recorded",
      kcal: 1800,
    });
    expect(points[3].weight).toBe(80.5);
    expect(points[3].weightSource).toBe("carried_forward");
    expect(points[6].weight).toBe(80.5);

    await user.click(screen.getByRole("button", { name: "statistics.show_kcal" }));
    expect(screen.getByRole("button", { name: "statistics.hide_kcal" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("labels measured, interpolated and carried-forward weights in the tooltip", async () => {
    const user = userEvent.setup();
    const fromDate = addDays(getLocalDateString(), -6);
    vi.mocked(useWeightStats).mockReturnValue({
      weights: [
        { id: 1, date: fromDate, weight: "80" },
        { id: 2, date: addDays(fromDate, 2), weight: "78" },
      ],
      previousWeight: null,
      error: undefined,
      isLoading: false,
    });

    render(<WeightStatsSection />);
    await user.selectOptions(screen.getByRole("combobox", { name: "statistics.range_label" }), "7");
    const points = getChartPoints();
    const formatter = chartMock.formatter;
    expect(formatter).toBeDefined();

    expect(
      formatter?.(80, "statistics.weight_series", { dataKey: "weight", payload: points[0] }),
    ).toEqual(["80 kg", "statistics.weight_recorded"]);
    expect(
      formatter?.(79, "statistics.weight_series", { dataKey: "weight", payload: points[1] }),
    ).toEqual(["79 kg", "statistics.weight_interpolated"]);
    expect(
      formatter?.(78, "statistics.weight_series", { dataKey: "weight", payload: points[3] }),
    ).toEqual(["78 kg", "statistics.weight_carried_forward"]);
    expect(
      formatter?.(1800, "statistics.kcal_series", { dataKey: "kcal", payload: points[0] }),
    ).toEqual(["1,800 kcal", "statistics.kcal_series"]);
  });

  it("limits a custom range to 365 days", async () => {
    const user = userEvent.setup();
    render(<WeightStatsSection />);

    await user.selectOptions(
      screen.getByRole("combobox", { name: "statistics.range_label" }),
      "custom",
    );
    const daysInput = screen.getByRole("spinbutton", { name: "statistics.custom_days_label" });
    fireEvent.change(daysInput, { target: { value: "400" } });

    await waitFor(() => expect(daysInput).toHaveValue(365));
    const toDate = getLocalDateString();
    expect(useWeightStats).toHaveBeenLastCalledWith(addDays(toDate, -364), toDate);
  });
});

function getChartPoints(): ChartPoint[] {
  return JSON.parse(screen.getByTestId("weight-chart").textContent ?? "") as ChartPoint[];
}
