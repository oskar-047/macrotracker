import { createContext } from "react";

export const THEMES = ["light", "dark"] as const;

export type ThemeName = (typeof THEMES)[number];

type ThemeValue = {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  themes: readonly ThemeName[];
};

export const ThemeContext = createContext<ThemeValue | null>(null);
