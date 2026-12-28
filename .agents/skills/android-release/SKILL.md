---
name: android-release
description: Prepare a new Android release of Pokino Deck (version bump, production web build, Capacitor sync, release bundle). Use when asked to cut, prepare or bump a release or to build the AAB for Google Play. The agent stops before signing and uploading.
---

> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# Android release

## Entry criteria

- A human asked for a release and gave the new `versionName` (or approved one you proposed).
- The working tree is clean, and you are on a release branch, not `main` (see `docs/CONTRIBUTING.md`).
- `make doctor` shows JDK 21 is reachable through `JAVA_HOME` (see `android/AGENTS.md`).

## Steps

1. In `android/app/build.gradle`, set the new `versionName` and raise `versionCode` by 1. Don't touch `package.json` `version`, which is unused.
2. `make check` must show no new failures compared with the baseline (see AGENTS.md § Known Footguns).
3. `make build-prod`: production web build into `www/`, with the bundle budget enforced.
4. `make sync`: copies `www/` and the plugin config into `android/`.
5. `make android-bundle`: builds an **unsigned** `android/app/build/outputs/bundle/release/app-release.aab`.
6. Commit the version bump locally (`chore(release): vX.Y.Z`). Don't push.
7. Hand off to the human for:
   - Signing: Android Studio → *Build → Generate Signed Bundle* with `android/keystore.jks`. Before the first upload of a new major, test the in-place update over the previous release signed with the production key (saved deck and settings must survive), and TTS on a real device. [verify with maintainers: where the keystore passwords and alias are stored]
   - Upload to Google Play Console and the release notes (es/en).

## Completion criteria

- `versionCode` is higher than in the previous release commit (`git log -p -- android/app/build.gradle`).
- `make build-prod`, `make sync` and `make android-bundle` all exited 0.
- You reported to the human: the version, the path of the unsigned AAB, and any new lint or test failures.

## Escalate, don't proceed

- Any signing, keystore or Play Console step.
- A build that only passes after you change Gradle, SDK or npm dependency versions. That belongs to [docs/plans/dependency-upgrade.md](../../../docs/plans/dependency-upgrade.md).
