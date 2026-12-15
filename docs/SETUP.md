> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# docs/SETUP.md — Local Development Setup

## Prerequisites

- **OS**: Linux or macOS. Windows is untested. [verify with maintainers]
- **Node.js**: 16.x (Angular 13 supports `^12.20 || ^14.15 || ^16.10`), with the npm that ships with it. The repo has no `.nvmrc`. Use `nvm install 16 && nvm use 16`.
- **JDK 17**: required by AGP 8.1 / Gradle 8.0. Gradle 8.0 can't run on newer JDKs (e.g. 25). Android Studio's bundled JDK 17 also works.
- **Android SDK**: platform 33 (`compileSdkVersion`/`targetSdkVersion` in `android/variables.gradle`), via Android Studio.
- **Chrome/Chromium**: for `make test` (Karma `ChromeHeadless`). Set `CHROME_BIN` if it isn't on `PATH`.
- **make**

## Installation

```bash
git clone <repo-url>
cd pokino-deck
nvm use 16          # see Prerequisites
make install        # npm ci from package-lock.json
make doctor         # confirm Node / Java versions
```

The Android project reads `sdk.dir` from `android/local.properties` (git-ignored). Android Studio writes it, or you can set `ANDROID_HOME`.

## Configuration

There are no environment variables or `.env` files. Build-time configuration is in `src/environments/environment*.ts` (`production` flag only) and `capacitor.config.ts`. See [ARCHITECTURE.md § Configuration Layers](ARCHITECTURE.md#configuration-layers).

## Running the App

```bash
make run              # browser dev server with live reload (ionic serve)
make android          # web build + cap sync android
make android-open     # open in Android Studio
make android-run      # build, sync, run on device/emulator
make android-livereload
```

In the browser, native-only features fall back or are missing: text-to-speech voices depend on the browser, and the About page shows version `0.0.0`.

## Running Tests

Run the suite with `make test`. See [TESTING.md](TESTING.md) for the current baseline and conventions.

## Running Validation

```bash
make help    # list all targets
make check   # lint + typecheck + test
```

## Troubleshooting

### Newer Node than 16
**Symptom**: Angular CLI prints an unsupported Node.js version warning.
**Fix**: with an existing `node_modules`, `make lint`, `make typecheck` and `make test` were observed to work on Node 24. For `make install`, use Node 16. The upgrade is tracked in [plans/dependency-upgrade.md](plans/dependency-upgrade.md).

### Gradle fails with "Unsupported class file major version"
**Symptom**: `make android-apk`/`android-bundle` fails right away on a JDK newer than 19.
**Fix**: install JDK 17 and export `JAVA_HOME` before you run the target.

### Native app shows old web code
**Fix**: `make build && make sync` (or `make android`) before you build in Gradle or Android Studio.
