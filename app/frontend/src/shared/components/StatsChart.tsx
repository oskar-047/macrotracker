import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid,
  Legend,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipProps,
  XAxis,
  YAxis,
} from "recharts";

import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { type ChartUnit, formatChartValue } from "@/shared/lib/formatChartValue";

import { ApiErrorMessage } from "./ApiErrorMessage";

type StatsChartProps = {
  children: ReactNode;
  data: { date: string }[];
  label: string;
  isLoading: boolean;
  error: unknown;
  emptyMessage?: string;
  leftAxis: ChartUnit;
  rightAxis?: ChartUnit;
  leftDomain?: [number, number];
  tooltipFormatter: TooltipProps["formatter"];
  showLegend?: boolean;
};

export function StatsChart({
  children,
  data,
  label,
  isLoading,
  error,
  emptyMessage,
  leftAxis,
  rightAxis,
  leftDomain,
  tooltipFormatter,
  showLegend = false,
}: StatsChartProps) {
  const { i18n, t } = useTranslation("common");
  const language = i18n.resolvedLanguage ?? i18n.language;
  const expanded = useMediaQuery("(min-width: 48rem)");
  const axes = rightAxis ? [leftAxis, rightAxis] : [leftAxis];
  const tick = { fill: "var(--chart-axis)", fontSize: expanded ? 12 : 10 };
  const axisLine = { stroke: "var(--chart-axis)" };
  const tickDate = new Intl.DateTimeFormat(language, {
    day: "2-digit",
    month: expanded ? "short" : "2-digit",
  });
  const tooltipDate = new Intl.DateTimeFormat(language, { dateStyle: "medium" });
  const statusMessage = isLoading ? t("statistics.loading") : emptyMessage;

  return (
    <div className="mt-layout-section rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-dense sm:p-layout-card-compact min-w-0 border">
      <ApiErrorMessage error={error} />
      {statusMessage ? (
        !error && (
          <p
            className="h-stats-chart text-text-muted grid place-items-center text-center text-sm"
            role="status"
          >
            {statusMessage}
          </p>
        )
      ) : (
        <div aria-label={label} className="h-stats-chart w-full" role="img">
          <ResponsiveContainer debounce={80} height="100%" width="100%">
            <LineChart
              data={data}
              margin={
                expanded
                  ? { bottom: 8, left: 4, right: 8, top: 8 }
                  : { bottom: 4, left: 0, right: 0, top: 4 }
              }
            >
              <CartesianGrid
                stroke="var(--chart-grid)"
                strokeDasharray="3 3"
                vertical={expanded}
                yAxisId={leftAxis}
              />
              <XAxis
                axisLine={axisLine}
                dataKey="date"
                height={expanded ? 34 : 30}
                interval="preserveStartEnd"
                minTickGap={expanded ? 32 : 18}
                tick={tick}
                tickFormatter={(value) => tickDate.format(new Date(`${value}T12:00:00`))}
                tickLine={axisLine}
                tickMargin={8}
              />
              {axes.map((unit) => (
                <YAxis
                  key={unit}
                  axisLine={expanded && axisLine}
                  domain={unit === leftAxis && leftDomain ? leftDomain : [0, "auto"]}
                  orientation={unit === leftAxis ? "left" : "right"}
                  tick={tick}
                  tickCount={expanded ? 5 : 4}
                  tickFormatter={(value) =>
                    formatChartValue(Number(value), unit, language, !expanded)
                  }
                  tickLine={expanded && axisLine}
                  width="auto"
                  yAxisId={unit}
                />
              ))}
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface-floating)",
                  borderColor: "var(--border-subtle)",
                  borderRadius: "var(--radius-dashboard-control)",
                  color: "var(--text-primary)",
                  fontSize: expanded ? "0.875rem" : "0.75rem",
                  whiteSpace: "normal",
                }}
                formatter={tooltipFormatter}
                labelFormatter={(value) => tooltipDate.format(new Date(`${value}T12:00:00`))}
                wrapperStyle={{ maxWidth: "100%" }}
              />
              {showLegend ? (
                <Legend
                  iconSize={expanded ? 14 : 10}
                  wrapperStyle={{
                    fontSize: expanded ? "0.75rem" : "0.6875rem",
                    paddingTop: "0.5rem",
                  }}
                />
              ) : null}
              {children}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
