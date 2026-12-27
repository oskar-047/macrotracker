# Frontend i18n Naming and Expansion Guide

These conventions apply to translation keys throughout `app/frontend/src/`. Paths to `config.ts` and `locales/` are relative to `app/frontend/src/shared/i18n/`.

## Core Rules

- Translation keys MUST use lowercase `snake_case` segments separated by dots. Store each complete key in a flat JSON object.
- Keys MUST start with the domain and follow a consistent pattern for related messages.
- Keys SHOULD describe the message's purpose rather than the component that renders it.
- Keys MUST NOT include a language code or repeat the namespace as a prefix. In `foods.json`, use `list.title`, not `foods.list.title`.
- Translations MUST preserve placeholder names and double braces (e.g., `{{name}}`). Translators MAY move placeholders to match the word order of the target language.

## Current Configuration

| Setting | Value |
| --- | --- |
| Base languages | `en`, `es` |
| Fallback language | `en` |
| Namespaces | `common`, `days`, `foods`, `meals`, `settings`, `weights` |
| Default namespace | `common` |
| Language detection order | `lang` query parameter, `lang` in `localStorage`, browser language |

## File and Namespace Conventions

A locale identifies a base language or a regional variant. A namespace groups related messages within a locale.

- Directory: `locales/<locale>/` (e.g., `locales/es/`, `locales/es-MX/`).
- File name: `<namespace>.json` (e.g., `foods.json`).
- Namespace name: a stable `snake_case` name (e.g., `foods`, `meals`, `settings`).
- Shared messages: use `common` for navigation, layout, generic actions, and authentication (e.g., `footer.statistics`, `actions.cancel`, `auth.google_continue`).
- Feature-specific messages: use the feature's namespace for page titles, forms, errors, and empty states (e.g., `list.title`, `form.name_label`, `list.no_results` in `foods`).

## Translation Key Conventions

- Default pattern: `<domain>.<element_or_intent>` (e.g., `form.name_label`).
- Section pattern: `<domain>.<section>.<element_or_intent>` (e.g., `auth.errors.provider_unavailable`). Add a page segment before the section only when needed to distinguish related messages.

### Adding and Renaming Keys

1. Add the key to the English file for the appropriate namespace.
2. Translate the message in every other base language.
3. Reference the key in the component with `t("...")`. When renaming a key, migrate all references before removing the old key from the translation files.

### Interpolation and Pluralization

The following entries from `locales/en/foods.json` illustrate both patterns:

```json
{
  "list.track_food": "Record {{name}} as a meal",
  "import.success_one": "Imported {{count}} food.",
  "import.success_other": "Imported {{count}} foods."
}
```

With `const { t } = useTranslation("foods")`:

- Interpolation: `t("list.track_food", { name: "Oats" })` renders “Record Oats as a meal”.
- Pluralization: `t("import.success", { count: importedCount })` selects the plural form and inserts the count. Pass a number as `count` and omit the plural suffix from the call.

Plural keys use `<key>_<plural_category>`. In English, `1` selects `_one` and `2` selects `_other`. Use the categories required by `Intl.PluralRules` for each language.

## Adding a Namespace

1. Create a file for each base language (e.g., `locales/en/foods.json` and `locales/es/foods.json`).
2. Import both files in `config.ts` and add the namespace to each language in `resources`. Keep the other namespaces intact. This excerpt shows only `foods`:

   ```ts
   import enFoods from "./locales/en/foods.json";
   import esFoods from "./locales/es/foods.json";

   const resources = {
     en: { foods: enFoods },
     es: { foods: esFoods },
   } as const;
   ```

3. Add the namespace to the `ns` array in `config.ts`.
4. Use `useTranslation("foods")` in components that primarily use this namespace. To access it from another namespace, pass `ns` explicitly (e.g., `t("list.title", { ns: "foods" })`).
5. Open the affected screen in the browser and switch between English and Spanish. Verify that each language displays the intended translation.

## Adding a Language

### Base Languages

A base language MUST cover every namespace and message. To add Portuguese (`pt`):

1. Create `locales/pt/` and translate each namespace.
2. Import the files in `config.ts` and register them under `pt` in `resources`, alongside `en` and `es`.
3. Add `pt` to `supportedLngs`. The language selector reads the configured languages automatically.
4. Remove any `lang` query parameter from the URL before selecting Portuguese in the browser. Check the navigation and one screen per feature, then reload the page to verify that the selection persists.

### Regional Variants

A regional variant SHOULD override only messages that differ from the base language. For Mexican Spanish, i18next looks up each key in `es-MX`, then `es`, then `en`.

If only the food list wording differs:

1. Create `locales/es-MX/foods.json` with the regional overrides.
2. Import the file as `esMxFoods` in `config.ts` and add `"es-MX": { foods: esMxFoods }` to `resources`. Quote the locale code because it contains a hyphen.
3. Keep `es` in `supportedLngs`. With `nonExplicitSupportedLngs: true`, i18next also accepts its regional variants.
4. Select Mexican Spanish from the application's language selector. The selector automatically lists regional variants registered in `resources`, even if only the base language appears in `supportedLngs`. Check one overridden message and one inherited from Spanish.

### Legal Texts

The consent text and privacy policy are versioned Markdown files in `legal/`, not i18next resources. `ConsentPage.tsx` and `PrivacyPolicyPage.tsx` select the Markdown file based on the active language, using Spanish for `es` and its regional variants and falling back to English otherwise.

To translate these documents, add new versioned files, update the imports and language selection in both pages, and verify the displayed texts in the browser.