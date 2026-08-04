import { useTranslation } from "react-i18next";

import { useTheme } from "../useTheme";

type ThemeSelectProps = {
  className?: string;
};

export function ThemeSelect({ className }: ThemeSelectProps) {
  const { theme, themes, setTheme } = useTheme();
  const { t } = useTranslation("common");

  return (
    <label
      className={["text-text-muted flex flex-col gap-2 text-sm", className]
        .filter(Boolean)
        .join(" ")}
    >
      {t("theme.select_label")}
      <select
        className="border-border-subtle bg-surface-card text-text-primary focus:border-accent w-full rounded-md border px-3 py-2 transition outline-none"
        value={theme}
        onChange={(event) => setTheme(event.target.value as (typeof themes)[number])}
      >
        {themes.map((themeName) => (
          <option key={themeName} value={themeName}>
            {t(`theme.names.${themeName}`, { defaultValue: themeName })}
          </option>
        ))}
      </select>
    </label>
  );
}
