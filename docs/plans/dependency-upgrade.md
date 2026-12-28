# Dependency upgrade plan: Angular 13 / Ionic 6 / Capacitor 5 → Angular 22 / Ionic 9 / Capacitor 9

Status: IMPLEMENTED on branch `upgrade/dependency-upgrade` (phases 0–20; phase 21 optional, not done). Pending before release: TTS on a real device and the in-place update test with the production-signed 1.5.0. Date: 2026-12-15.
Scope: `package.json`, the Angular workspace (`angular.json`, `tsconfig*.json`, `.eslintrc.json`, `karma.conf.js`, `e2e/`), `src/`, `capacitor.config.ts` and `android/`. iOS is not in the repo and is out of scope.
Do this before the UI rebrand ([ui-rebrand.md](./ui-rebrand.md)). The rebrand touches the same templates and SCSS that Ionic 7/8/9 change, so it should be built on the final framework versions.

Versions below were checked with `npm view` on 2026-12-15. The Google Play rule was checked on the Play Console help page the same day.

---

## 0. Why now

- **Google Play blocks updates.** Since 2025-08-31, new apps and updates must target API 35. Since 2026-08-31 they must target **API 36 (Android 16)**. The extension window ended on 2026-11-01. The app targets **API 33** (`android/variables.gradle`), so **no update can be published until the app reaches at least Capacitor 8** (compileSdk/targetSdk 36). Capacitor 9 targets 37.
- Every framework in the stack is 4 to 9 majors behind. Angular 13 and Ionic 6 stopped getting fixes years ago.
- The build toolchain (Gradle 8.0 and AGP 8.1) does not run on the installed JDK 25. Node 24 is also too new for Angular 13 to be supported. **The current tree cannot be built on this machine as it is** (see Pre-requisites).

---

## 1. Current state inventory

Legend for Decision: **U** = upgrade, **R** = replace, **X** = remove, **K** = keep (no change).

### 1.1 Runtime dependencies

| Package | Current | Latest (2026-12) | Decision | Notes |
|---|---|---|---|---|
| `@angular/*` (core, common, forms, router, platform-browser[-dynamic]) | 13.4 | 22.3.3 | U | Go one major at a time with `ng update` (9 steps). Angular 22 needs TS `>=6.0 <6.1` and Node `^22.22.3 \|\| ^24.15 \|\| >=26`. |
| `@angular/animations` | 13.4 | 22.3.3 (**deprecated**) | U, then R (optional) | Used by `played-cards-strip.component.ts` (`trigger/transition/animate`) and `BrowserAnimationsModule` in `app.module.ts`. It still works in v22. Move to `animate.enter`/`animate.leave` in the optional modernization phase. |
| `@ionic/angular` | ^6.0.0 | 9.1.0 | U | 6→7→8→9. Ionic 7 needs Angular 14+ and RxJS 7.5+. Ionic 8 needs Angular 16+. Ionic 9 needs Angular 18–22, Capacitor 7+ and TS 5.4+. |
| `ionicons` (transitive) | 6.x | 8.1.1 | U | Comes with Ionic. The `angular.json` asset glob `node_modules/ionicons/dist/ionicons/svg` must still resolve after each Ionic step. |
| `@capacitor/core`, `@capacitor/android` | ^5.0.0 | 9.2.0 | U | 5→6→7→8→9. Capacitor CLI 9 needs Node `>=24`. |
| `@capacitor/app` | ^5.0.0 | 9.0.2 | U | **Not used in `src/` today.** It becomes the replacement for app-version (`App.getInfo()`). |
| `@capacitor/preferences` | ^5.0.6 | 9.0.2 | U | Used in `services/data-repository.service.ts`. `Preferences.migrate()` still exists in v9. The data is stored in the `CapacitorStorage` SharedPreferences group in every version, so it should survive the upgrade. This must be checked (see the gates). |
| `@capacitor/haptics` | ^5.0.0 | 9.0.0 | X (confirm) | No imports in `src/`. |
| `@capacitor/keyboard` | ^5.0.0 | 9.0.0 | X (confirm) | No imports in `src/` and no config. The app has no text inputs. |
| `@capacitor/status-bar` | ^5.0.0 | 9.0.2 | X (confirm) | No imports in `src/`. From Capacitor 8 on, the `SystemBars` API in `@capacitor/core` handles edge-to-edge. |
| `@capacitor-community/text-to-speech` | ^3.0.1 | 9.0.0 | U | Versions per Capacitor major: 5→3.x, 6→4.x/5.x, 7→6.x, 8→8.x, 9→9.x (there is no 7.x). The API used (`speak({text,lang,rate,pitch,volume,category})` and `getSupportedVoices().voices[].voiceURI/lang`) is unchanged in 9.0.0. In 5.0 the speech rate became linear, but only on iOS. |
| `@awesome-cordova-plugins/app-version` + `/core` | ^6.3.0 / 6.4.0 | 9.7.0 | **R** | A Cordova wrapper used only in `pages/about/about.page.ts` and provided in `app.module.ts`. Replace it with `App.getInfo()` from `@capacitor/app` (`version`, `build`). |
| `cordova-plugin-app-version` | ^0.1.14 | 0.1.14 (abandoned) | **X** | It is the only Cordova plugin. Removing it drops the whole `capacitor-cordova-android-plugins` layer, which Capacitor 9 only adds when it is needed. |
| `@ngx-translate/core` / `http-loader` | ^14 / ^7 | 18.1.0 / 18.1.0 | U | v14 works up to Angular 17 (peer `>=13`). v18 needs Angular 18+. v18 **removes `TranslateModule`** and `setDefaultLang`. `currentLang` becomes a **Signal**, and `TranslateHttpLoader` has a no-arg constructor (configured with `provideTranslateHttpLoader({prefix,suffix})`). |
| `rxjs` | ~6.6.0 | 7.8.2 | U | Ionic 7 needs 7.5+. `.toPromise()` is used in `app.component.ts:71,73` and `pages/settings/settings.page.ts:79`. Replace it with `firstValueFrom`/`lastValueFrom`. |
| `zone.js` | ~0.11.4 | 0.16.4 | U | Follow each Angular step (0.12 → 0.13 → 0.14 → 0.15 → 0.16). Keep Zone.js through the version bumps. Going zoneless is optional and comes later. |
| `tslib` | ^2.2.0 | 2.9.1 | U | |

### 1.2 Dev dependencies

| Package | Current | Latest | Decision | Notes |
|---|---|---|---|---|
| `@angular/cli`, `@angular-devkit/build-angular` | ~13.2.3 | 22.3.1 | U, then R | Mismatched with core 13.4 today. From Angular 18 on, move to `@angular/build` (application builder, esbuild). |
| `@angular/compiler(-cli)`, `language-service` | 13.4 | 22.3.3 | U | |
| `typescript` | ~4.4.4 | 7.0.2 (Go-native) | U to **6.0.x** | Use only what Angular accepts at each step: 4.6–4.8 → 4.8–4.9 → 4.9–5.1 → 5.2–5.4 → 5.4–5.5 → 5.5–5.8 → 5.8–5.9 → 5.9–6.0 → 6.0. **Do not install TS 7.** Angular 22 rejects it. |
| `@angular-eslint/*` (builder, eslint-plugin[-template], template-parser) | ~13.0.1 | 22.8.0 (`angular-eslint` meta package) | U, then R | Bump it with each Angular major. At Angular 18+ move to the `angular-eslint` + `typescript-eslint` meta packages and a flat `eslint.config.js`. |
| `eslint` | ^7.6.0 | 10.17.0 | U | ESLint 9+ needs the flat config. angular-eslint 22 accepts ESLint 9 or 10. |
| `@typescript-eslint/*` | 5.3.0 | 8.76.0 (`typescript-eslint`) | R | Replace with the `typescript-eslint` meta package. |
| `eslint-plugin-import`, `-jsdoc`, `-prefer-arrow` | 2.22 / 30.7 / 1.2 | — | X (or U) | They are only needed by the `ng-cli-compat` presets in `.eslintrc.json`, which no longer exist in current angular-eslint. Drop them unless the rules are wanted. |
| `karma`, `karma-*`, `jasmine-core`, `@types/jasmine` | 6.3 / 3.8 / 3.6 | karma 6.4.4 (deprecated upstream) | U, then **R** | Keep Karma while the versions move, so there is a stable test gate. Since Angular 21, Vitest is the default for new projects. Move to Vitest with `ng g @schematics/angular:refactor-jasmine-vitest` (see Phase 21). |
| `protractor`, `@types/jasminewd2`, `jasmine-spec-reporter`, `ts-node`, `e2e/` | 7.0 / 2.0 / 5.0 / 8.3 | protractor 7.0.0 (EOL, 2023) | **X** | The `e2e` target in `angular.json` uses the `protractor` builder, which later CLIs no longer have. `ts-node` is only there for Protractor. Delete them all in Phase 0. If E2E is wanted later, add Playwright as a separate task. |
| `@types/node` | ^12.11.1 | — | U | Match it to the Node version of each phase. |
| `@ionic/angular-toolkit` | ^6.0.0 | 13.0.0 | U or X | It is only used as the schematics collection (`angular.json` → `cli.defaultCollection`, which Angular 14+ renames to `schematicCollections`). Each version is pinned to a range of Angular majors (see the `ionic-app-upgrades` tables). **Recommendation: remove it** and use plain `ng generate`. If it stays, use the version for each Angular major (Angular 18 → 12.1, 19 → 12.2, 20 → 12.3, 21/22 → 13). |
| `@ionic/cli` | 6.19.1 | 7.2.1 | **X** | Only used in npm scripts (`ionic build`, `ionic cap run`). Replace with `ng build` and `npx cap ...` (see decision D4). |
| `@capacitor/cli` | ^5.0.0 | 9.2.0 | U | |
| `cordova-res` | 0.15.4 | 0.15.4 (abandoned) | R | Replace with `@capacitor/assets` 4.0.0 (Node ≥20.9) when icons or splash screens are generated again. That will likely happen in the UI rebrand. |
| npm script `jetify cordova plugins` (`npx jetifier`) | — | — | X | Not needed once Cordova is gone and AndroidX is the default. |

### 1.3 Android native project

| Item | Current | Capacitor 6 | Capacitor 7 | Capacitor 8 | Capacitor 9 (final) |
|---|---|---|---|---|---|
| `minSdkVersion` | 22 | 22 | 23 | 24 | **26** |
| `compileSdkVersion` / `targetSdkVersion` | 33 / 33 | 34 | 35 | **36** (Play minimum) | **37** (target is taken from compileSdk) |
| AGP (`android/build.gradle`) | 8.1.0 | 8.2.1 | 8.7.2 | 8.13.0 | **9.4.1** |
| Gradle wrapper | 8.0 (bin) | 8.2.1 | 8.11.1 | 8.14.3 | **9.8.2** (all) |
| JDK used to build | 17 (`capacitor.build.gradle`) | 17 | **21** | 21 | 21 |
| `cordovaAndroidVersion` | 10.1.1 | 10.1.1 | 10.1.1 | 14.0.1 | 15.1.0 (only if Cordova is used, which it will not be after Phase 1) |
| `google-services` classpath | 4.3.15 | — | — | — | Remove it: there is no `google-services.json` and no Firebase. |
| `jcenter()` | in `buildscript` + `allprojects` | Replace with `mavenCentral()` early. JCenter is read-only, and Gradle 9 removes the helper. | | | |
| `MainActivity.java` | plain `BridgeActivity` | | | | Add `EdgeToEdge.enable(this)` (Capacitor 9, Step 8). |
| `proguard-android.txt`, `minifyEnabled false` | yes | | | | Becomes `proguard-android-optimize.txt`. R8 is on by default (`minifyEnabled true`), so the release build needs a smoke test. |
| `configChanges` (Manifest) | `...uiMode` | | + `navigation` | + `density` | |
| `versionCode` / `versionName` | 8 / 1.5.0 | | | | Bump to 9 / 2.0.0 for the release. |

Other findings in `android/` and the config:

- `capacitor.config.ts` has `appId: 'io.ionic.starter'`, but the real `applicationId` and `namespace` are `es.elpokino.app` (`android/app/build.gradle`). Fix `appId` in Phase 0. `npx cap run` uses it to launch the app. Never change `applicationId`, or the Preferences data and the Play listing are lost.
- `bundledWebRuntime: false` must be removed before Capacitor 7. `hideLogs: true` should become `loggingBehavior: 'none'`, or `'debug'` if debug logs are wanted.
- `android/keystore.jks` is **committed to git**. Upgrade testing needs the same signing key to check that data survives an in-place update. Separately, decide whether the keystore should be removed from history and rotated (open question).
- `android:usesCleartextTraffic="true"` is not needed. The app loads only bundled assets. Consider removing it.
- The `<queries>` entry for `TTS_SERVICE` in the Manifest is correct and needed for TTS on Android 11+. Keep it.

### 1.4 Architecture notes relevant to the upgrade

- The app is NgModule-based: `AppModule`, a module per page (`home`, `deck`, `settings`, `about`, `instructions`, `sandbox`), plus `ComponentsModule` and `ModalsModule`. It bootstraps with `platformBrowserDynamic().bootstrapModule` (`src/main.ts`) and lazy-loads with `loadChildren` and dynamic `import()`, which is already the modern syntax.
- 12 `*ngIf/*ngFor` uses. Template-driven `ngModel` only, no reactive forms.
- Templates use the **legacy Ionic form syntax**: `<ion-item><ion-label>…</ion-label><ion-checkbox|ion-select|ion-range>` in `pages/deck/deck.page.html` (4 checkboxes in a popover), `modals/settings/languages/languages.component.html` (2 selects, 3 ranges) and `modals/settings/auto-flip/auto-flip.component.html` (1 range).
- The 12 `*.spec.ts` files are CLI scaffolding (`should create`). Some may already fail, for example `shared/deck.spec.ts` injects `Deck` through `TestBed`. Record the baseline result in Phase 0.

---

## 2. Risks and breaking changes for this codebase

| # | Risk | Where | Phase | Mitigation |
|---|---|---|---|---|
| R1 | **Settings and the saved deck are lost on update.** The keys are `lsKeyAutoflipTime`, `lsKeyUserLanguage`, `lsKeyVoice*` and `lsKeySavedDeck`. | `services/data-repository.service.ts` | every Capacitor phase | Keep `applicationId` and the signing key. Do not call `Preferences.configure({group})` or `clear()`. Run the "upgrade-in-place" smoke test (§3 gate G5) with the **release** build of 1.5.0 as the starting point. |
| R2 | **About page shows `0.0.0 (0)`.** `Platform.is('cordova')` is only true while `cordova.js` is injected. After the Cordova plugin is removed it is false, and the code falls back to the dummy version. | `pages/about/about.page.ts:23-29`, `app.module.ts:1,33` | 1 | Replace it with `Capacitor.isNativePlatform()` plus `await App.getInfo()` (`version`, `build`). Remove the `AppVersion` provider. |
| R3 | **Settings UI breaks (Ionic 8).** The legacy `ion-label` + control layout inside `ion-item` was deprecated in 7 and removed in 8. It is used in the popover checkboxes and in the select and range controls. | `deck.page.html:19-38`, `languages.component.html:17-63`, `auto-flip.component.html:20` | 4 (migrate) / 6 (required) | Use the modern syntax: `<ion-checkbox justify="space-between">Label</ion-checkbox>`, `<ion-select label="…" interface="popover">` and `<ion-range [label]="…">`/`aria-label`. Check the `ionChange` handlers (`onChangeAutoflip($event)`, `onVolumeChange($event)`). In Ionic 9, `ion-select` `ionChange` fires only when the value really changes, which is fine here. Check the checkbox CSS variables (`--background` → `--checkbox-background`). |
| R4 | **Language and voice selection silently break (ngx-translate 18).** `translate.currentLang === 'es'` compares a Signal to a string and is always false, so TTS falls back to `en-GB`. `setDefaultLang('es')` no longer exists. `new TranslateHttpLoader(http, './assets/i18n/', '.json')` does not compile. `TranslateModule` is removed from the 7 page and feature modules. | `shared/card.ts:31`, `app.component.ts:64,71,73`, `app.module.ts:13-31`, `*.module.ts` | 10 | Use `currentLang()` or `getCurrentLang()`, `setFallbackLang('es')` and `provideTranslateService({ loader: provideTranslateHttpLoader({prefix:'./assets/i18n/', suffix:'.json'}), fallbackLang:'es' })` in `AppModule.providers`. Import the standalone `TranslatePipe` (and `TranslateDirective` if used) in each NgModule's `imports`. Add a unit test for `Card.speak` language inference. |
| R5 | **The web build lands in the wrong folder.** Since Angular 17/18, the application builder writes to `www/browser/` instead of `www/`. `webDir: 'www'` would then sync an empty folder or the old content. | `angular.json` (`outputPath: "www"`), `capacitor.config.ts` | 9 | After the `use-application-builder` migration, set `"outputPath": {"base": "www", "browser": ""}`. Check that `www/index.html` exists before every `cap sync`. |
| R6 | **The content draws under the status bar (edge-to-edge).** targetSdk 35+ forces edge-to-edge on Android 15+. Capacitor 8 moves this to `SystemBars`, and Capacitor 9 changes its default to `insetsHandling: 'native'` and requires `EdgeToEdge.enable` in `MainActivity`. | `MainActivity.java`, `styles.xml`, `app.component.html` (dark `ion-toolbar`/menu), `theme/variables.scss` | 11, 14, 17 | Ionic uses `env(safe-area-inset-*)` through `--ion-safe-area-*`, which is compatible. Check the menu and header on Android 15/16 devices or emulators at every Capacitor phase. Decide on the status bar colour without the `status-bar` plugin (it may be needed again if a coloured bar is wanted, see open questions). |
| R7 | **Release-only crashes from R8 (Capacitor 9).** `minifyEnabled true` and the new ProGuard file can strip plugin classes. | `android/app/build.gradle` | 17 | Run `./gradlew assembleRelease` and test the signed release APK on a device (TTS, Preferences, About). Add keep rules only if something fails. |
| R8 | **`minSdk` 26 drops Android 5.1–7.1 users.** | `variables.gradle` | 11 (23), 14 (24), 17 (26) | Check the Play Console device stats before Phase 17 (open question). |
| R9 | **Toolchain mismatch on this machine.** Node 24 is too new for Angular 13–19 to be supported, and JDK 25 is too new for Gradle 8.0–8.14. | — | all | Use nvm or volta with a Node version per phase, and JDK 17/21 side by side (see Pre-requisites). |
| R10 | **Zone.js and change-detection defaults change (Angular 21/22).** New apps are zoneless in 21. In 22, components with no strategy default to `OnPush` (the old Default is renamed `Eager`). The app sets fields after `await` of modals, `timer()` subscriptions (`deck.page.ts` autoflip) and TTS promises. | `main.ts`, `deck.page.ts`, all components | 16, 18 | Keep Zone.js: `bootstrapModule(AppModule, { applicationProviders: [provideZoneChangeDetection()] })` (per `ionic-app-upgrades` 8→9, Step 3.7). Let `ng update` add `ChangeDetectionStrategy.Eager` to existing components. Going zoneless is an optional later phase. |
| R11 | **Polyfills and test bootstrap files change.** `polyfills.ts` imports `zone.js/dist/zone`, and the `zone-flags.ts` and `test.ts` files use `require.context`. | `src/polyfills.ts`, `src/test.ts`, `src/zone-flags.ts`, `angular.json` | 3, 8 | `ng update` 15 moves polyfills to an array and removes `test.ts`. v17 changes the import to `zone.js`. Keep `__Zone_disable_customElements` (Ionic needs it) in `zone-flags.ts`. |
| R12 | **Ionic 9 import paths.** In Ionic 9, `@ionic/angular` is the standalone entry point, and `IonicModule` is in `@ionic/angular/lazy`. The `~@ionic/angular/css/...` imports must lose the `~`. `moduleResolution: "node"` cannot resolve the subpaths. | every `*.module.ts`, the controller imports in pages, `global.scss`, `tsconfig.json` | 19 | Run `npx @ionic/migrate`, then check: imports from `@ionic/angular/lazy`, `"moduleResolution": "bundler"`, no `~` in `global.scss`. |
| R13 | **Lint breaks completely.** The `ng-cli-compat` presets were removed, and ESLint 9+ only reads flat config. | `.eslintrc.json` | 9 (or earlier if it blocks) | Replace it with a flat `eslint.config.js` (`angular-eslint` + `typescript-eslint` recommended). Keep the custom rules (`component-class-suffix` Page/Component, the `TAG` naming exception, `no-underscore-dangle` off). |
| R14 | **Android build fails on Gradle 9.** Causes: `jcenter()`, `proguard-android.txt`, the fixed Cordova includes in `settings.gradle` and `app/build.gradle` (`flatDir`, `:capacitor-cordova-android-plugins`), and implicit `rootProject.ext` lookup. | `android/build.gradle`, `settings.gradle`, `app/build.gradle` | 17 (jcenter earlier) | Follow `capacitor-app-upgrades/references/upgrade-v8-to-v9.md` Step 4 (4a–4k). |

---

## 3. Phased path

### Conventions for every phase

- One phase = one branch, `upgrade/NN-<slug>`, and one PR. Each phase starts from `main` after the previous PR is merged. Phases marked "may combine" can share a PR as separate commits.
- **Procedure sources (follow them, they are the source of truth for each step):**
  - Angular phases: the official guide `https://angular.dev/update-guide?v=<from>-<to>&l=3` (choose "Medium" complexity and "Ionic/Capacitor" off), `ng update`, and the `angular-developer` skill (`.claude/skills/angular-developer/`, see `references/migrations.md` and `references/cli.md`). Use the `ionic-angular` and `capacitor-angular` skills for Ionic/Capacitor-in-Angular patterns.
  - Ionic phases: the `ionic-app-upgrades` skill, file `references/upgrade-v6-to-v7.md`, `-v7-to-v8.md` or `-v8-to-v9.md` (it mirrors `https://ionicframework.com/docs/updating/<n>-0`).
  - Capacitor phases: the `capacitor-app-upgrades` skill, file `references/upgrade-v5-to-v6.md` … `-v8-to-v9.md` (it mirrors `https://capacitorjs.com/docs/updating/<n>-0`). **That skill says not to run `npx cap migrate`.** Apply every step by hand so each change is visible. This plan follows it. `npx cap migrate` is only a fallback reference. The `capacitor-plugin-upgrades` skill is for plugin projects, so it does **not** apply here.
  - Skills may have moved to `.agents/skills/`. Use whichever location exists.
- **Always pin majors** in installs (`@capacitor/core@7`, `@ionic/angular@8`, `ng update @angular/core@15 @angular/cli@15`). Never use `@latest` in an intermediate phase.
- Run `ng update` with the `--force` flag only when a third-party peer range (ngx-translate, angular-eslint) blocks it. Record each use in the PR.
- Switch Node with `nvm use <ver>` before `npm ci`. Commit the `.nvmrc` change in the same PR.

### Verification gates (referenced as G1–G6)

| Gate | Check |
|---|---|
| G1 Build | `npx ng build --configuration production` succeeds with no new warnings over budget. `www/index.html` exists (R5). |
| G2 Lint | `npx ng lint` passes. Gate is waived in phases 0–8 if the old ESLint cannot run, which must be recorded in the PR. |
| G3 Unit | `npx ng test --watch=false --browsers=ChromeHeadless` (later `ng test` with Vitest). The pass count must be ≥ the Phase 0 baseline. |
| G4 Android build | `npx cap sync android && (cd android && ./gradlew assembleDebug)`. In Capacitor phases also run `./gradlew assembleRelease` (signed with `keystore.jks`). |
| G5 Device smoke | On an emulator **and** a real device where possible (API 26 and 36/37 images): 1) the app launches and the menu and header are not under the status bar; 2) Deck: flip, autoflip, played-cards strip animation, check-card modal, restart; 3) **TTS** speaks the card in ES and EN, and the voice list in Settings → Languages is filled; volume, rate and pitch take effect; 4) **Preferences**: change autoflip time, language and voice settings, play a few cards, kill the app, relaunch, and check that everything is restored (saved deck included); 5) About shows the real `versionName (versionCode)`; 6) hardware back button and side menu work. |
| G6 Upgrade-in-place (Capacitor phases and the final release) | Install the **1.5.0 release APK** (or the Phase 0 baseline release build), set non-default settings and save a deck mid-game. Then `adb install -r` the new release APK, **signed with the same key**, without uninstalling. Every value from G5.4 must be intact. |

### Phase list (overview)

| # | Phase | Node | JDK | Key target versions |
|---|---|---|---|---|
| 0 | Baseline, tooling, dead-weight removal | 16 | 17 | no version bumps |
| 1 | Drop Cordova: app-version → `@capacitor/app` | 16 | 17 | Capacitor 5 (unchanged) |
| 2 | Angular 14 + RxJS 7 | 16 | 17 | Angular 14.3, TS 4.8, RxJS 7.8, zone 0.12 |
| 3 | Angular 15 | 18 | 17 | Angular 15.2, TS 4.9, zone 0.13 |
| 4 | Ionic 7 + modern form syntax | 18 | 17 | @ionic/angular 7.8 |
| 5 | Angular 16 | 18 | 17 | Angular 16.2, TS 5.1, zone 0.13 |
| 6 | Ionic 8 | 18 | 17 | @ionic/angular 8.8 |
| 7 | Capacitor 6 | 18 | 17 | Capacitor 6, TTS 5.1, SDK 34, AGP 8.2.1 |
| 8 | Angular 17 | 18/20 | 17 | Angular 17.3, TS 5.4, zone 0.14 |
| 9 | Angular 18 + application builder + flat ESLint | 20 | 21 | Angular 18.2, TS 5.5, zone 0.14.10, @angular/build |
| 10 | ngx-translate 18 | 20 | 21 | @ngx-translate/core + http-loader 18.1 |
| 11 | Capacitor 7 | 20 | 21 | Capacitor 7, TTS 6.1, SDK 35, minSdk 23, AGP 8.7.2 |
| 12 | Angular 19 | 20 | 21 | Angular 19.2, TS 5.8, zone 0.15 |
| 13 | Angular 20 | 22 | 21 | Angular 20.3, TS 5.9 |
| 14 | Capacitor 8 (**first Play-compliant build**) | 22 | 21 | Capacitor 8, TTS 8.0, SDK 36, minSdk 24, AGP 8.13 |
| 15 | Angular 21 | 22 | 21 | Angular 21.2, TS 5.9, zone 0.16 |
| 16 | Angular 22 | 24.15+ | 21 | Angular 22.3, TS 6.0, angular-eslint 22, ESLint 10 |
| 17 | Capacitor 9 | 24 | 21 | Capacitor 9.2, TTS 9.0, SDK 37, minSdk 26, AGP 9.4.1, Gradle 9.8.2 |
| 18 | Ionic 9 | 24 | 21 | @ionic/angular 9.1 (+ toolkit 13 if kept) |
| 19 | Release 2.0.0 | 24 | 21 | versionCode 9 |
| 20 | Test runner → Vitest | 24 | — | `@angular/build:unit-test`, vitest 4/5 |
| 21 | *(optional)* Modernization: standalone, control flow, signals, animations, zoneless | 24 | — | — |
| → | UI rebrand ([ui-rebrand.md](./ui-rebrand.md)) | | | |

Ordering rationale: the Node version only moves forward. Each Ionic step runs as soon as its Angular minimum is met, so template breakage is found in small pieces. Each Capacitor step runs when its Node minimum is met. Ionic 9 comes last because it needs Angular 18–22, Capacitor 7+ and TS 5.4+, and its migration tool works best on the final versions. **Fast-track option** (open question Q1): if a Play update is urgent, Phases 7, 11 and 14 can move right after Phase 1. Run the web build (`ng build`) on the old Node, then switch Node and JDK for `npm ci`, `cap sync` and Gradle. This gives a targetSdk 36 build in about 4 PRs, on the old Angular/Ionic.

---

### Phase 0: Baseline, tooling, dead weight

- **Tooling:** add `.nvmrc` (`16`). Install JDK 17 and 21 (see §4). Write down `node -v`, `java -version` and `./gradlew --version` in the PR.
- **Baseline:** `npm ci`, then gates G1, G3 and G4. Record the unit-test pass/fail count. Build a signed **release APK of 1.5.0** and keep it as the G6 starting point (tag `pre-upgrade-baseline`).
- **Changes (no version bumps):**
  - Remove `protractor`, `@types/jasminewd2`, `jasmine-spec-reporter`, `ts-node`, `e2e/`, the `e2e` target in `angular.json` and `e2e/tsconfig.json` in `.eslintrc.json` `parserOptions.project`.
  - Remove `cordova-res` and the `jetify` script.
  - `capacitor.config.ts`: `appId: 'es.elpokino.app'`, remove `bundledWebRuntime`.
  - `android/build.gradle`: `jcenter()` → `mavenCentral()`, remove the `google-services` classpath and the apply block in `app/build.gradle` if unused.
  - Replace the npm scripts (decision D4): `build`, `build:prod`, `start` (`ng serve`), `test`, `lint`, `cap:sync`, `android:open`, `android:run` (`npx cap run android`), `android:live` (`npx cap run android -l --host=0.0.0.0`). Remove `@ionic/cli`.
- **Gate:** G1, G3 (≥ baseline), G4, G5.

### Phase 1: Replace the Cordova app-version plugin

- `npm uninstall @awesome-cordova-plugins/app-version @awesome-cordova-plugins/core cordova-plugin-app-version`.
- `about.page.ts`: `import { App } from '@capacitor/app'; import { Capacitor } from '@capacitor/core';`. Use `if (Capacitor.isNativePlatform()) { const i = await App.getInfo(); this.appVersionNumber = i.version; this.appVersionCode = i.build; }`. Remove the `AppVersion` and `Platform` constructor params, and the `AppVersion` provider in `app.module.ts`.
- Decide on haptics, keyboard and status-bar (D5). Uninstall them if they are not used.
- `npx cap sync android`. Check that `android/capacitor-cordova-android-plugins` no longer has plugins. The fixed include stays until Capacitor 9 removes it.
- **Gate:** G1, G3, G4, G5 (About shows `1.5.0 (8)`), G6.

### Phase 2: Angular 13 → 14 (+ RxJS 7)

- `ng update @angular/core@14 @angular/cli@14`. Then `npm i -D @angular-eslint/builder@14 @angular-eslint/eslint-plugin@14 @angular-eslint/eslint-plugin-template@14 @angular-eslint/template-parser@14 typescript@~4.8`, and `npm i rxjs@~7.8 zone.js@~0.12`.
- Expected code changes: the migration removes `entryComponents: []` (`app.module.ts:18`) and renames `defaultCollection` to `schematicCollections`. Typed-forms migration: none, since there are no reactive forms. Replace the 3× `.toPromise()` with `firstValueFrom(...)` (`app.component.ts:71,73`, `settings.page.ts:79`). Align `@angular-devkit/build-angular` with the CLI (it is 13.2 vs 13.4 today).
- **Gate:** G1–G5.

### Phase 3: Angular 14 → 15

- `nvm use 18`. `ng update @angular/core@15 @angular/cli@15`. angular-eslint 15. TS ~4.9. zone ~0.13.
- Expected changes: `polyfills` becomes an array in `angular.json` (`["zone.js"]` + `src/zone-flags.ts`). `src/test.ts` is removed. `tsconfig` gets `target: ES2022` + `useDefineForClassFields: false`. Update `.browserslistrc` to Ionic 7's list (`Chrome >=79 …`).
- **Gate:** G1–G5.

### Phase 4: Ionic 6 → 7

- Procedure: `ionic-app-upgrades` → `references/upgrade-v6-to-v7.md`. `npm i @ionic/angular@7`. Toolkit: `@ionic/angular-toolkit@9`, or remove it (D3).
- Expected changes: migrate **all** form controls to the modern syntax now (R3: `deck.page.html`, `languages.component.html`, `auto-flip.component.html`). Rename the checkbox CSS variables if they are customized in SCSS. Check the `ion-popover` with `trigger`/`dismissOnSelect`.
- **Gate:** G1–G5. Pay extra attention to the Settings and Deck popover UI, in light and dark.

### Phase 5: Angular 15 → 16

- `ng update @angular/core@16 @angular/cli@16`. angular-eslint 16. TS ~5.1. zone ~0.13.
- Expected changes: small. `@Component` `moduleId` and similar are removed. Check `@ngx-translate` 14 still installs (peer `>=13`).
- **Gate:** G1–G5.

### Phase 6: Ionic 7 → 8

- Procedure: `ionic-app-upgrades` → `references/upgrade-v7-to-v8.md`. `npm i @ionic/angular@8`. Toolkit 10, or removed.
- Expected changes: remove any remaining `legacy` usage, update `.browserslistrc` (Chrome ≥89), move the `IonBackButtonDelegate` import if used (it is not). Optional: dark palette CSS import (leave it for the rebrand).
- **Gate:** G1–G5.

### Phase 7: Capacitor 5 → 6

- Procedure: `capacitor-app-upgrades` → `references/upgrade-v5-to-v6.md`, applied by hand.
- `npm i @capacitor/core@6 @capacitor/android@6 @capacitor/app@6 @capacitor/preferences@6 @capacitor-community/text-to-speech@5` and `npm i -D @capacitor/cli@6`.
- Android: SDK 34, AGP 8.2.1, wrapper 8.2.1, and the androidx variables from the guide. Use Android Studio Hedgehog+ and JDK 17.
- **Gate:** G1, G3, G4 (debug + release), G5, **G6**.

### Phase 8: Angular 16 → 17

- `ng update @angular/core@17 @angular/cli@17`. angular-eslint 17. TS ~5.4. zone ~0.14.
- Expected changes: `zone.js/dist/zone` → `zone.js`. **Do not** run the control-flow migration here, it belongs to Phase 21. Keep the webpack `browser` builder for now. ngx-translate 14 is still OK.
- **Gate:** G1–G5.

### Phase 9: Angular 17 → 18 + application builder + flat ESLint

- `nvm use 20`. `ng update @angular/core@18 @angular/cli@18`, then `ng update @angular/cli --name use-application-builder`. TS ~5.5. zone ~0.14.10.
- Expected changes: `angular.json` builders become `@angular/build:application` and `dev-server`, and `@angular-devkit/build-angular` moves to `@angular/build`. **Set `outputPath: { "base": "www", "browser": "" }` (R5).** `browserTarget` becomes `buildTarget`. Remove `vendorChunk` and `buildOptimizer`. Remove the `~` prefix from the `global.scss` imports. `HttpClientModule` becomes `provideHttpClient()`; the migration offers it, or do it in Phase 10.
- ESLint (R13): `npm i -D angular-eslint@18 typescript-eslint@8 eslint@9`. Replace `.eslintrc.json` with `eslint.config.js` and port the custom rules. Remove the `eslint-plugin-import/jsdoc/prefer-arrow` deps unless they are needed.
- **Gate:** G1–G5. Check that `www/index.html` and assets (`assets/i18n/*.json`, `./svg` icons, Rubik font) are present after the build.

### Phase 10: ngx-translate 14 → 18

- `npm i @ngx-translate/core@18 @ngx-translate/http-loader@18`.
- Code (R4):
  - `app.module.ts`: remove `TranslateModule.forRoot` and the `createTranslateLoader` factory. Add `provideTranslateService({ loader: provideTranslateHttpLoader({ prefix: './assets/i18n/', suffix: '.json' }), fallbackLang: 'es' })` and `provideHttpClient()` to `providers`.
  - Feature modules (`home`, `deck`, `settings`, `about`, `instructions`, `modals`): replace `TranslateModule` with `TranslatePipe` (standalone) in `imports`.
  - `app.component.ts`: `setDefaultLang('es')` → `setFallbackLang('es')`. `use()` still returns an Observable, so keep `firstValueFrom`.
  - `shared/card.ts:31`: `this.translate.currentLang === 'es'` → `this.translate.getCurrentLang() === 'es'`.
  - Grep for `defaultLang`, `onDefaultLangChange` and `langs`.
- **Gate:** G1–G5. Switch the language ES↔EN in Settings, restart, and check the language persists and TTS uses the matching voice.

### Phase 11: Capacitor 6 → 7

- Procedure: `capacitor-app-upgrades` → `references/upgrade-v6-to-v7.md`. JDK 21, Android Studio Ladybug+.
- `npm i @capacitor/core@7 @capacitor/android@7 @capacitor/app@7 @capacitor/preferences@7 @capacitor-community/text-to-speech@6` and `-D @capacitor/cli@7`.
- Android: minSdk 23, SDK 35, AGP 8.7.2, wrapper 8.11.1, and `configChanges` + `navigation`. Edge-to-edge is now enforced on Android 15. Check the header and menu insets (R6).
- **Gate:** G1, G3, G4, G5 (API 35 emulator), G6.

### Phase 12: Angular 18 → 19

- `ng update @angular/core@19 @angular/cli@19`. angular-eslint 19. TS ~5.8. zone ~0.15.
- Expected changes: the migration adds `standalone: false` to every NgModule-declared component and page, since standalone is now the default. This is a large but mechanical diff.
- **Gate:** G1–G5.

### Phase 13: Angular 19 → 20

- `nvm use 22`. `ng update @angular/core@20 @angular/cli@20`. angular-eslint 20. TS ~5.9.
- Expected changes: `*ngIf/*ngFor` are deprecated but still work. Some lifecycle and test APIs are renamed by the migration.
- **Gate:** G1–G5. *May combine with Phase 12.*

### Phase 14: Capacitor 7 → 8 (first Google Play-compliant build)

- Procedure: `capacitor-app-upgrades` → `references/upgrade-v7-to-v8.md`. Android Studio Otter+.
- `npm i @capacitor/core@8 @capacitor/android@8 @capacitor/app@8 @capacitor/preferences@8 @capacitor-community/text-to-speech@8` and `-D @capacitor/cli@8`.
- Android: minSdk 24, **SDK 36**, AGP 8.13.0, wrapper 8.14.3, `compileSdk =` assignment syntax, `configChanges` + `density`, `cordovaAndroidVersion 14.0.1`. Remove any `adjustMarginsForEdgeToEdge`. Configure `plugins.SystemBars` if needed (R6).
- **Gate:** G1, G3, G4, G5 (API 36), **G6**. Optional: ship a 1.6.0 release here to unblock the Play Store (Q1).

### Phase 15: Angular 20 → 21

- `ng update @angular/core@21 @angular/cli@21`. angular-eslint 21. zone ~0.16.
- Expected changes (R10): make sure Zone change detection is explicit, with `provideZoneChangeDetection()` in `bootstrapModule(AppModule, { applicationProviders: [...] })` in `main.ts`, and `zone.js` in the polyfills. Karma keeps working. Do not switch the runner here.
- **Gate:** G1–G5.

### Phase 16: Angular 21 → 22

- `nvm use 24` (≥24.15). `ng update @angular/core@22 @angular/cli@22`. `typescript@~6.0`. `angular-eslint@22`, `typescript-eslint@8`, `eslint@10`. `@types/node@24`.
- Expected changes: the migration marks components `ChangeDetectionStrategy.Eager` (R10). The router's `paramsInheritanceStrategy` now defaults to `'always'`; the routes have no params, so there is low risk, but check it. `@angular/animations` shows a deprecation warning; leave it for Phase 21.
- **Gate:** G1–G5.

### Phase 17: Capacitor 8 → 9

- Procedure: `capacitor-app-upgrades` → `references/upgrade-v8-to-v9.md` (Steps 2–4, 8a, 9 and 10; skip the iOS steps). Node 24, Android Studio 2026.1.4+.
- `npm i @capacitor/core@9 @capacitor/android@9 @capacitor/app@9 @capacitor/preferences@9 @capacitor-community/text-to-speech@9` and `-D @capacitor/cli@9`.
- Android:
  - minSdk 26 and SDK 37. AGP 9.4.1. Wrapper 9.8.2 (`./gradlew wrapper --gradle-version 9.8.2 --distribution-type all`).
  - Remove `targetSdkVersion` from `app/build.gradle`, use `proguard-android-optimize.txt` and turn R8 on.
  - Declare `def androidxAppCompatVersion = rootProject.ext...` and the other variables in `app/build.gradle`.
  - Remove the Cordova includes from `settings.gradle` and the `flatDir`/`:capacitor-cordova-android-plugins` lines from `app/build.gradle` (R14).
  - Add `EdgeToEdge.enable(this)` in `MainActivity.java`. Check `SystemBars.insetsHandling` ('native' is the default).
  - Clean the AGP-assistant flags out of `gradle.properties`.
- **Gate:** G1, G3, G4 (**release with R8**), G5 (API 26 and 37), **G6**.

### Phase 18: Ionic 8 → 9

- Procedure: `ionic-app-upgrades` → `references/upgrade-v8-to-v9.md`. Run `npx @ionic/migrate` first on a clean tree, then do the manual steps. `npm i @ionic/angular@9`. Use `@ionic/angular-toolkit@13` only if it is kept.
- Expected changes (R12): `IonicModule`, controllers and `AnimationController` imports move to `@ionic/angular/lazy` (all `*.module.ts`, `deck.page.ts`, `home.page.ts`, `about.page.ts`, `settings.page.ts`, the modals). `tsconfig.json` gets `"moduleResolution": "bundler"`. Remove any remaining `~` in `global.scss`. Update `.browserslistrc` (Safari/iOS ≥16; Android is unchanged).
- Check the modal defaults and `ion-select` `ionChange` behaviour in the Languages modal.
- **Gate:** G1–G5.

### Phase 19: Release 2.0.0

- `versionCode 9`, `versionName "2.0.0"`. Full G1–G6 on a release build signed with the production key. Upload to the internal testing track first.

### Phase 20: Test runner: Karma → Vitest

- Follow angular.dev "Migrating to Vitest": `ng g @schematics/angular:refactor-jasmine-vitest` (experimental, review the output). Switch the `test` target to `@angular/build:unit-test` with `runner: vitest`. `npm i -D vitest jsdom`. Remove `karma*`, `jasmine*`, `@types/jasmine` and `karma.conf.js`. Update `tsconfig.spec.json` types.
- Replace the scaffolding specs with useful ones: `Deck` shuffle/restore (`DeckRestoreObject`), `Card.speak` language inference (mock `TextToSpeech`), and `DataRepositoryService` (mock `Preferences`).
- Why it is separate: changing the runner during the version bumps would remove the stable G3 reference. Karma still works in Angular 22.
- **Gate:** G1, G2, G3 (Vitest).

### Phase 21 (optional, separate from the version bumps): Modernization

Each item is its own PR, using the `angular-developer` skill (`references/migrations.md`) and `ionic-angular` (`references/standalone-vs-ngmodules.md`):

1. `ng g @angular/core:control-flow` (12 `*ngIf/*ngFor` uses).
2. `ng g @angular/core:inject`, `signal-input-migration`, `output-migration`, `self-closing-tag`.
3. Standalone (`ng g @angular/core:standalone`, 3 passes), then `IonicModule.forRoot` → `provideIonicAngular()` with per-component imports from `@ionic/angular`. This removes the deprecated `IonicModule` and the `/lazy` path.
4. Replace `@angular/animations` in `played-cards-strip.component.ts` with `animate.enter/leave`, and remove `BrowserAnimationsModule`.
5. Zoneless (optional, after 3): use signals for `deck.page.ts` state and remove `zone.js`.

It is best done before or alongside the UI rebrand, since both touch the same templates. Agree the order with the rebrand owner.

---

## 4. Pre-requisites

- **Node version manager:** nvm (or volta) with Node **16, 18, 20, 22 and 24 (≥24.15)** installed. Commit `.nvmrc` and update it in each phase. Optionally add `"engines": {"node": ">=24.15"}` in Phase 16+. The machine's default Node 24 and npm 11 are only right from Phase 16 on.
- **JDK:** install **Temurin 17** (Phases 0–8) and **Temurin 21** (Phase 9 on) next to the system JDK 25. Point `JAVA_HOME`, or Android Studio's *Gradle JDK*, to the right one. Gradle 8.0–8.14 does not run on JDK 25. Android Studio's bundled JBR 21 works for Capacitor 7+.
- **Android Studio** must be current (2026.1.4+ for Capacitor 9; older phases work with the newest Studio as long as the Gradle JDK is set). **SDK Platforms 34, 35, 36 and 37**, Build-Tools to match, and emulator images for API 26 (minSdk) and 36/37.
- At least one real Android device, ideally Android 15+, with Spanish and English TTS voices installed (Google TTS).
- The release signing key (`android/keystore.jks` plus its passwords) and the 1.5.0 release APK for G6.
- A clean git tree before each phase. The `npx @ionic/migrate` tool refuses to run on a dirty tree.

---

## 5. Decisions

| ID | Decision |
|---|---|
| D1 | **Replace** `@awesome-cordova-plugins/app-version` + `cordova-plugin-app-version` with `@capacitor/app` `App.getInfo()` (Phase 1). The app then has no Cordova plugin. |
| D2 | **Vitest** replaces Karma/Jasmine, as Angular's current default, after the version bumps (Phase 20). Protractor is deleted (Phase 0), with no E2E replacement in this plan. |
| D3 | **Remove `@ionic/angular-toolkit`** (only schematics, each version tied to a few Angular majors). If kept, follow the version table in `ionic-app-upgrades`. |
| D4 | **Plain `ng` + `npx cap`** instead of the Ionic CLI. The capawesome skills and the Capacitor docs use `npx cap`. Livereload: `npx cap run android -l --host=0.0.0.0`. |
| D5 | **Remove** the unused `@capacitor/haptics`, `@capacitor/keyboard` and `@capacitor/status-bar` (to confirm, Q3). |
| D6 | **Standalone, control flow, signals and zoneless are optional** and come after the bumps (Phase 21). The upgrade keeps NgModules and Zone.js. |
| D7 | Follow the skill rule: **apply Capacitor steps by hand, do not run `npx cap migrate`**. |

---

## 6. Rollback strategy

- Each phase is a separate PR on top of a green `main`. Tag `main` after each merged phase (`upgrade-pNN`). Rolling back means reverting that PR, or resetting a working branch to the previous tag. Do not rewrite `main`.
- `package-lock.json` is committed in every phase, so `git checkout upgrade-pNN && nvm use && npm ci` rebuilds any earlier state. Keep the `.nvmrc` and JDK notes in each PR description for the same reason.
- Android: never change `applicationId` or the signing key. Release only after G6. Use Play's **internal or closed testing track** with a staged rollout. A bad Play release cannot be downgraded (a new versionCode is needed), so the fix is a forward release of the previous good tag with a higher `versionCode`.
- Preferences data: the upgrade does not migrate or rewrite storage, so rolling back the code keeps the data. Avoid adding storage-format changes in these phases.
- If a phase stalls (for example an upstream incompatibility), `main` stays shippable at the previous tag. The fast-track option (Q1) can still deliver a Play-compliant build from there.

---

## 7. Open questions

1. **Q1 Play urgency:** is a Store update needed before the full chain is done? If so, run the fast-track (Phases 7 → 11 → 14 right after Phase 1, on Angular 13/Ionic 6) and ship 1.6.0 at targetSdk 36.
2. **Q2 minSdk 26:** what share of active installs (Play Console) is on Android < 8.0? Capacitor 9 drops them. The alternative is to stop at Capacitor 8 (minSdk 24, SDK 36) for now.
3. **Q3 Unused plugins:** remove haptics, keyboard and status-bar? Is a coloured status bar wanted? If so, use `SystemBars`/`StatusBar` in Capacitor 8+, or handle it in the rebrand.
4. **Q4 Signing key in git:** `android/keystore.jks` is tracked. Should it be moved out of the repo (and purged from history)? Is the app enrolled in Play App Signing, which would make the upload key rotatable?
5. **Q5 Release R8:** keep `minifyEnabled true` (the Capacitor 9 default), or keep it off for the first 2.0.0 release to reduce risk?
6. **Q6 E2E:** is any automated device or E2E testing wanted (for example Playwright for the web build, or Maestro for Android)? It is out of scope here.
7. **Q7 Phase 21 timing:** should standalone and control flow come before the UI rebrand (cleaner templates to restyle) or after it?
8. **Q8 Unit-test baseline:** if the scaffold specs already fail in Phase 0, fix them first, or set the G3 baseline at the "known failing" count and replace them in Phase 20?
