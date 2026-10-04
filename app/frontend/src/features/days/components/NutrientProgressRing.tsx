type NutrientProgressRingProps = {
  ariaLabel: string;
  consumedLabel: string;
  objectiveLabel: string;
  progress: number;
  overageProgress: number;
  size: "large" | "small";
  nutrient: "kcal" | "protein" | "carbs" | "fat";
  unit: string;
};

const sizeStyles = {
  large: {
    ring: "size-chart-nutrition-calorie-ring",
    consumed: "text-dashboard-metric",
    objective: "text-nutrition-ring-large-objective",
  },
  small: {
    ring: "max-w-chart-nutrition-macro-ring aspect-square w-full",
    consumed: "text-nutrition-ring-small-consumed",
    objective: "text-nutrition-ring-small-objective",
  },
};

const nutrientStyles = {
  kcal: "stroke-nutrient-kcal",
  protein: "stroke-nutrient-protein",
  carbs: "stroke-nutrient-carbs",
  fat: "stroke-nutrient-fat",
};

const PRIMARY_RING_RADIUS = 50;
const OVERAGE_RING_RADIUS = 57.8;
const PRIMARY_CIRCUMFERENCE = 2 * Math.PI * PRIMARY_RING_RADIUS;
const OVERAGE_CIRCUMFERENCE = 2 * Math.PI * OVERAGE_RING_RADIUS;

export function NutrientProgressRing({
  ariaLabel,
  consumedLabel,
  objectiveLabel,
  progress,
  overageProgress,
  size,
  nutrient,
  unit,
}: NutrientProgressRingProps) {
  const normalizedProgress = Math.min(Math.max(progress, 0), 100);
  const normalizedOverage = Math.min(Math.max(overageProgress, 0), 100);
  const hasOverage = normalizedOverage > 0;
  const styles = sizeStyles[size];

  return (
    <div aria-label={ariaLabel} className={`${styles.ring} relative shrink-0`} role="img">
      <svg aria-hidden="true" className="size-full -rotate-90" viewBox="0 0 120 120">
        <circle
          className="stroke-progress-track"
          cx="60"
          cy="60"
          fill="none"
          r={PRIMARY_RING_RADIUS}
          strokeWidth="12"
        />
        <circle
          className={nutrientStyles[nutrient]}
          cx="60"
          cy="60"
          fill="none"
          r={PRIMARY_RING_RADIUS}
          strokeDasharray={PRIMARY_CIRCUMFERENCE}
          strokeDashoffset={PRIMARY_CIRCUMFERENCE * (1 - normalizedProgress / 100)}
          strokeWidth="12"
        />
        {hasOverage ? (
          <circle
            className="stroke-status-danger"
            cx="60"
            cy="60"
            fill="none"
            r={OVERAGE_RING_RADIUS}
            strokeDasharray={OVERAGE_CIRCUMFERENCE}
            strokeDashoffset={OVERAGE_CIRCUMFERENCE * (1 - normalizedOverage / 100)}
            strokeWidth="3.6"
          />
        ) : null}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div>
          <strong
            className={`${styles.consumed} text-text-primary block leading-none tracking-tight`}
          >
            {consumedLabel}
          </strong>
          <span className={`${styles.objective} text-text-muted mt-1 block font-bold`}>
            / {objectiveLabel} {unit ? <span translate="no">{unit}</span> : null}
          </span>
        </div>
      </div>
    </div>
  );
}
