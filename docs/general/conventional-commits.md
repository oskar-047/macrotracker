# Conventional Commits Guide

Commit messages MUST follow Conventional Commits.

Official specification:
- https://www.conventionalcommits.org/en/v1.0.0/

## Commit Format

Commit messages MUST use one of these formats:

```txt
<type>: <description>
<type>(<scope>): <description>
```

Rules:
- The description MUST use an imperative, present-tense verb (for example: `add`, `fix`, `update`).
- Commit messages SHOULD include a scope when one clearly applies.
- Use the most specific applicable scope. Omit the scope when a change spans multiple areas and no single scope clearly applies.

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

- `api`: public or internal API routes, endpoints, and handlers.
- `db`: database schema, queries, migrations, or data access.
- `repo`: repository structure, file organization, and repository metadata.
- `schemas`: data models, validation schemas, or DTOs.
- `services`: service layer or business logic.
- `frontend`: frontend application code, user interfaces, UI state, and client-side behavior.
- `backend`: cross-cutting backend changes that do not fit a more specific scope.
- `deps`: dependency updates or related tooling.
- `config`: application and tooling configuration.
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

New types and scopes MUST be documented in this file before use. Include a short definition and follow the existing naming conventions.
