import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTranslation } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageSelect } from "./LanguageSelect";

vi.mock("react-i18next", () => ({ useTranslation: vi.fn() }));

const changeLanguage = vi.fn().mockResolvedValue(undefined);

function mockLanguage(
  options: {
    language?: string;
    resolvedLanguage?: string | undefined;
    resourceLanguages?: string[];
    supportedLanguages?: string[];
  } = {},
) {
  const language = options.language ?? "en";
  const resolvedLanguage = "resolvedLanguage" in options ? options.resolvedLanguage : language;
  const resourceLanguages = options.resourceLanguages ?? ["en", "es"];
  const supportedLanguages = options.supportedLanguages ?? ["en", "es", "cimode"];

  vi.mocked(useTranslation).mockReturnValue({
    t: (key: string) => key,
    i18n: {
      language,
      resolvedLanguage,
      options: {
        resources: Object.fromEntries(resourceLanguages.map((code) => [code, {}])),
        supportedLngs: supportedLanguages,
      },
      changeLanguage,
    },
  } as unknown as ReturnType<typeof useTranslation>);
}

beforeEach(() => {
  vi.mocked(useTranslation).mockReset();
  changeLanguage.mockClear();
});

describe("LanguageSelect", () => {
  it("combines resource and supported languages without duplicates or cimode", () => {
    mockLanguage({
      language: "de",
      resourceLanguages: ["es", "en"],
      supportedLanguages: ["fr", "en", "cimode"],
    });

    render(<LanguageSelect />);

    const select = screen.getByRole("combobox", { name: "i18n.language_select_label" });
    expect(select).toHaveValue("de");
    expect(Array.from((select as HTMLSelectElement).options, (option) => option.value)).toEqual([
      "de",
      "en",
      "es",
      "fr",
    ]);
  });

  it("uses the resolved language, or falls back to the current language", () => {
    mockLanguage({ language: "es", resolvedLanguage: "en" });
    const { rerender } = render(<LanguageSelect />);

    expect(screen.getByRole("combobox", { name: "i18n.language_select_label" })).toHaveValue("en");

    mockLanguage({ language: "es", resolvedLanguage: undefined });
    rerender(<LanguageSelect />);

    expect(screen.getByRole("combobox", { name: "i18n.language_select_label" })).toHaveValue("es");
  });

  it("passes the selected language to i18n", async () => {
    const user = userEvent.setup();
    mockLanguage();
    render(<LanguageSelect />);

    await user.selectOptions(
      screen.getByRole("combobox", { name: "i18n.language_select_label" }),
      "es",
    );

    expect(changeLanguage).toHaveBeenCalledOnce();
    expect(changeLanguage).toHaveBeenCalledWith("es");
  });
});
