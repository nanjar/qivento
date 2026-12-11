# Qivento Versioning Policy

## Product SemVer
Qivento uses MAJOR.MINOR.PATCH.
- MAJOR: incompatible product/API/data contract change or major platform generation.
- MINOR: backward-compatible product capability.
- PATCH: backward-compatible fix or security update.
- Pre-release identifiers: -alpha.1, -beta.1, -rc.1.

## Initial product status
- Homepage prototype baseline: 0.1.0.
- First production MVP target: 1.0.0.
- package.json version alone does not certify a full platform release.

## API versioning
REST prefix /api/v1. Additive response fields are normally compatible. Removing/renaming fields, changing semantics, or altering required fields requires compatibility planning and usually a new API major version. Document deprecation and sunset windows.

## Database migration policy
Every schema change is a reviewed migration. Prefer expand -> migrate -> contract. Never edit a migration already applied to a shared environment; add a corrective migration. Back up and test restore before risky changes. Rollback may be unsafe; document forward-fix strategy.

## Git conventions
Branches: main, feature/<scope>, fix/<scope>, docs/<scope>, release/<version>. Conventional Commits: feat:, fix:, docs:, refactor:, test:, build:, ci:, chore:. Tag releases vX.Y.Z with release notes. Do not force-push shared release branches.

## Document versioning
PRD/TRD have independent versions. PATCH for editorial corrections; MINOR for additive requirements/design; MAJOR for material scope/architecture changes. Record status, version, date, and change summary.

## Changelog
Maintain CHANGELOG.md with Unreleased and dated release headings using Added, Changed, Fixed, Security, and Deprecated sections.
