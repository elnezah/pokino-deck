> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# docs/SETUP.md — Local Development Setup

## Prerequisites

- **OS**: Linux or macOS. Windows is untested. [verify with maintainers]
- **Node.js**: 24 (`.nvmrc`). Angular 22 needs `^22.22.3 || ^24.15 || >=26`. Use `nvm install 24 && nvm use 24`.
- **JDK 21**: required by AGP 9 / Gradle 9 (17 is the minimum). Newer JDKs such as 25 are not supported by this Gradle setup. Android Studio's bundled JDK also works.
- **Android SDK**: platform 37 (`compileSdkVersion`/`targetSdkVersion` in `android/variables.gradle`, min SDK 26), via Android Studio.
- **make**

## Installation

```bash
git clone <repo-url>
cd pokino-deck
nvm use              # Node 24 from .nvmrc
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

### Unsupported Node version
**Symptom**: Angular CLI refuses to run or warns about the Node.js version.
**Fix**: use Node 24 (`nvm use`).

### Gradle fails with "Unsupported class file major version"
**Symptom**: `make android-apk`/`android-bundle` fails right away on a JDK other than 21 (for example 25).
**Fix**: install JDK 21 and export `JAVA_HOME` before you run the target.

### Native app shows old web code
**Fix**: `make build && make sync` (or `make android`) before you build in Gradle or Android Studio.
