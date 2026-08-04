# Frontend Theme System Guide

## Purpose
Define how the frontend theme system works, where its key files live, and how to add new themes safely.

## Scope
This guide applies to theme logic under:
- `app/frontend/src/shared/theme-system/`

## Overview
The theme system is the shared frontend mechanism for switching the application's visual theme. It stores the active theme, applies it to the document through `data-theme`, and maps that theme to semantic CSS variables such as surfaces, text colors, borders, and accents.

UI code consumes semantic tokens instead of hardcoded theme-specific colors. This keeps components independent from individual themes and allows new themes to be added by defining a new theme name and CSS token values.

## Current Architecture
The theme system is global and token-based.

Core behavior:
1. Theme names are defined as a typed constant in `ThemeContext.ts`.
2. `ThemeProvider` stores the active theme, persists it to `localStorage` (`theme` key), and applies `data-theme="<theme>"` on `document.documentElement`.
3. Theme CSS files under `app/frontend/src/shared/theme-system/themes/` group semantic CSS variables by UI area.
4. UI consumes `useTheme()` to read `theme`, `themes`, and `setTheme`.

## Important Files
- `app/frontend/src/shared/theme-system/ThemeContext.ts`
  - Source of truth for available theme names (`THEMES`).
  - Exposes `ThemeName` and context contract.
- `app/frontend/src/shared/theme-system/ThemeProvider.tsx`
  - Loads persisted theme.
  - Validates against `THEMES`.
  - Updates `localStorage` and `data-theme`.
- `app/frontend/src/shared/theme-system/useTheme.ts`
  - Safe hook that throws if used outside `ThemeProvider`.
- `app/frontend/src/shared/theme-system/themes/`
  - Theme CSS files grouped by UI area. Each file contains one `[data-theme="<theme>"]` block per supported theme for that area.

## How to Add a New Theme
1. Add the theme name in `THEMES`:
  - File: `app/frontend/src/shared/theme-system/ThemeContext.ts`
  - Example: `["light", "dark", "new-theme"]`

2. Add CSS token values for that theme:
  - Update the existing CSS files under `app/frontend/src/shared/theme-system/themes/`.
  - Add one `[data-theme="new-theme"]` block to each file that defines theme tokens for an affected UI area.
  - One CSS file per theme MUST NOT be created.
  - Every theme MUST define the exact same variables as existing themes to guarantee full interface color coverage.
  - Example:

```css
[data-theme="new-theme"] {
  --surface-page: rgba(...);
  --surface-card: rgba(...);
  --text-primary: rgba(...);
  --text-muted: rgba(...);
  --border-subtle: rgba(...);
  --accent: rgba(...);
}
```

3. Add the translated theme label in i18n.
  - The i18n key is inferred from the exact theme name added to the `THEMES` constant in `ThemeContext.ts`.
  - The key pattern MUST be `theme.names.<theme_name>`.
  - `<theme_name>` MUST exactly match that `THEMES` value.
  - Example: `theme.names.new-theme`.
  - For i18n rules, see [frontend-i18n-naming-and-expansion-guide.md](../i18n/frontend-i18n-naming-and-expansion-guide.md).

4. Validate:
  - Run in `app/frontend/`: `npm run build`
  - Check every UI control that exposes themes shows the new theme and translated label.
