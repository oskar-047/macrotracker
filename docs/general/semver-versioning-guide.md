# Semantic Versioning (SemVer) Guide

## Purpose
Define a consistent versioning policy using [SemVer](https://semver.org/).

## SemVer Format
Versions MUST use the format:
`MAJOR.MINOR.PATCH`

Example:
`2.5.13`

## Increment Rules for Stable Versions (`>=1.0.0`)
### MAJOR
`MAJOR` MUST increase when you introduce backward-incompatible changes.

Examples:
- Removing or renaming public API endpoints.
- Changing response formats in a non-compatible way.
- Removing configuration keys still used by consumers.

### MINOR
`MINOR` MUST increase when you add backward-compatible functionality.

Examples:
- New optional API endpoints.
- New optional fields in responses.
- New features that do not break existing integrations.

### PATCH
`PATCH` MUST increase when you release backward-compatible bug fixes only.

Examples:
- Validation fixes.
- Query/performance fixes without API contract changes.
- Internal refactors with no public behavior changes.

## Pre-1.0.0 Policy (`0.y.z`)
Before `1.0.0`, this template uses a practical policy where `MINOR` is the main change boundary.

Rules:
- Versions MUST stay in `0.MINOR.PATCH`.
- `MINOR` MUST increase for breaking changes and major feature milestones.
- `PATCH` MUST increase for backward-compatible fixes and small compatible additions.
- `1.0.0` MUST NOT be released until stability criteria are met.

Examples:
- Breaking endpoint change: `0.4.2 -> 0.5.0`
- Backward-compatible bug fix: `0.5.0 -> 0.5.1`
- New milestone feature set: `0.5.3 -> 0.6.0`

## Pre-release and Build Metadata
Unstable versions SHOULD use pre-release tags:
- `1.4.0-alpha.1`
- `1.4.0-beta.2`
- `1.4.0-rc.1`

Build metadata SHOULD be used only for traceability:
- `1.4.0+build.20260220`

### What `alpha`, `beta`, and `rc` Mean
- `alpha`: earliest validation phase. Feature set is incomplete or changing frequently.
- `beta`: feature set for the target release is mostly complete. Focus is integration validation and bug fixing.
- `rc` (release candidate): expected to be production-ready. Only blocker fixes SHOULD be accepted.

### How to Choose `alpha` vs `beta` vs `rc`
- Choose `alpha` when architecture, contracts, or key behaviors are still moving.
- Choose `beta` when planned features are implemented and feedback/testing is the priority.
- Choose `rc` when no known high-severity issues remain and you expect the same artifact to become final.
- If an `rc` needs fixes, publish a new `rc` (`rc.2`, `rc.3`) until stable.

## Version Precedence Rules
- Pre-release labels affect version precedence.
- Build metadata does not affect precedence.

Examples:
- `1.0.0-alpha.1 < 1.0.0-alpha.2 < 1.0.0-beta.1 < 1.0.0-rc.1 < 1.0.0`
- `1.0.0+build.1` and `1.0.0+build.999` have the same precedence.

## When to Release `1.0.0`
`1.0.0` MUST be released only when all conditions are true:
- Public contracts are explicitly defined (API, events, configuration, or SDK surface).
- Backward compatibility expectations are documented.
- Core use cases are covered by automated tests at a confidence level.
- Operational readiness exists (release process, changelog discipline, rollback/migration notes when needed).
- No known high-severity blockers remain for the target scope.

## Recommended Project Lifecycle
- Early development: use `0.y.z` and treat `MINOR` as the main boundary for breaking/milestone changes.
- Stabilization phase: publish `alpha`, then `beta`, then `rc` pre-releases for the target stable version.
- First stable release: publish `1.0.0` only after meeting explicit stability criteria.
- Ongoing stable releases: apply MAJOR/MINOR/PATCH rules consistently.

## Release Decision Matrix
- Breaking change in public contract: `MAJOR`.
- New compatible feature: `MINOR`.
- Compatible fix only: `PATCH`.

## Operational Policy
- One authoritative version MUST be kept in project metadata as the single source of truth.
- Changelog/release notes MUST be updated for every release.
- Unrelated breaking and non-breaking changes SHOULD NOT be mixed in one version bump.
- If uncertain between `MINOR` and `MAJOR`, public contract impact MUST be the deciding factor.
