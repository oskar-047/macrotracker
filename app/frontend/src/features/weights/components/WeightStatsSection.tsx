import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Line } from "recharts";

import type { DaySummaryApiResponse } from "@/features/days/api/days.types";
import { useDaySummaries } from "@/features/days/hooks/useDaySummaries";
import { StatsChart } from "@/shared/components/StatsChart";
import { StatsHeader } from "@/shared/components/StatsHeader";
import { StatsToggle } from "@/shared/components/StatsToggle";
import { useStatsRange } from "@/shared/hooks/useStatsRange";
import { addDays } from "@/shared/lib/date/getLocalDateString";
import { formatChartValue } from "@/shared/lib/formatChartValue";

import type { WeightApiResponse } from "../api/weights.types";
import { useWeightStats } from "../hooks/useWeightStats";

type WeightChartPoint = {
  date: string;
  weight: number | null;
  weightSource: "recorded" | "interpolated" | "carried_forward" | null;
  kcal: number | null;
};

export function WeightStatsSection() {
  const { i18n, t } = useTranslation("weights");
  const language = i18n.resolvedLanguage ?? i18n.language;
  const { fromDate, toDate, rangeDays, controls } = useStatsRange();
  const [showKcal, setShowKcal] = useState(false);
  const [interpolateWeight, setInterpolateWeight] = useState(true);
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

  return (
    <section
      aria-labelledby="weight-statistics-title"
      className="mt-layout-section border-border-subtle pt-layout-section border-t"
    >
      <StatsHeader {...controls}>
        <h2
          className="text-text-primary text-xl font-bold tracking-tight"
          id="weight-statistics-title"
        >
          {t("statistics.title")}
        </h2>
      </StatsHeader>

      <StatsChart
        data={chartData}
        emptyMessage={hasWeightData ? undefined : t("statistics.empty")}
        error={weightStatsQuery.error ?? daySummariesQuery.error}
        isLoading={weightStatsQuery.isLoading || daySummariesQuery.isLoading}
        label={t("statistics.chart_label")}
        leftAxis="kg"
        leftDomain={weightDomain}
        rightAxis={showKcal ? "kcal" : undefined}
        showLegend
        tooltipFormatter={(value, name, item) => {
          if (item.dataKey === "weight") {
            const point = item.payload as WeightChartPoint;
            return [
              formatChartValue(Number(value), "kg", language),
              t(`statistics.weight_${point.weightSource}`),
            ];
          }

          return [formatChartValue(Number(value), "kcal", language), name];
        }}
      >
        <Line
          connectNulls={false}
          dataKey="weight"
          dot={!interpolateWeight || rangeDays === 1 ? { r: 3 } : false}
          isAnimationActive={false}
          name={t("statistics.weight_series")}
          stroke="var(--chart-weight-line)"
          strokeWidth={3}
          type="linear"
          yAxisId="kg"
        />
        {showKcal ? (
          <Line
            dataKey="kcal"
            dot={rangeDays === 1}
            isAnimationActive={false}
            name={t("statistics.kcal_series")}
            stroke="var(--chart-kcal-line)"
            strokeWidth={2}
            type="linear"
            yAxisId="kcal"
          />
        ) : null}
      </StatsChart>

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
        <StatsToggle pressed={showKcal} onToggle={() => setShowKcal((current) => !current)}>
          {showKcal ? t("statistics.hide_kcal") : t("statistics.show_kcal")}
        </StatsToggle>
      </div>
    </section>
  );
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
