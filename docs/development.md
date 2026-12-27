# Development Guide

## Development Mode

`make dev` starts the development stack; `make dev-build` rebuilds the images before starting it. Vite applies frontend changes through hot module replacement (HMR), and Uvicorn reloads the backend when Python source files change.

Do not run development targets from a production checkout. Both environments [share Compose resources and the database](deployment.md#production-configuration) when started from the same checkout.

## Tests and Code Quality

- **Backend:** Run `make test` from the repository root. Under [`app/backend/tests/`](../app/backend/tests/), `unit/` holds unit tests and `integration/` holds tests that require PostgreSQL. [`pytest.ini`](../app/backend/pytest.ini) configures pytest, and [`tests/conftest.py`](../app/backend/tests/conftest.py) defines shared fixtures.
- **Frontend:** Run `npm test` from `app/frontend/`. Test files sit beside the code they cover. [`vite.config.ts`](../app/frontend/vite.config.ts) configures Vitest, and [`src/test/setup.ts`](../app/frontend/src/test/setup.ts) contains the shared setup.

`make check` runs Ruff and Black on the backend to report lint and formatting issues without modifying source files. See the [CI workflow](../.github/workflows/ci.yml) for frontend formatting, lint, and build checks.

### React Testing Library Selectors

Frontend tests use React Testing Library queries to find elements in the rendered UI. To keep tests focused on behavior rather than implementation details, prefer an existing role, label, or text that identifies the element reliably. Use the first applicable query:

1. `getByRole` with an accessible name when needed.
2. `getByLabelText` for controls with an associated label.
3. `getByText` for stable, visible text relevant to the behavior under test.
4. `getByTestId` when none of the other queries identifies the element reliably. This includes cases where an existing label or text can easily change for reasons unrelated to the behavior under test.

If needed, add `data-testid` as an identifier used only by tests. Do not use CSS classes as selectors or add labels, roles, or other accessibility attributes solely to make a test query work.

To keep behavior tests independent of translations, many frontend tests mock `react-i18next` so `t()` returns the translation key. If the key appears as rendered text, a label, or an accessible name, query for the key instead of the translated string.

## Database Migrations

The upgrade and downgrade targets use the development Compose configuration by default.

| Task | Command |
| --- | --- |
| Generate a revision from model changes | `make alembic-dev-autogenerate MSG="describe the change"` |
| Apply all pending revisions | `make alembic-upgrade` |
| Upgrade to a specific revision | `make alembic-upgrade REV="<revision>"` |
| Downgrade to a specific revision | `make alembic-downgrade REV="<revision>"` |

Bring the development database up to date before generating a revision. Review both `upgrade()` and `downgrade()` in the generated file under [`app/backend/alembic/versions/`](../app/backend/alembic/versions/) before applying it.

## Adding a Theme

1. Append the new theme's `snake_case` name to `THEMES` in [`ThemeContext.ts`](../app/frontend/src/shared/theme-system/ThemeContext.ts). Keep `light` first as the fallback. The steps below use `high_contrast` as an example.
2. Add a `[data-theme="high_contrast"]` block to [`main-themes.css`](../app/frontend/src/shared/theme-system/themes/main-themes.css) with the same CSS variables as the existing themes.
3. Add `theme.names.high_contrast` to [`en/common.json`](../app/frontend/src/shared/i18n/locales/en/common.json) and [`es/common.json`](../app/frontend/src/shared/i18n/locales/es/common.json). The theme selector picks up the new option from `THEMES`.
