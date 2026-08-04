# Frontend i18n Naming and Expansion Guide

## Purpose
Define the naming policy and expansion workflow for frontend translations using i18next.

## Scope
This policy applies to frontend translation assets and i18n config under:
- `app/frontend/src/shared/i18n/`
- `app/frontend/src/features/` (translation key usage only)

## Current Baseline
- Locales: `en`, `es`
- Default namespace: `common`
- Fallback language: `en`
- Language detection order: query string, localStorage, browser language
- Current query string key: `lang`
- Current localStorage key: `lang`

## Translation Key Naming Policy
Translation keys MUST use dot notation with snake_case segments.

Rules:
- Every segment MUST use lowercase snake_case.
- Keys MUST use domain-first hierarchical naming.
- The hierarchy depth MAY vary depending on the project structure, for example: `domain.section.element` or `domain.page.section.element`.
- The chosen hierarchy and naming pattern MUST remain stable and consistent throughout the entire project.
- Keys SHOULD be semantic and UI/business oriented, not implementation oriented.
- Keys MUST NOT encode language in the key name.
- Keys MUST NOT include namespace name in key prefixes (namespace already provides context).

RECOMMENDED pattern:
- `<domain>.<page_or_section>.<element_or_intent>`

Examples:
- `i18n.current_language_label`
- `i18n.switch_to_english`
- `auth.login.submit_button`

## Namespace Policy
- `common` is for shared cross-feature UI text only.
- Each feature SHOULD have its own namespace for feature-owned keys.

`common` SHOULD be used for keys such as:
- global navigation labels
- generic action buttons (`back`, `cancel`, `save`)
- app-wide layout copy (for example main menu labels)

A feature namespace SHOULD be used for keys such as:
- page titles and descriptions specific to one feature
- feature-only forms, errors, and empty states
- labels that are not reused outside that feature

Namespace naming:
- Namespace names MUST use stable business names in snake_case.
- Examples: `entities`, `user_settings`.

## File and Folder Conventions
Projects MUST use one JSON file per locale and namespace.

Canonical path:
- `app/frontend/src/shared/i18n/locales/<language>/<namespace>.json`

Examples:
- `app/frontend/src/shared/i18n/locales/en/common.json`
- `app/frontend/src/shared/i18n/locales/es/entities.json`

## How to Add a New Namespace
1. Namespace files MUST be created for every active locale:
- `app/frontend/src/shared/i18n/locales/en/<namespace>.json`
- `app/frontend/src/shared/i18n/locales/es/<namespace>.json`

2. Namespace resources MUST be registered in `app/frontend/src/shared/i18n/config.ts`.

3. The namespace name MUST be added to `ns`.

Short example (`entities` namespace):

```ts
import enEntities from "./locales/en/entities.json";
import esEntities from "./locales/es/entities.json";

const resources = {
  en: { common: enCommon, entities: enEntities },
  es: { common: esCommon, entities: esEntities },
} as const;

// `ns` MUST be inside `i18n.use(...).init({ ... })`.
ns: ["common", "entities"], // Added "entities" 
```

4. UI code MUST reference the namespace with one of these forms:
- `useTranslation("entities")`
- or `t("list.title", { ns: "entities" })`

5. The change SHOULD be validated in `app/frontend/`:

## How to Add a New Language
Language files MUST use this path format for each namespace:
- `app/frontend/src/shared/i18n/locales/<language>/<namespace>.json`

Coverage rules:
- Full language (example `pt`): MUST implement all active namespaces and all keys.
- Variant (example `es-MX`): SHOULD implement only keys that are different from base language (`es`).

Variant behavior:
- i18next resolves in this order: variant -> base language -> fallback language.
- Example: `es-MX` key missing -> fallback to `es`; `es` key missing -> fallback to `en`.
- Regional forms are language variants (for example `es-ES`, `es-MX`).

Short example (full language: Portuguese):
1. Files MUST be created:
- `app/frontend/src/shared/i18n/locales/pt/common.json`
2. `app/frontend/src/shared/i18n/config.ts` MUST be updated.

```ts
import ptCommon from "./locales/pt/common.json";

const resources = {
  en: { common: enCommon },
  es: { common: esCommon },
  pt: { common: ptCommon }, // added
} as const;

supportedLngs: ["en", "es", "pt"], // added "pt"
```

3. The change SHOULD be validated in `app/frontend/`:

Wiring for a variant is the same, except that language codes containing - MUST be quoted when used as object keys, for example "es-MX".

```ts
import esMxCommon from "./locales/es-MX/common.json";

const resources = {
  en: { common: enCommon },
  es: { common: esCommon },
  "es-MX": { common: esMxCommon }, // quotes are REQUIRED because of "-"
} as const;
```

## How to Expand Keys Safely
1. The correct namespace MUST be chosen (`common` for shared keys, feature namespace for feature-owned keys).
2. The new key MUST be added to the English file of that namespace.
3. The same key MUST be added to the same namespace file in every supported locale.
4. UI code MUST use the key with `t("...")`.
5. Key renames in active features SHOULD be avoided; add a new key and migrate usage first.
6. Old keys MUST be removed only after all usages are migrated.

## Guide for Non-Technical Contributors
This section is for translators or content contributors.

### What file to edit
- Open the JSON file for your language:
  - English: `app/frontend/src/shared/i18n/locales/en/common.json`
  - Spanish: `app/frontend/src/shared/i18n/locales/es/common.json`

### How to add a translation
1. Find the key that already exists in English.
2. The exact key name MUST be copied into your language file if missing.
3. Only the text value on the right side MUST be replaced.
4. Punctuation around keys MUST NOT change (`"key": "value"` MUST stay valid JSON).

### What not to change
- Keys MUST NOT be renamed.
- Comments MUST NOT be added in JSON files.
- File names MUST NOT change.

### Quick validation checklist
- Every key exists in all supported languages.
- JSON syntax is valid (quotes and commas are correct).
- The translated text keeps the same intent as the English source.
