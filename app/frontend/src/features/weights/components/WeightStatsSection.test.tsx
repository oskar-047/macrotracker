import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDaySummaries } from "@/features/days/hooks/useDaySummaries";
import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import { useWeightStats } from "../hooks/useWeightStats";
import { WeightStatsSection } from "./WeightStatsSection";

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
  LineChart: ({ data }: { data: unknown }) => (
    <div data-testid="weight-chart">{JSON.stringify(data)}</div>
  ),
  CartesianGrid: () => null,
  Legend: () => null,
  Line: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

beforeEach(() => {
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

  it("uses the selected range and carries forward weights in chart data", async () => {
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
    const points = JSON.parse(screen.getByTestId("weight-chart").textContent ?? "") as Array<{
      date: string;
      weight: number | null;
      kcal: number | null;
    }>;
    expect(points).toHaveLength(7);
    expect(points[0]).toEqual({ date: fromDate, weight: 79.5, kcal: null });
    expect(points[1].weight).toBe(79.5);
    expect(points[2]).toEqual({ date: recordedDate, weight: 80.5, kcal: 1800 });
    expect(points[3].weight).toBe(80.5);

    await user.click(screen.getByRole("button", { name: "statistics.show_kcal" }));
    expect(screen.getByRole("button", { name: "statistics.hide_kcal" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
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
