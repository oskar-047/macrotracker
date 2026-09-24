export type ObjectiveProgress = {
  consumed: number;
  objective: number;
  completion: number;
  percentage: number;
  remaining: number;
  overage: number;
  isOverObjective: boolean;
};

export function getObjectiveProgress(
  consumedValue: string | undefined,
  objectiveValue: string | undefined,
): ObjectiveProgress | null {
  const consumed = toNonNegativeNumber(consumedValue);
  const objective = toNonNegativeNumber(objectiveValue);

  if (consumed === null || objective === null || objective === 0) {
    return null;
  }

  const rawProgress = consumed / objective;
  const completion = Math.min(rawProgress, 1);
  const overage = Math.max(consumed - objective, 0);

  return {
    consumed,
    objective,
    completion,
    percentage: Math.round(completion * 100),
    remaining: Math.max(objective - consumed, 0),
    overage,
    isOverObjective: overage > 0,
  };
}

function toNonNegativeNumber(value: string | undefined): number | null {
  if (value === undefined) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : null;
}
