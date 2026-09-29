import { render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeSelect } from "./components/ThemeSelect";
import { ThemeProvider } from "./ThemeProvider";
import { useTheme } from "./useTheme";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

function stubSystemDarkMode(matches: boolean) {
  const matchMedia = vi.fn(() => ({ matches }));
  vi.stubGlobal("matchMedia", matchMedia);
  return matchMedia;
}

function CurrentTheme() {
  const { theme } = useTheme();
  return <p>Current theme: {theme}</p>;
}

function renderThemeSystem() {
  render(
    <ThemeProvider>
      <ThemeSelect />
      <CurrentTheme />
    </ThemeProvider>,
  );
  return screen.getByRole("combobox", { name: "theme.select_label" });
}

beforeEach(() => {
  localStorage.removeItem("theme");
  document.documentElement.removeAttribute("data-theme");
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.removeItem("theme");
  document.documentElement.removeAttribute("data-theme");
});

describe("theme system", () => {
  it("prefers a saved theme over the system preference", () => {
    localStorage.setItem("theme", "dark");
    const matchMedia = stubSystemDarkMode(false);

    const select = renderThemeSystem();

    expect(select).toHaveValue("dark");
    expect(screen.getByText("Current theme: dark")).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(matchMedia).not.toHaveBeenCalled();
  });

  it.each([
    { storedTheme: null, systemDark: true, expected: "dark" },
    { storedTheme: null, systemDark: false, expected: "light" },
    { storedTheme: "invalid", systemDark: true, expected: "dark" },
  ])(
    "initializes from system preference when saved theme is $storedTheme",
    ({ storedTheme, systemDark, expected }) => {
      if (storedTheme !== null) localStorage.setItem("theme", storedTheme);
      const matchMedia = stubSystemDarkMode(systemDark);

      const select = renderThemeSystem();

      expect(select).toHaveValue(expected);
      expect(screen.getByText(`Current theme: ${expected}`)).toBeInTheDocument();
      expect(document.documentElement).toHaveAttribute("data-theme", expected);
      expect(localStorage.getItem("theme")).toBe(expected);
      expect(matchMedia).toHaveBeenCalledWith("(prefers-color-scheme: dark)");
    },
  );

  it("updates the context, document, and saved theme when a theme is selected", async () => {
    const user = userEvent.setup();
    stubSystemDarkMode(false);
    const select = renderThemeSystem();

    expect(screen.getByRole("option", { name: "theme.names.light" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "theme.names.dark" })).toBeInTheDocument();

    await user.selectOptions(select, "dark");

    expect(select).toHaveValue("dark");
    expect(screen.getByText("Current theme: dark")).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("rejects useTheme outside ThemeProvider", () => {
    expect(() => renderHook(() => useTheme())).toThrow(
      "useTheme must be used within ThemeProvider",
    );
  });
});
