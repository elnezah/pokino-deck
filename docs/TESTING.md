> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# docs/TESTING.md — Testing Strategy

## Testing Philosophy

The game logic is pure TypeScript: shuffle, draw, restart, restore, and the card id mapping in `src/app/shared/deck.ts`. Most of the value of tests lies there. UI components are thin Ionic wrappers. The native plugins (Preferences, TextToSpeech) are checked by hand on a device.

Coverage target: none is defined. See [INVARIANTS.md § Testing & Quality](../INVARIANTS.md#testing--quality).

## Test Organisation

Unit specs sit next to their sources as `*.spec.ts` (Angular CLI convention). `src/test.ts` loads them all.

```
src/app/
├── app.component.spec.ts
├── shared/deck.spec.ts
├── services/toolbox.service.spec.ts
├── components/*/*.component.spec.ts
├── modals/**/*.component.spec.ts
├── home/home.page.spec.ts
└── pages/*/*.page.spec.ts
e2e/                       # Protractor scaffold, stale, not wired to make
```

- **Runner**: Karma (`karma.conf.js`) + Jasmine, through `ng test` (`angular.json` → `test`).
- **Finding tests**: same directory and base name as the source file.

## Current Baseline

Every existing spec is a generated "should create" test. With `make test`, 15 specs run and 14 fail with `NullInjectorError: No provider for TranslateService` because the specs don't import `TranslateModule`. Report the failure count before and after a change. A real fix gives these specs `TranslateModule.forRoot()` (and `IonicModule.forRoot()` where needed).

`e2e/` still expects the Ionic starter text "Start with Ionic UI Components". Protractor is deprecated, and there is no make target for it.

## Unit Testing Guidelines

- **Test**: `Deck` behaviour (pointer bounds, `restart` vs `reset`, `getRestoreObject`/`restoreDeck` round-trip), id → suit/number mapping, `ToolboxService.addLeadingZeros`.
- **Don't unit test**: Ionic animations, alert and modal flows. Verify those by hand.
- **Common patterns**: `TestBed.configureTestingModule` + `TestBed.inject` for services. `waitForAsync` + `IonicModule.forRoot()` for components.

## Critical Paths

- Saved-deck restore (`lsKeySavedDeck` → `Deck.restoreDeck`): see [INVARIANTS.md § Data Integrity](../INVARIANTS.md#data-integrity).
- Card id → image path and speech text (`CardComponent`, `Card.speak`).

## Running Tests

```bash
make test         # single run, headless Chrome
make test-watch   # watch mode, opens Chrome
make check        # lint + typecheck + test
```

Override the browser with `make test BROWSERS=Chrome`.

## Mocking & Fixtures

- **Mock policy**: don't call Capacitor plugins in unit tests. Stub `DataRepositoryService` and `TextToSpeech`. Provide `TranslateModule.forRoot()` (no loader), or a stub `TranslateService`.
- **Fixtures**: none exist yet.
