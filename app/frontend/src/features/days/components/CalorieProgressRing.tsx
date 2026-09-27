type CalorieProgressRingProps = {
  ariaLabel: string;
  consumedLabel: string;
  objectiveLabel: string;
  progress: number;
  overageProgress: number;
};

const PRIMARY_RING_RADIUS = 50;
const OVERAGE_RING_RADIUS = 58;
const PRIMARY_CIRCUMFERENCE = 2 * Math.PI * PRIMARY_RING_RADIUS;
const OVERAGE_CIRCUMFERENCE = 2 * Math.PI * OVERAGE_RING_RADIUS;

export function CalorieProgressRing({
  ariaLabel,
  consumedLabel,
  objectiveLabel,
  progress,
  overageProgress,
}: CalorieProgressRingProps) {
  const normalizedProgress = Math.min(Math.max(progress, 0), 100);
  const normalizedOverage = Math.min(Math.max(overageProgress, 0), 100);
  const hasOverage = normalizedOverage > 0;

  return (
    <div aria-label={ariaLabel} className="size-chart-calorie-ring relative shrink-0" role="img">
      <svg aria-hidden="true" className="size-full -rotate-90" viewBox="0 0 120 120">
        <circle
          className="stroke-progress-track"
          cx="60"
          cy="60"
          fill="none"
          r={PRIMARY_RING_RADIUS}
          strokeWidth="10"
        />
        <circle
          className="stroke-nutrient-kcal"
          cx="60"
          cy="60"
          fill="none"
          r={PRIMARY_RING_RADIUS}
          strokeDasharray={PRIMARY_CIRCUMFERENCE}
          strokeDashoffset={PRIMARY_CIRCUMFERENCE * (1 - normalizedProgress / 100)}
          strokeWidth="10"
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
            strokeWidth="3"
          />
        ) : null}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div>
          <strong className="text-dashboard-metric text-text-primary block leading-none tracking-tight">
            {consumedLabel}
          </strong>
          <span className="text-text-muted mt-2 block text-sm font-bold">
            / {objectiveLabel} <span translate="no">kcal</span>
          </span>
        </div>
      </div>
    </div>
  );
}
