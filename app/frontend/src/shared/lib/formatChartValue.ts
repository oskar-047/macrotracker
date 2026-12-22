export type ChartUnit = "kg" | "kcal" | "g";

export function formatChartValue(
  value: number,
  unit: ChartUnit,
  language: string,
  compact = false,
): string {
  const abbreviate = compact && unit === "kcal" && value >= 1000;
  const formatted = new Intl.NumberFormat(language, {
    maximumFractionDigits: unit === "kcal" && !abbreviate ? 0 : 1,
  }).format(abbreviate ? value / 1000 : value);

  if (abbreviate) {
    return `${formatted}k`;
  }

  return compact && unit === "kg" ? formatted : `${formatted} ${unit}`;
}
