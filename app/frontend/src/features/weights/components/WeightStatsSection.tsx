import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DaySummaryApiResponse } from "@/features/days/api/days.types";
import { useDaySummaries } from "@/features/days/hooks/useDaySummaries";
import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import type { WeightApiResponse } from "../api/weights.types";
import { useWeightStats } from "../hooks/useWeightStats";

type RangeSelection = "7" | "14" | "30" | "90" | "custom";

type WeightChartPoint = {
  date: string;
  weight: number | null;
  weightSource: "recorded" | "interpolated" | "carried_forward" | null;
  kcal: number | null;
};

const rangeOptions: RangeSelection[] = ["7", "14", "30", "90", "custom"];
const MIN_CUSTOM_DAYS = 1;
const MAX_CUSTOM_DAYS = 365;
const CUSTOM_DAYS_DEBOUNCE_MILLISECONDS = 300;
const EXPANDED_CHART_MEDIA_QUERY = "(min-width: 48rem)";

export function WeightStatsSection() {
  const { i18n, t } = useTranslation("weights");
  const isExpandedChart = useMediaQuery(EXPANDED_CHART_MEDIA_QUERY);
  const [rangeSelection, setRangeSelection] = useState<RangeSelection>("30");
  const [customDays, setCustomDays] = useState("30");
  const [showKcal, setShowKcal] = useState(false);
  const [interpolateWeight, setInterpolateWeight] = useState(true);
  const debouncedCustomDays = useDebouncedValue(customDays, CUSTOM_DAYS_DEBOUNCE_MILLISECONDS);
  const language = i18n.resolvedLanguage ?? i18n.language;
  const rangeDays = getRangeDays(rangeSelection, debouncedCustomDays);
  const toDate = getLocalDateString();
  const fromDate = addDays(toDate, -(rangeDays - 1));
  const weightStatsQuery = useWeightStats(fromDate, toDate);
  const daySummariesQuery = useDaySummaries(fromDate, toDate);
  const chartData = useMemo(
    () =>
      buildChartData(
        fromDate,
        rangeDays,
        weightStatsQuery.weights,
        weightStatsQuery.previousWeight,
        daySummariesQuery.summaries,
        interpolateWeight,
      ),
    [
      daySummariesQuery.summaries,
      fromDate,
      interpolateWeight,
      rangeDays,
      weightStatsQuery.previousWeight,
      weightStatsQuery.weights,
    ],
  );
  const weightDomain = useMemo(() => getWeightDomain(chartData), [chartData]);
  const hasWeightData = chartData.some((point) => point.weight !== null);

  useEffect(() => {
    const parsedDays = Number(debouncedCustomDays);

    if (rangeSelection === "custom" && parsedDays > MAX_CUSTOM_DAYS) {
      setCustomDays(String(MAX_CUSTOM_DAYS));
    }
  }, [debouncedCustomDays, rangeSelection]);

  return (
    <section
      aria-labelledby="weight-statistics-title"
      className="mt-layout-section border-border-subtle pt-layout-section border-t"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2
            className="text-text-primary text-xl font-bold tracking-tight"
            id="weight-statistics-title"
          >
            {t("statistics.title")}
          </h2>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end md:w-auto">
          <label className="text-text-muted grid w-full gap-2 text-xs font-bold sm:w-auto">
            {t("statistics.range_label")}
            <select
              className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full cursor-pointer border px-3 text-sm transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-w-36"
              onChange={(event) => setRangeSelection(event.target.value as RangeSelection)}
              value={rangeSelection}
            >
              {rangeOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "custom"
                    ? t("statistics.range_custom")
                    : t("statistics.range_days", { count: Number(option) })}
                </option>
              ))}
            </select>
          </label>
          {rangeSelection === "custom" ? (
            <label className="text-text-muted grid w-full gap-2 text-xs font-bold sm:w-auto">
              {t("statistics.custom_days_label")}
              <input
                className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full border px-3 text-sm font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-28"
                max={MAX_CUSTOM_DAYS}
                min={MIN_CUSTOM_DAYS}
                onChange={(event) => setCustomDays(event.target.value)}
                type="number"
                value={customDays}
              />
            </label>
          ) : null}
        </div>
      </div>

      <ApiErrorMessage error={weightStatsQuery.error ?? daySummariesQuery.error} />

      <div className="mt-layout-section rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-dense sm:p-layout-card-compact min-w-0 border">
        {weightStatsQuery.isLoading || daySummariesQuery.isLoading ? (
          <div className="h-chart-weight text-text-muted grid place-items-center text-sm">
            {t("statistics.loading")}
          </div>
        ) : hasWeightData ? (
          <div
            aria-label={t("statistics.chart_label")}
            className="h-chart-weight w-full"
            role="img"
          >
            <ResponsiveContainer debounce={80} height="100%" width="100%">
              <LineChart
                data={chartData}
                margin={
                  isExpandedChart
                    ? { bottom: 8, left: 4, right: 8, top: 8 }
                    : { bottom: 4, left: 0, right: 0, top: 4 }
                }
              >
                <CartesianGrid
                  stroke="var(--chart-grid)"
                  strokeDasharray="3 3"
                  vertical={isExpandedChart}
                />
                <XAxis
                  axisLine={{ stroke: "var(--chart-axis)" }}
                  dataKey="date"
                  height={isExpandedChart ? 34 : 30}
                  interval="preserveStartEnd"
                  minTickGap={isExpandedChart ? 32 : 18}
                  tick={{ fill: "var(--chart-axis)", fontSize: isExpandedChart ? 12 : 10 }}
                  tickFormatter={(value) =>
                    formatChartDate(String(value), language, !isExpandedChart)
                  }
                  tickLine={{ stroke: "var(--chart-axis)" }}
                  tickMargin={8}
                />
                <YAxis
                  axisLine={isExpandedChart ? { stroke: "var(--chart-axis)" } : false}
                  domain={weightDomain}
                  tick={{ fill: "var(--chart-axis)", fontSize: isExpandedChart ? 12 : 10 }}
                  tickCount={isExpandedChart ? 5 : 4}
                  tickFormatter={(value) =>
                    formatWeightTick(Number(value), language, isExpandedChart)
                  }
                  tickLine={isExpandedChart ? { stroke: "var(--chart-axis)" } : false}
                  width={isExpandedChart ? 60 : 34}
                  yAxisId="weight"
                />
                {showKcal ? (
                  <YAxis
                    axisLine={isExpandedChart ? { stroke: "var(--chart-axis)" } : false}
                    domain={[0, "auto"]}
                    orientation="right"
                    tick={{ fill: "var(--chart-axis)", fontSize: isExpandedChart ? 12 : 10 }}
                    tickCount={isExpandedChart ? 5 : 4}
                    tickFormatter={(value) =>
                      formatKcalTick(Number(value), language, !isExpandedChart)
                    }
                    tickLine={isExpandedChart ? { stroke: "var(--chart-axis)" } : false}
                    width={isExpandedChart ? 76 : 34}
                    yAxisId="kcal"
                  />
                ) : null}
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface-floating)",
                    borderColor: "var(--border-subtle)",
                    borderRadius: "var(--radius-dashboard-control)",
                    color: "var(--text-primary)",
                  }}
                  formatter={(value, name, item) => {
                    if (item.dataKey === "weight") {
                      const point = item.payload as WeightChartPoint;
                      return [
                        formatWeightTick(Number(value), language, true),
                        t(`statistics.weight_${point.weightSource}`),
                      ];
                    }

                    return [formatKcalTick(Number(value), language, false), name];
                  }}
                  labelFormatter={(value) => formatChartDate(String(value), language, false)}
                />
                <Legend
                  iconSize={isExpandedChart ? 14 : 10}
                  wrapperStyle={{
                    fontSize: isExpandedChart ? "0.75rem" : "0.6875rem",
                    paddingTop: isExpandedChart ? "0.5rem" : "0.375rem",
                  }}
                />
                <Line
                  connectNulls={false}
                  dataKey="weight"
                  dot={interpolateWeight ? false : { r: 3 }}
                  isAnimationActive={false}
                  name={t("statistics.weight_series")}
                  stroke="var(--chart-weight-line)"
                  strokeWidth={3}
                  type="linear"
                  yAxisId="weight"
                />
                {showKcal ? (
                  <Line
                    connectNulls={false}
                    dataKey="kcal"
                    dot={false}
                    isAnimationActive={false}
                    name={t("statistics.kcal_series")}
                    stroke="var(--chart-kcal-line)"
                    strokeWidth={2}
                    type="linear"
                    yAxisId="kcal"
                  />
                ) : null}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-chart-weight text-text-muted grid place-items-center text-center text-sm">
            {t("statistics.empty")}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="text-text-primary flex cursor-pointer items-center gap-2 text-sm">
          <input
            checked={interpolateWeight}
            className="accent-accent focus-visible:outline-accent h-4 w-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            onChange={(event) => setInterpolateWeight(event.target.checked)}
            type="checkbox"
          />
          {t("statistics.interpolate_weight")}
        </label>
        <button
          aria-pressed={showKcal}
          className={`h-control-icon rounded-dashboard-control focus-visible:outline-accent w-full cursor-pointer border px-4 text-sm font-bold transition hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.02] sm:w-auto ${
            showKcal
              ? "border-accent bg-accent text-text-inverse"
              : "border-border-subtle bg-surface-card text-text-primary hover:bg-surface-soft active:bg-surface-soft"
          }`}
          onClick={() => setShowKcal((currentValue) => !currentValue)}
          type="button"
        >
          {showKcal ? t("statistics.hide_kcal") : t("statistics.show_kcal")}
        </button>
      </div>
    </section>
  );
}

function getRangeDays(selection: RangeSelection, customDays: string): number {
  if (selection !== "custom") {
    return Number(selection);
  }

  const parsedDays = Number.parseInt(customDays, 10);
  if (!Number.isFinite(parsedDays)) {
    return 30;
  }

  return Math.min(Math.max(parsedDays, MIN_CUSTOM_DAYS), MAX_CUSTOM_DAYS);
}

function buildChartData(
  fromDate: string,
  rangeDays: number,
  weights: WeightApiResponse[],
  previousWeight: WeightApiResponse | null,
  daySummaries: DaySummaryApiResponse[],
  interpolateWeight: boolean,
): WeightChartPoint[] {
  const measurements = [...(previousWeight ? [previousWeight] : []), ...weights]
    .sort((first, second) => first.date.localeCompare(second.date))
    .map((measurement) => ({
      date: measurement.date,
      day: Date.parse(measurement.date) / 86_400_000,
      weight: Number(measurement.weight),
    }));
  const kcalByDate = new Map(
    daySummaries.map((summary) => [summary.date, Number(summary.nutrition.kcal)]),
  );
  let nextMeasurementIndex = 0;

  return Array.from({ length: rangeDays }, (_, index) => {
    const date = addDays(fromDate, index);
    const day = Date.parse(date) / 86_400_000;

    while (
      nextMeasurementIndex < measurements.length &&
      measurements[nextMeasurementIndex].date <= date
    ) {
      nextMeasurementIndex += 1;
    }

    const previous = measurements[nextMeasurementIndex - 1];
    const next = measurements[nextMeasurementIndex];
    let weight: number | null = null;
    let weightSource: WeightChartPoint["weightSource"] = null;

    if (previous?.date === date) {
      weight = previous.weight;
      weightSource = "recorded";
    } else if (interpolateWeight && previous) {
      if (next) {
        const fraction = (day - previous.day) / (next.day - previous.day);
        weight = previous.weight + (next.weight - previous.weight) * fraction;
        weightSource = "interpolated";
      } else {
        weight = previous.weight;
        weightSource = "carried_forward";
      }
    }

    return {
      date,
      weight,
      weightSource,
      kcal: kcalByDate.get(date) ?? null,
    };
  });
}

function getWeightDomain(data: WeightChartPoint[]): [number, number] {
  const weights = data.flatMap((point) => (point.weight === null ? [] : [point.weight]));

  if (weights.length === 0) {
    return [0, 1];
  }

  const minimum = Math.min(...weights);
  const maximum = Math.max(...weights);
  const margin = Math.max(1, (maximum - minimum) * 0.15);
  const lowerBound = Math.max(0, Math.floor((minimum - margin) * 2) / 2);
  const upperBound = Math.ceil((maximum + margin) * 2) / 2;

  return [lowerBound, upperBound];
}

function formatChartDate(date: string, language: string, compact: boolean): string {
  return new Intl.DateTimeFormat(language, {
    day: "2-digit",
    month: compact ? "2-digit" : "short",
  }).format(new Date(`${date}T12:00:00`));
}

function formatWeightTick(weight: number, language: string, includeUnit: boolean): string {
  const formattedWeight = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(
    weight,
  );

  return includeUnit ? `${formattedWeight} kg` : formattedWeight;
}

function formatKcalTick(kcal: number, language: string, compact: boolean): string {
  if (compact && Math.abs(kcal) >= 1000) {
    const formattedKcal = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(
      kcal / 1000,
    );

    return `${formattedKcal}k`;
  }

  const formattedKcal = new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(kcal);

  return `${formattedKcal} kcal`;
}
