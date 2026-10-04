import type { ChangeEvent } from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

function formatLanguageLabel(languageCode: string, uiLanguage: string): string {
  try {
    const displayNames = new Intl.DisplayNames([uiLanguage], { type: "language" });
    return displayNames.of(languageCode) ?? languageCode;
  } catch {
    return languageCode;
  }
}

type LanguageSelectProps = {
  className?: string;
  labelClassName?: string;
  selectClassName?: string;
};

export function LanguageSelect({
  className,
  labelClassName,
  selectClassName,
}: LanguageSelectProps) {
  const { i18n, t } = useTranslation();
  const selectedLanguage = i18n.resolvedLanguage ?? i18n.language;

  const availableLanguages = useMemo(() => {
    const resourceLanguages = Object.keys(i18n.options.resources ?? {});
    const supportedLanguages = Array.isArray(i18n.options.supportedLngs)
      ? i18n.options.supportedLngs.filter((languageCode: string) => languageCode !== "cimode")
      : [];
    const uniqueLanguages = Array.from(new Set([...resourceLanguages, ...supportedLanguages]));

    if (!uniqueLanguages.includes(selectedLanguage)) {
      uniqueLanguages.push(selectedLanguage);
    }

    return uniqueLanguages.sort((a, b) => a.localeCompare(b));
  }, [i18n, selectedLanguage]);

  const handleLanguageChange = (event: ChangeEvent<HTMLSelectElement>) => {
    void i18n.changeLanguage(event.target.value);
  };

  return (
    <label
      className={["text-text-muted flex w-fit flex-col gap-2 text-sm", className]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={labelClassName}>{t("i18n.language_select_label")}</span>
      <select
        value={selectedLanguage}
        onChange={handleLanguageChange}
        className={[
          "border-border-subtle bg-surface-card text-text-primary focus:border-accent cursor-pointer rounded border px-3 py-2 transition outline-none",
          selectClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {availableLanguages.map((languageCode) => (
          <option key={languageCode} value={languageCode}>
            {formatLanguageLabel(languageCode, selectedLanguage)}
          </option>
        ))}
      </select>
    </label>
  );
}
