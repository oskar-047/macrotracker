import { useMealTypeOptions } from "../hooks/useMealTypeOptions";
import type { MealType } from "../model/mealTypes";

type MealTypeSelectProps = {
  value: MealType;
  onChange: (mealType: MealType) => void;
  disabled?: boolean;
};

export function MealTypeSelect({ value, onChange, disabled = false }: MealTypeSelectProps) {
  const options = useMealTypeOptions();

  return (
    <select
      className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus:border-accent focus-visible:outline-accent w-full min-w-0 cursor-pointer border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as MealType)}
      value={value}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
