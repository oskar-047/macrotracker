import type { ComponentPropsWithoutRef } from "react";

type IconButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "aria-label" | "children" | "className" | "type"
> & {
  icon: "edit" | "delete";
  label: string;
};

const iconStyles = {
  edit: {
    focus: "focus-visible:outline-accent",
    mask: "bg-accent mask-[url('/edit.svg')]",
  },
  delete: {
    focus: "focus-visible:outline-status-danger",
    mask: "bg-status-danger mask-[url('/bin.png')]",
  },
};

export function IconButton({ icon, label, onClick, ...props }: IconButtonProps) {
  const styles = iconStyles[icon];

  return (
    <button
      {...props}
      aria-label={label}
      className={`${styles.focus} rounded-dashboard-control flex size-8.5 cursor-pointer items-center justify-center transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 enabled:hover:scale-110 enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none md:size-10.5`}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      type="button"
    >
      <span
        aria-hidden="true"
        className={`${styles.mask} size-6 mask-contain mask-center mask-no-repeat md:size-7.5`}
      />
    </button>
  );
}
