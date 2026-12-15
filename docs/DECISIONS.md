> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# docs/DECISIONS.md — Architecture Decision Records

There was no developer dialogue during harness setup. The owner delegated those decisions to the setup agent. The product decisions below come from commit messages. Anything the commits don't state is marked `TODO`.

## Migrate to Capacitor 5, replacing @capacitor/storage with @capacitor/preferences

**Date**: 2026-12-15 (commit `2f3ff85`)
**Status**: Accepted
**Source**: commit `2f3ff85` "Migrate to Capacitor 5 and bump to 1.5.0"

**Context**

TODO — the commit doesn't say what drove the migration. [verify with maintainers: Play Store target SDK requirement?]

**Decision**

Capacitor 3 → 5 (core, android, cli and the official plugins). The deprecated `@capacitor/storage` was replaced by `@capacitor/preferences`, with a call to `Preferences.migrate()` so existing saved data is kept. Also: text-to-speech plugin 1.x → 3.x, Android AGP 8.1, Gradle 8.0, JDK 17, compile/target SDK 33, minSdk 22. App version 1.5.0 (versionCode 8).

**Agents Should Know**

`Preferences.migrate()` in `DataRepositoryService` must stay (see INVARIANTS.md). Angular stayed on 13, so the web side is older than the native side. The next step is [docs/plans/dependency-upgrade.md](plans/dependency-upgrade.md).

## Harness conventions (set during harness setup)

**Date**: 2026-12-15
**Status**: Accepted
**Source**: the owner delegated harness setup decisions to the setup agent

**Context**

The repo had no README, no agent guidance, no task runner beyond oddly named npm scripts, and third-party skills installed under `.claude/skills/`.

**Decision**

- `AGENTS.md` + `INVARIANTS.md` are the canonical agent context. `CLAUDE.md` is only an `@`-reference shim.
- Skills live in `.agents/skills/<name>/`, and `.claude/skills/<name>` holds only relative symlinks to them. `skills-lock.json` stays as the pin file for third-party skills.
- The `Makefile` is the only command interface for agents.
- Agent authority: local edits and commits on non-`main` branches. A human must approve any push, release, signing or dependency change (see AGENTS.md § Agent Authorization).
- Conventional Commits and type-prefixed branches from now on (see [CONTRIBUTING.md](CONTRIBUTING.md)).
- One custom skill (`android-release`), because releases are infrequent and easy to get wrong (version bump, sync, manual signing).

**Agents Should Know**

`npx skills add` writes to `.claude/skills/`. After you add a skill, move it to `.agents/skills/` and replace it with a symlink.

## Stack choice: Ionic + Angular + Capacitor, ngx-translate

**Date**: 2022-03-13 (initial commit `759e51b`)
**Status**: Accepted
**Source**: rationale not available

**Context / Decision**: TODO — source needed. The rationale is neither in the code nor from a developer.

**Agents Should Know**

The app uses NgModules and lazy-loaded page modules (Ionic starter layout). Runtime i18n uses ngx-translate JSON files, not Angular's built-in `$localize`.
