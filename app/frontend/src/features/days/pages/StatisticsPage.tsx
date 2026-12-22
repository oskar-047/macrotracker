import { Fragment, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Line, ReferenceLine } from "recharts";

import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { StatsChart } from "@/shared/components/StatsChart";
import { StatsHeader } from "@/shared/components/StatsHeader";
import { StatsToggle } from "@/shared/components/StatsToggle";
import { useStatsRange } from "@/shared/hooks/useStatsRange";
import { formatChartValue } from "@/shared/lib/formatChartValue";

import { useDaySummaries } from "../hooks/useDaySummaries";

const NUTRIENTS = ["kcal", "protein", "carbs", "fat"] as const;

export function StatisticsPage() {
  const { t, i18n } = useTranslation("days");
  const language = i18n.resolvedLanguage ?? i18n.language;
  const { fromDate, toDate, controls } = useStatsRange();
  const { summaries, isLoading, error } = useDaySummaries(fromDate, toDate);
  const { currentUser } = useCurrentUser();
  const [visible, setVisible] = useState({ kcal: true, protein: false, carbs: false, fat: false });
  const [showObjectives, setShowObjectives] = useState(false);

  const chartData = useMemo(
    () =>
      summaries.map(({ date, nutrition }) => ({
        date,
        kcal: Number(nutrition.kcal),
        protein: Number(nutrition.protein),
        carbs: Number(nutrition.carbs),
        fat: Number(nutrition.fat),
      })),
    [summaries],
  );
  const hasData = chartData.some((point) => NUTRIENTS.some((key) => point[key] > 0));
  const series = NUTRIENTS.map(
    (key) =>
      ({
        key,
        label: key === "kcal" ? "kcal" : t(`macronutrients.${key}.label`),
        color: `var(--nutrient-${key})`,
        unit: key === "kcal" ? "kcal" : "g",
        objective: showObjectives && currentUser ? Number(currentUser[`${key}_objective`]) : 0,
      }) as const,
  );
  const activeSeries = series.filter(({ key }) => visible[key]);
  const showBothAxes = visible.kcal && activeSeries.length > 1;

  let emptyMessage: string | undefined;
  if (activeSeries.length === 0) {
    emptyMessage = t("statistics.no_selection");
  } else if (!hasData) {
    emptyMessage = t("statistics.empty");
  }

  return (
    <main className="border-border-subtle rounded-dashboard-card bg-surface-card p-layout-card border">
      <StatsHeader {...controls}>
        <h1 className="text-dashboard-title text-text-primary leading-none font-bold tracking-tight">
          {t("statistics.title")}
        </h1>
      </StatsHeader>

      <StatsChart
        data={chartData}
        emptyMessage={emptyMessage}
        error={error}
        isLoading={isLoading}
        label={t("statistics.chart_label")}
        leftAxis={visible.kcal ? "kcal" : "g"}
        rightAxis={showBothAxes ? "g" : undefined}
        tooltipFormatter={(value, _name, item) => {
          const metric = activeSeries.find(({ key }) => key === item.dataKey);
          if (!metric) return null;

          const amount = formatChartValue(Number(value), metric.unit, language);
          return metric.objective > 0
            ? `${amount} / ${formatChartValue(metric.objective, metric.unit, language)}`
            : amount;
        }}
      >
        {activeSeries.map(({ key, label, unit, color, objective }) => (
          <Fragment key={key}>
            {objective > 0 ? (
              <ReferenceLine
                ifOverflow="extendDomain"
                stroke={color}
                strokeDasharray="6 4"
                strokeWidth={2}
                y={objective}
                yAxisId={unit}
              />
            ) : null}
            <Line
              dataKey={key}
              dot={chartData.length === 1}
              isAnimationActive={false}
              name={label}
              stroke={color}
              strokeWidth={2}
              type="linear"
              yAxisId={unit}
            />
          </Fragment>
        ))}
      </StatsChart>

      <div className="mt-4 flex flex-wrap gap-2 [&>button]:grow">
        {series.map(({ key, color, label }) => (
          <StatsToggle
            key={key}
            pressed={visible[key]}
            onToggle={() => setVisible((current) => ({ ...current, [key]: !current[key] }))}
          >
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            {label}
          </StatsToggle>
        ))}
        <StatsToggle
          pressed={showObjectives}
          onToggle={() => setShowObjectives((current) => !current)}
        >
          <span aria-hidden="true" className="w-5 border-t-2 border-dashed" />
          {t("statistics.objectives")}
        </StatsToggle>
      </div>
    </main>
  );
}
