# Conventional Commits Guide

Commit messages MUST follow Conventional Commits.

Official specification:
- https://www.conventionalcommits.org/en/v1.0.0/

## Commit Format

Commit messages MUST use this format:

```txt
<type>(<scope>): <description>
```

Rules:
- The description MUST use an imperative, present-tense verb (for example: `add`, `fix`, `update`).
- Scope is RECOMMENDED but not REQUIRED.
- Scope SHOULD be short and descriptive when used.

## Allowed Types

Commit types MUST use one of these values:

- `feat`: adds a new feature.
- `fix`: fixes a bug.
- `docs`: documentation-only changes.
- `refactor`: internal rework without behavior changes.
- `test`: adds or modifies tests.
- `chore`: maintenance, structure, configuration, tooling.
- `ci`: changes to pipelines, GitHub Actions, or automation.
- `perf`: performance improvements without changing functionality.
- `style`: formatting/style changes without logic impact (whitespace, lint).
- `build`: build system or dependency changes.
- `infra`: infrastructure, deployment or ops configuration (Docker, Compose, network).

## Allowed Scopes

Scopes MUST use one of these values:

- `api`: public or internal API endpoints and handlers.
- `db`: database schema, queries, migrations, or data access.
- `repo`: repository-wide changes (structure, root configs).
- `routes`: routing layer or URL mapping changes.
- `schemas`: data models, validation schemas, or DTOs.
- `services`: service layer or business logic.
- `interfaces`: UI/UX or client-facing interfaces.
- `frontend`: frontend application code, UI state, and client-side behavior.
- `backend`: backend application code, server-side logic, and APIs.
- `deps`: dependency updates or related tooling.
- `config`: configuration files or settings.
- `docs`: documentation changes.
- `tests`: test additions or changes.
- `build`: build system or build scripts.
- `ci`: CI/CD pipeline or automation.
- `roadmap`: changes in roadmap files.
- `i18n`: changes in i18n files (new namespaces, keys, etc.).

## Examples

- `feat(api): add health endpoint`
- `fix(db): handle null values in user migration`
- `chore(deps): bump fastapi`
- `docs: add contribution guidelines`

## Extending Types or Scopes

Custom types or scopes MAY be added when needed, but they MUST be documented in this file before use.

If you add a new type or scope:
- You MUST add it to this file before using it in any commit.
- A short definition and usage intent MUST be provided.
- Naming MUST stay consistent with existing entries.
