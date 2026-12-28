> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# AGENTS.md — Android native project

**Scope**: this file covers `android/` only.

**Navigation**: ↑ [Root AGENTS.md](../AGENTS.md) · [INVARIANTS.md](../INVARIANTS.md)

The Capacitor tooling created this project, and it still regenerates parts of it. It builds with the Gradle wrapper (Gradle 9.8, AGP 9.4, JDK 21, compile/target SDK 37, min SDK 26), not with npm. Run it through the root `make android-*` targets.

## Local Invariants

- Don't hand-edit files that `npx cap sync`/`cap update` regenerates: `app/capacitor.build.gradle`, `capacitor.settings.gradle`, `app/src/main/assets/capacitor.config.json`, `app/src/main/assets/capacitor.plugins.json`, `app/src/main/res/xml/config.xml` and the git-ignored `capacitor-cordova-android-plugins/`. Change their inputs instead (`capacitor.config.ts`, npm plugins) and run `make sync`. — *Enforced by: human review*
- Keep the `<queries>` entry for `android.intent.action.TTS_SERVICE` in `app/src/main/AndroidManifest.xml`. Without it, text-to-speech can't find an engine on Android 11+. — *Enforced by: human review*
- Gradle and SDK versions (`build.gradle`, `variables.gradle`, `gradle/wrapper/gradle-wrapper.properties`) change only as part of an approved upgrade. — *Enforced by: human review*

## Local Footguns

- **Wrong JDK**: Gradle 9 / AGP 9 need JDK 21 (17 is the minimum) and this machine defaults to Java 25. Set `JAVA_HOME` to JDK 21 before `make android-apk`/`android-bundle`, or use Android Studio's bundled JDK.
- **Stale web assets**: the APK bundles `app/src/main/assets/public/` (git-ignored), copied from `www/`. Building in Gradle or Android Studio without `make build && make sync` first ships old web code.
- **Unsigned bundles**: `app/build.gradle` has no `signingConfig`, so `bundleRelease` makes an unsigned AAB. Releases are signed by hand (see the [`android-release` skill](../.agents/skills/android-release/SKILL.md)).
- **Leftover scaffold**: the test sources sit under the `com.getcapacitor.myapp` package (template tests). The app code is in `es.elpokino.app` (`MainActivity` only, which extends `BridgeActivity` and calls `EdgeToEdge.enable`).
- **Live reload dirties the project**: `make android-livereload` (`cap run --url`) edits `AndroidManifest.xml`, `capacitor.config.json` and adds `res/xml/network_security_config.xml`. Revert them (`git checkout android/app/src/main`, delete that xml) before committing.
- **Ignored files**: `local.properties` (SDK path) and `app/release/*.aab` are git-ignored. Don't commit them.
