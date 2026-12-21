> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# AGENTS.md — Repository Constraints & Context

> **Read [INVARIANTS.md](INVARIANTS.md) first.** It lists the non-negotiable constraints for all work in this repository.

## Repository Overview

Pokino Deck is the Android companion app for the "El Pokino" board game. It is a virtual 40-card Spanish deck: it shuffles, flips cards (by hand or on a timer), reads each card aloud with text-to-speech, lets players check a card against what has been played, and saves an unfinished game. The UI is in Spanish and English.

It is one Ionic 9 + Angular 22 (NgModule, lazy-loaded pages, Zone.js kept) app in `src/`. Capacitor 9 wraps it into the native Android project in `android/`. Settings and the saved deck live in Capacitor Preferences. There is no backend. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Module Context

- [android/AGENTS.md](android/AGENTS.md): native Android project (Gradle/JDK toolchain, generated files, release identity). Read it before touching `android/`.

## Agent Authorization

The owner delegated these decisions during harness setup (see [docs/DECISIONS.md](docs/DECISIONS.md)).

### Implementer / BugFixer
- **Authority**: edit `src/`, docs and harness files. Run any `make` target. Create local commits on a non-`main` branch.
- **Escalation**: stop and ask before you push, sign or release, change dependencies or Gradle/SDK versions, touch `android/keystore.jks`, change `applicationId`/`versionCode`, or change persisted storage keys or formats (see INVARIANTS.md).

### Reviewer
- **Authority**: read the code, run `make check`, report findings.
- **Escalation**: report any INVARIANTS.md violation to a human. Never approve it yourself.

## Conventions

- **Commands**: use `make` targets only (`make help`). The `package.json` scripts have names with spaces and emoji. Don't call them.
- **Commits & branches**: see [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md), the single source of truth.
- **Code style**: write user-facing strings as ngx-translate keys. Most classes have `private static readonly TAG` for their `console` logs. Components and pages are declared in NgModules (`ComponentsModule`, `ModalsModule`, one module per page), not standalone.

## Toolchain Reality

Angular 22 needs Node ^22.22.3 || ^24.15 || >=26 (`.nvmrc` = 24), and Capacitor 9 / AGP 9 / Gradle 9 need JDK 21 (JDK 17+ minimum). This machine has Node 24, npm 11 and Java 25, so point `JAVA_HOME` at JDK 21 for any `android-*` target (see [docs/SETUP.md](docs/SETUP.md)).

- `make doctor` prints the versions you have.

## Tooling for Agents

**MCP servers** (`.mcp.json`):
- `angular-cli`: `npx @angular/cli@latest mcp --read-only`. It targets modern Angular, not this v13 workspace. Use it for docs and best-practice lookups. Its workspace or project tools are of limited use until the upgrade.
- `ionic-framework`, `capacitor`: unofficial docs servers by Capawesome. Check that they match the versions here (Ionic 9, Capacitor 9).

**Skills** (`.agents/skills/`, symlinked into `.claude/skills/`; the Angular/Ionic/Capacitor ones are pinned in `skills-lock.json`; `harness-*` are vendored):
- `angular-developer`, `ionic-angular`, `capacitor-angular`: framework guidance. They target current versions (signals, standalone, Ionic 8/9), so adapt what they say to the NgModule setup.
- `ionic-app-upgrades`, `capacitor-app-upgrades`: use them for the planned upgrade. `capacitor-plugin-upgrades` is for plugin projects, not this app.
- `android-release`: the release procedure for this repo.
- `harness-setup`, `harness-inspect`: maintain this harness.

## Upcoming Work

- Dependency upgrade (Angular, Ionic, Capacitor, toolchain): [docs/plans/dependency-upgrade.md](docs/plans/dependency-upgrade.md)
- UI rebrand: [docs/plans/ui-rebrand.md](docs/plans/ui-rebrand.md)

## Known Footguns

### Test and lint baseline
`make test` runs Vitest (14 tests in `deck`, `card` and `data-repository`, all green). `make lint` reports 3 errors (`!=` in `languages.component.html`) and about 33 warnings. The rules `prefer-standalone`, `prefer-inject` and `prefer-on-push-component-change-detection` are off on purpose until the optional modernization (plan phase 21). Compare counts before and after your change.

### Card id → card logic is duplicated
`idToCard` exists in both `src/app/shared/deck.ts` and `src/app/services/toolbox.service.ts`. Change both or merge them. `LanguagesComponent.onClickOnTestVoice` picks `random*40 + 1` (1–40), which never picks id 0 and can pick the invalid id 40.

### Persistence goes through `DataRepositoryService`
All storage uses Capacitor Preferences through `DataRepositoryService`. One exception: the cancel path in `SettingsPage` reads `window.localStorage` (`settings.page.ts`), which Preferences never writes, so cancel always falls back to the browser language. Don't copy that pattern.

### App id mismatch
`capacitor.config.ts` `appId` and the Android `applicationId` are both `es.elpokino.app`. Never change `applicationId`, and don't run `cap add android` (it would regenerate the project).

### Version lives in Gradle, not package.json
`package.json` `version` is `0.0.1` and unused. The app version is `versionName`/`versionCode` in `android/app/build.gradle`. The About page reads it with `App.getInfo()` from `@capacitor/app`, and only on device (it shows `0.0.0` in the browser).

### Saved-deck lifecycle
The deck is saved only on `ionViewDidLeave`. A game killed while on the deck page is lost. `Deck.restoreDeck` checks the deck's current `pointer`, not the restore object, so a corrupt saved deck loads unvalidated. `Deck` is `providedIn: 'root'`, but `DeckPage` builds its own with `new Deck(...)`. Injecting `Deck` elsewhere gives a different deck.

### Stale or hidden pieces
There is no E2E suite (Protractor was removed). The `sandbox` route is registered but commented out of the side menu. It is a dev playground, not a feature.
