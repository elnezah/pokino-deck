> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# Pokino Deck

The Android companion app for the "El Pokino" board game. It is a virtual 40-card Spanish deck that shuffles and flips cards by hand or on a timer, reads each card aloud with text-to-speech, lets players check which cards have been played, and saves an unfinished game. The UI is in Spanish and English. It is built with Ionic 6 + Angular 13 and packaged for Android with Capacitor 5.

## Quickstart

Requires Node 16, make, and, for Android builds, JDK 17 and the Android SDK (platform 33). See [docs/SETUP.md](docs/SETUP.md) for full local setup.

```bash
make install   # npm ci
make run       # serve in the browser with live reload
make android   # web build + sync into android/, then: make android-open
```

## For Agents and Contributors

- [AGENTS.md](AGENTS.md): roles, footguns, tooling and module context (read this first)
- [INVARIANTS.md](INVARIANTS.md): hard constraints (non-negotiable)
- [android/AGENTS.md](android/AGENTS.md): native Android project rules
- [Skills](.agents/skills/): task procedures, e.g. [android-release](.agents/skills/android-release/SKILL.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): system design and components
- [docs/SETUP.md](docs/SETUP.md): full local development setup
- [docs/TESTING.md](docs/TESTING.md): test strategy and current baseline
- [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md): contribution workflow
- [docs/DECISIONS.md](docs/DECISIONS.md): decision records
- Upcoming work: [dependency upgrade](docs/plans/dependency-upgrade.md), [UI rebrand](docs/plans/ui-rebrand.md)

Run `make help` for every available command.

## References

- [Ionic Framework docs](https://ionicframework.com/docs) · [Angular docs (v13 archive)](https://v13.angular.io/docs) · [Capacitor docs](https://capacitorjs.com/docs)

> **Reviewer**: Add links to the El Pokino website, the Google Play listing, and any design assets here. Remove this line when done.
