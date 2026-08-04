import React, { useEffect, useState } from "react";
import { ThemeContext, THEMES, type ThemeName } from "./ThemeContext";

const STORAGE_KEY = "theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>(getInitialTheme);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

function getInitialTheme(): ThemeName {
  const storedTheme = localStorage.getItem(STORAGE_KEY);

  if (isThemeName(storedTheme)) {
    return storedTheme;
  }

  // Use the browser/system color preference when no saved theme exists.
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }

  return THEMES[0];
}

// Validate unknown theme strings and narrow them to the supported ThemeName type.
function isThemeName(value: string | null): value is ThemeName {
  return value !== null && THEMES.includes(value as ThemeName);
}
