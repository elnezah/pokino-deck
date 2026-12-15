> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# docs/ARCHITECTURE.md — System Architecture

No earlier architecture documentation exists. This page comes from static analysis only; runtime behavior is unverified.

## System Overview

```mermaid
graph TD
    Player((Players at the table)) --> App[Ionic/Angular web app<br/>src/]
    App -->|Capacitor bridge| Native[Android shell<br/>android/]
    App -->|"@capacitor/preferences"| Store[(Device key-value storage)]
    App -->|"@capacitor-community/text-to-speech"| TTS[Android TTS engine]
    App -->|"Cordova AppVersion plugin"| Native
    App -->|HTTP GET ./assets/i18n/*.json| I18n[Bundled translation files]
```

- **Web app**: all of the UI and game logic. Angular 13 with Ionic 6 components, built into `www/`.
- **Android shell**: Capacitor 5 `BridgeActivity` (`MainActivity`). It hosts `www/` in a WebView and exposes the native plugins.
- **Device storage**: Capacitor Preferences. It holds user settings and the saved deck.
- **TTS engine**: the device's text-to-speech service. It reads each flipped card aloud.
- **Translation files**: `src/assets/i18n/{en,es}.json`, loaded at runtime by `TranslateHttpLoader` (`src/app/app.module.ts`).

## Data Flow

> ⚠️ **Unconfirmed draft**: generated in one pass without step confirmation.

1. **Startup**: `AppComponent.ngOnInit` (`src/app/app.component.ts`) sets the default language to `es`. It then applies the stored `lsKeyUserLanguage`, or the browser language if none is stored, and writes a default `lsKeyAutoflipTime` of `5` if missing.
2. **Navigation**: `app-routing.module.ts` lazy-loads the `home`, `deck`, `instructions`, `settings`, `about` and `sandbox` page modules. `''` redirects to `home`. The side menu in `AppComponent` lists every route except `sandbox`.
3. **Playing**: `DeckPage` (`src/app/pages/deck/deck.page.ts`) owns a `Deck` (`src/app/shared/deck.ts`): 40 shuffled ids and a pointer. Each flip advances the pointer, plays an Ionic animation, and calls `Card.speak()` (`src/app/shared/card.ts`), which builds a translated phrase and calls `TextToSpeech.speak`. Autoflip is an RxJS one-second `timer`.
4. **Saving**: on `ionViewDidLeave`, `DeckPage` stores `Deck.getRestoreObject()` as JSON under `lsKeySavedDeck`. On `ionViewDidEnter` it offers to restore it.
5. **Checking a card**: `CheckCardModalComponent` gets the `Deck` and shows every card through `CheckCardComponent`. `DeckPage` also has an optional `PlayedCardsStripComponent` with the cards played so far.
6. **Settings**: `SettingsPage` opens the `AutoFlipComponent` and `LanguagesComponent` modals and persists the results via `DataRepositoryService`. `LanguagesComponent` lists voices from `TextToSpeech.getSupportedVoices()`.

## Key Components

### Level 2 — Containers

#### Web app (`src/`)
- **Role**: the whole user experience and game logic.
- **Interfaces**: Capacitor plugin JS APIs. There is no network API besides loading its own bundled assets.
- **Constraints**: [INVARIANTS.md § Data Integrity](../INVARIANTS.md#data-integrity), [§ Internationalisation](../INVARIANTS.md#internationalisation)
- **Gotcha**: `platform.is('cordova')` decides whether the About page can read the real app version. In the browser it shows `0.0.0`.

#### Android shell (`android/`)
- **Role**: native packaging, the WebView host and the plugin implementations.
- **Interfaces**: Capacitor bridge. Plugins are registered in `capacitor.plugins.json` (generated).
- **Constraints**: [android/AGENTS.md § Local Invariants](../android/AGENTS.md#local-invariants)
- **Gotcha**: it serves a copy of `www/`, so a native build without `make sync` ships stale web code.

#### Device storage (Capacitor Preferences)
- **Role**: persists settings (`lsKeyAutoflipTime`, `lsKeyUserLanguage`, `lsKeyVoice*`) and the in-progress deck (`lsKeySavedDeck`).
- **Interfaces**: string get/set/remove, wrapped by `DataRepositoryService` (`src/app/services/data-repository.service.ts`).
- **Constraints**: [INVARIANTS.md § Data Integrity](../INVARIANTS.md#data-integrity)
- **Gotcha**: every value is a string, and callers parse numbers themselves (`Number.parseFloat`/`parseInt`).

### Level 3 — Components (web app)

#### Web app → Deck model (`src/app/shared/`)
- **Role**: `Deck` handles shuffle, draw, restart, restore and the (private) id → suit/number mapping. `Card` holds suit/number and speaks itself.
- **Interfaces**: used by `DeckPage`, `CheckCardModalComponent`, and indirectly by `CardComponent` for image paths.
- **Constraints**: [INVARIANTS.md § Data Integrity](../INVARIANTS.md#data-integrity) (card ids, restore object)
- **Gotcha**: the same id → card mapping is duplicated in `ToolboxService.idToCard`.

#### Web app → Shared UI (`src/app/components/`, `src/app/modals/`)
- **Role**: card rendering, the check-card grid, the played-cards strip, and the settings and check-card modals.
- **Interfaces**: `ComponentsModule` and `ModalsModule` NgModules, imported by the page modules.
- **Constraints**: [INVARIANTS.md § Internationalisation](../INVARIANTS.md#internationalisation)
- **Gotcha**: `CardComponent` builds image paths as `assets/img/cards/{id}_{suit}_{number}.png` (both numbers zero-padded to 2 digits), and the back of the card is `reverso.png`.

## Performance Characteristics

- **Budget**: production `initial` bundle budget in `angular.json` (see [INVARIANTS.md](../INVARIANTS.md#testing--quality)).
- **Known bottlenecks**: none measured. The card art and photos in `src/assets/img/` make up most of the bundle size. [verify with maintainers]

## Security Architecture

- **Credentials**: none at runtime (no backend, no accounts). The release keystore is `android/keystore.jks`; see [INVARIANTS.md § Security](../INVARIANTS.md#security).
- **Data protection**: only game preferences are stored locally. No PII.
- **Network**: the manifest requests `INTERNET` and sets `usesCleartextTraffic="true"` (Capacitor defaults). The app itself makes no external calls.

## Deployment

- **Topology**: one Android app, distributed through Google Play (`applicationId es.elpokino.app`). No iOS project exists.
- **Release**: manual. See the [`android-release` skill](../.agents/skills/android-release/SKILL.md).

## Configuration Layers

| Layer | File / Directory | Purpose | Read by |
|---|---|---|---|
| Angular workspace | `angular.json` | build/test/lint targets, output `www/`, budgets | Angular CLI, Ionic CLI |
| Environments | `src/environments/environment*.ts` | `production` flag only. `environment.prod.ts` replaces `environment.ts` in production builds | web app |
| Capacitor | `capacitor.config.ts` | `appId`, `webDir: 'www'`, `hideLogs` | Capacitor CLI → `android/app/src/main/assets/capacitor.config.json` |
| Ionic | `ionic.config.json` | Ionic CLI project type (`angular`) | Ionic CLI |
| Browser targets | `.browserslistrc` | CSS/JS target browsers | Angular build |
| Android | `android/variables.gradle`, `android/app/build.gradle` | SDK levels, `versionCode`/`versionName` | Gradle |
