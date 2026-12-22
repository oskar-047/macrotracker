import type { ReactNode } from "react";

type StatsToggleProps = {
  children: ReactNode;
  pressed: boolean;
  onToggle: () => void;
};

export function StatsToggle({ children, pressed, onToggle }: StatsToggleProps) {
  return (
    <button
      aria-pressed={pressed}
      className={`min-h-control-icon rounded-dashboard-control text-text-primary focus-visible:outline-accent inline-flex cursor-pointer items-center justify-center gap-2 border px-3 py-2 text-sm font-bold transition hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.02] ${
        pressed
          ? "border-accent bg-accent/10 hover:bg-accent/15 active:bg-accent/15"
          : "border-border-subtle bg-surface-card hover:bg-surface-soft active:bg-surface-soft"
      }`}
      onClick={onToggle}
      type="button"
    >
      {children}
    </button>
  );
}
