# Repository Guidelines

## Project Structure

This repository contains a full-stack nutrition tracker. The FastAPI backend lives in `app/backend/`; its application code is under `src/`, database migrations under `alembic/`, and unit and integration tests under `tests/`. The React and TypeScript frontend is in `app/frontend/src/`, organized into `app/`, feature folders, and shared components, with tests under `src/test/` and alongside features. Docker Compose files and the `Makefile` define local environments. General and component-specific documentation lives in `docs/`.

## Build, Test, and Development

- `make dev` starts the development Compose stack; `make dev-build` rebuilds images first.
- `make test` runs the Compose test stack, including the backend test service.
- `make check` runs Ruff and Black checks on the backend.
- From `app/frontend/`, run `npm run dev` for Vite, `npm run build` for a TypeScript check and production build, `npm test` for Vitest, or `npm run lint` for ESLint.
- Create and apply database migrations with `make alembic-dev-autogenerate MSG="describe change"` and `make alembic-dev-upgrade-head`.

## Coding Style

Use four spaces for Python indentation. Ruff targets Python 3.13 with an 88-character line length; Black is the formatter. Follow the existing TypeScript and React patterns, use ESLint, and keep frontend code within the relevant feature or shared folder. Use descriptive `snake_case` names for Python modules and tests (`test_*.py`); React components use `PascalCase` and hooks use the `use*` pattern.

Prefer the simplest solution that meets the current requirements and preserves repository conventions and architecture. Add complexity to prevent clear future problems or meaningful rework, but avoid abstractions for speculative issues that would take a trivial change to fix if they arise.

## Documentation Style

- Always avoid hard wrapping when writing or editing documentation. Keep each prose paragraph and list item on a single source line, regardless of length, and let the editor handle visual wrapping. Use line breaks only for document structure or content that requires them, such as code blocks.

## UI Layout

- When changing the UI, preserve a layout that adapts to its content and screen size. Adjust structure, alignment, and spacing to achieve the requested result. Avoid visual offsets, absolute positioning, or rigid dimensions used to place elements by eye. Each element must occupy its appropriate space in the layout, and its containers must size automatically unless the design explicitly requires otherwise.

## Interaction Styles

- Whenever adding a hover effect to an element, also add an equivalent `:active` effect with the same visual feedback for touch interactions on mobile, unless the user explicitly requests otherwise. In Tailwind, pair `hover:` utilities with matching `active:` utilities, preserving any disabled-state guards.

## React State and Component Ownership

- Keep a single source of truth for each state value.
- When a parent owns a value, pass it to children as a controlled prop. Do not mirror it in child state unless independent editing is required.
- Place shared state in the nearest common ancestor that needs it.
- Keep equivalent responsibilities at the same component level.
- Before adding state, props, or hooks, inspect existing ownership and check whether the new implementation duplicates it.
- Prefer passing data and query state to presentational children when the parent already owns the query. Use SWR inside a child when that component intentionally owns its data fetching.
- Before finishing, review changed components for duplicated state, unnecessary synchronization, and inconsistent responsibility placement.

## Testing

Backend tests use pytest, configured by `app/backend/pytest.ini`; integration tests require the PostgreSQL test environment. Frontend tests use Vitest and the Testing Library; follow [`docs/frontend/react-testing-library-selectors.md`](docs/frontend/react-testing-library-selectors.md) when choosing selectors. Unless the request explicitly says otherwise, the agent must neither add tests for a feature or change nor execute tests. When the request mentions tests, follow its instructions to add tests, execute them, or do both, as specified.

## Git

Use Conventional Commits for commit messages. Follow the format, allowed types, scopes, and examples in [`docs/general/conventional-commits.md`](docs/general/conventional-commits.md). For example: `feat(frontend): add food list`.

## Configuration and Secrets

Keep credentials and local environment values out of commits. Use the repository's environment configuration patterns and provide safe example values in documentation when configuration changes are needed.
