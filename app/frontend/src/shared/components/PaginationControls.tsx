import { useTranslation } from "react-i18next";

type PaginationControlsProps = {
  page: number;
  perPage: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function PaginationControls({
  page,
  perPage,
  total,
  onPageChange,
}: PaginationControlsProps) {
  const { t } = useTranslation("common");
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="mt-layout-section flex flex-wrap items-center justify-between gap-3">
      <button
        className="h-control-date rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-soft active:bg-surface-soft focus-visible:outline-accent cursor-pointer border px-4 text-sm font-bold transition hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        type="button"
      >
        {t("pagination.previous")}
      </button>
      <span className="text-text-muted text-sm font-bold">
        {t("pagination.status", { page, total: totalPages })}
      </span>
      <button
        className="h-control-date rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-soft active:bg-surface-soft focus-visible:outline-accent cursor-pointer border px-4 text-sm font-bold transition hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        type="button"
      >
        {t("pagination.next")}
      </button>
    </div>
  );
}
