> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# docs/TESTING.md — Testing Strategy

## Testing Philosophy

The game logic is pure TypeScript: shuffle, draw, restart, restore, and the card id mapping in `src/app/shared/deck.ts`. Most of the value of tests lies there. UI components are thin Ionic wrappers. The native plugins (Preferences, TextToSpeech) are checked by hand on a device.

Coverage target: none is defined. See [INVARIANTS.md § Testing & Quality](../INVARIANTS.md#testing--quality).

## Test Organisation

Unit specs sit next to their sources as `*.spec.ts` (Angular CLI convention). `src/test.ts` loads them all.

```
src/app/
├── shared/deck.spec.ts
├── shared/card.spec.ts
└── services/data-repository.service.spec.ts
```

- **Runner**: Vitest + jsdom, through `ng test` (`angular.json` → `test`, builder `@angular/build:unit-test`).
- **Finding tests**: same directory and base name as the source file.
- There is no E2E suite. The old Protractor scaffold was removed.

## Current Baseline

`make test` runs 14 tests (deck, card, data-repository) and all pass. Compare counts before and after your change.

## Unit Testing Guidelines

- **Test**: `Deck` behaviour (pointer bounds, `restart` vs `reset`, `getRestoreObject`/`restoreDeck` round-trip), id → suit/number mapping, `ToolboxService.addLeadingZeros`.
- **Don't unit test**: Ionic animations, alert and modal flows. Verify those by hand.
- **Common patterns**: `TestBed.configureTestingModule` + `TestBed.inject` for services. `waitForAsync` + `IonicModule.forRoot()` for components.

## Critical Paths

- Saved-deck restore (`lsKeySavedDeck` → `Deck.restoreDeck`): see [INVARIANTS.md § Data Integrity](../INVARIANTS.md#data-integrity).
- Card id → image path and speech text (`CardComponent`, `Card.speak`).

## Running Tests

```bash
make test         # single run (Vitest + jsdom)
make test-watch   # watch mode
make check        # lint + typecheck + test
```

## Mocking & Fixtures

- **Mock policy**: don't call Capacitor plugins in unit tests. Capacitor plugin proxies cannot be spied on and `vi.mock` is not supported by Angular's builder, so test through the web implementations (jsdom `localStorage` for Preferences, a stubbed `window.speechSynthesis` for TTS).
- **Fixtures**: none exist yet.
