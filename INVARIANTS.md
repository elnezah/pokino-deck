> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# INVARIANTS.md — Hard Constraints

These are non-negotiable. Violations require explicit human sign-off.
`AGENTS.md` links here rather than restating them. Android-only rules live in [android/AGENTS.md](android/AGENTS.md#local-invariants).

## Security

- Never commit secrets: keystore passwords, Play Console credentials, API keys. No signing password exists in any Gradle or properties file today; keep it that way. — *Enforced by: human review*
- `android/keystore.jks` is tracked in git (since commit `812025d`). Do not modify, replace, move or delete it, and do not add other key material. — *Enforced by: human review*

## Data Integrity

User data lives on devices in Capacitor Preferences. There is no server, so a broken read can't be fixed after release.

- Do not rename the `lsKey*` constants' string values in `src/app/services/data-repository.service.ts` or change the format stored under them (strings; numbers saved with `toString()`). If you have to, add a migration that reads the old key. — *Enforced by: human review*
- The JSON shape `DeckRestoreObject` (`src/app/shared/deck.ts`) stored under `lsKeySavedDeck` must stay readable by new versions: you may add optional fields, but never remove or rename one. — *Enforced by: human review*
- Keep the `Preferences.migrate()` call in the `DataRepositoryService` constructor. It moves data saved by pre-1.5.0 builds (`@capacitor/storage`). — *Enforced by: human review*
- Card identity: there are 40 card ids (0–39) and they map to `src/assets/img/cards/{id:2}_{suit}_{number:2}.png`. Do not rename card images or change the mapping. Saved decks store ids. — *Enforced by: human review*

## Internationalisation

- Every translation key exists in both `src/assets/i18n/en.json` and `src/assets/i18n/es.json`. [awaiting-fix: `DECK.label_remaining_time` is only in en, `HOME.label_remaining_time` is only in es] — *Enforced by: not yet enforced*
- New user-visible text goes through ngx-translate keys, never hardcoded in templates or TS. — *Enforced by: human review*

## Testing & Quality

- `make typecheck` passes. — *Enforced by: `make typecheck`*
- No new lint errors. The baseline has 4 errors already (see [AGENTS.md § Known Footguns](AGENTS.md#known-footguns)). — *Enforced by: `make lint`*
- No new failing unit tests. Compare the failure count with the baseline instead of expecting green. — *Enforced by: `make test`*
- No coverage target is defined. [proposed] Changes to `src/app/shared/deck.ts` come with unit tests. — *Enforced by: human review*
- The production bundle stays within the `angular.json` `initial` budget (only the error threshold fails the build; treat the warning as a review item). — *Enforced by: `make build-prod`*

## Dependencies & Release Identity

- Do not change `package.json`, `package-lock.json` or the Android Gradle/AGP/SDK versions outside an approved upgrade (see [docs/plans/dependency-upgrade.md](docs/plans/dependency-upgrade.md)). — *Enforced by: human review*
- The Android `applicationId` (`es.elpokino.app`) is the Play Store identity and never changes. `versionCode` goes up with every release. — *Enforced by: human review*
- Agents never push, publish to Google Play, or sign release bundles. — *Enforced by: human review*
