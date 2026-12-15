# UI rebrand plan: El Pokino 2026 look

Status: PLAN ONLY, nothing implemented. Date: 2026-12-15.
Scope: the Ionic/Angular companion app (`src/`, `android/`, `resources/`). Do it after the framework upgrade (see [Sequencing](#6-sequencing)).

---

## 1. Brand study (elpokino.es)

Sources fetched on 2026-12-15 (HTTP 200, no blocking):

- `https://elpokino.es/` (a one-page Mobirise site; the "inner pages" are anchors `#content4-3`, `#content4-8`, `#form1-j`, `#header3-6`; `instrucciones.html` returns 404)
- `https://elpokino.es/aviso.html` (legal page, same template)
- `https://elpokino.es/assets/mobirise/css/mbr-additional.css` (theme colours; a copy is in `raw_assets/brand-2026/elpokino.es-mbr-additional.css.txt`)
- `https://elpokino.es/assets/theme/css/style.css` (layout only)
- Images under `https://elpokino.es/assets/images/` (see 1.4)

### 1.1 Main finding

The new identity shows up in the **new box artwork**: a deep navy box with a cream "el Po" and an orange "Kino" with a swash. It is used as the site logo and in the buy section. The site's CSS **has not been re-themed**. It is still the generic Mobirise palette (blue `#149dcc`, green `#21b40c`, …), and the carousel and prize photos still show the **old green box**. So the brand palette below has two sources:

- **(A) Artwork colours.** These are the real new brand. I sampled them from the photos of the box (median of pixels selected by hue), so they are only approximate. The owner must give the official values.
- **(B) Site CSS colours.** These are exact, but they belong to the template, not to the new brand.

### 1.2 Palette

| Role | Hex | Source | Notes |
|---|---|---|---|
| **Navy (brand base)** | `#102B5F` (range `#0C235B`–`#1D3468`) | (A) `new-box-front-2000x1204.png`, `new-box-angle-1198x781.png` | Box background. Photo-sampled. |
| **Orange (wordmark "Kino")** | `#D68618` (range `#D6862C`–`#D69018`) | (A) same | Wordmark and swash, plus the round "1 Pokino" badge. |
| **Cream (wordmark "el Po")** | `#EDE8D0` (photo median `#DDDBC4`, darkened by lighting) | (A) same | Warm off-white. Use as the light surface. |
| Black (navbar/footer) | `#000000` | (B) `mbr-additional.css` `.cid-qEx5X5lMCj .navbar`, `.cid-qBH7gbQaeL` | Site header and footer. |
| Heading navy-teal | `#073B4C` | (B) `.cid-qBwcd4jBie H2`, `.cid-qBwdYNsXFe H1/P`, ordered-list badges | Closest CSS colour to the box navy. |
| Heading blue | `#0F7699` | (B) `.cid-qBwglsuJQZ H2`, `.card-title` | |
| Primary blue | `#149DCC` (hover `#0D6786`) | (B) `.btn-primary`, `.bg-primary`, `.line` | White on it is 3.12:1, which fails AA for body text. |
| Green (legacy) | `#21B40C` (hover `#146C07`) | (B) `.btn-secondary`, `.text-secondary` | Same as the app's current primary. Old green-box era. |
| Yellow | `#EFB300` (hover `#A37A00`) | (B) `.btn-success`, `.bg-success` | Same as the app's current `warning`. |
| Taupe / grey-blue / khaki | `#82786E`, `#879A9F`, `#B1A374` | (B) `.btn-info/-warning/-danger` | Template neutrals. |
| Text grey | `#767676` | (B) `.mbr-section-subtitle`, paragraph text | |
| Surfaces | `#FFFFFF`, `#F9F9F9`, `#EFEFEF`, `#232323` | (B) section backgrounds | |

### 1.3 Typography

| Use on site | Family | Weights loaded | Source |
|---|---|---|---|
| Body, `.display-1/2/5/7` (headings, text) | **Rubik** | 300–900 + italics | Google Fonts `css?family=Rubik:300,…,900i` |
| `.display-4` (nav, buttons, small caps labels) | **Montserrat** | 100–900 + italics | Google Fonts `css?family=Montserrat:100,…,900i` |
| Logo wordmark | Custom/retro display serif ("el PoKino" with swash), **not a web font** | n/a | Raster artwork only |

Both Rubik and Montserrat use the SIL OFL licence, so they can be bundled. The app already ships Rubik (`src/assets/fonts/Rubik/OFL.txt`).

### 1.4 Logo / imagery

| Asset | URL | Format | Notes |
|---|---|---|---|
| Site logo / favicon | `/assets/images/pokino-5-143x86.webp` | Really a PNG with a `.webp` name, 143×86 | A photo of the box, not a vector wordmark. Saved as `raw_assets/brand-2026/site-logo-box-143x86.png`. |
| New box, front | `/assets/images/pokino-5-2000x1204.webp` | PNG with transparency, 2000×1204 | Saved as `raw_assets/brand-2026/new-box-front-2000x1204.png`. Could replace `game_box_transparent.png`. |
| New box, angled | `/assets/images/pokino-4-1198x781.webp` | PNG with transparency | Saved as `raw_assets/brand-2026/new-box-angle-1198x781.png`. |
| Old green box / prize photos | `esquina-ok`, `estampa-ok`, `poker`, `pokino-1984x1488`, `index-meta.jpg` | JPEG | Still the **old** green edition. |
| Favicon | `/favicon.ico` | 404 | The site has no proper favicon. |

There is **no vector logo, SVG or brand sheet on the site**. It has to come from the owner.

### 1.5 Shapes, shadows, tone

- **Buttons:** `.btn` radius `3px`. Section CTAs (`.mbr-section-btn a.btn`) are **pills, radius `100px`**. Hover shadow is `0 10px 40px 0 rgba(0,0,0,.2)`. Padding is `1rem 3rem`, with uppercase Montserrat at 1rem (`.display-4`).
- **Cards/sections:** flat, full-bleed photo sections with parallax, and white content blocks.
- **Imagery:** real photos of the game (cards, cartones, chips, cups). The new box mixes a photo of cartones under a navy wash with the bold retro wordmark.
- **Tone:** Spanish and family-friendly. Copy such as "atención, nervios, diversión, suerte…", "más de 30 años", "hasta 10 jugadores, desde 8 años". Warm and nostalgic, with a classic Spanish-deck feel.

---

## 2. Current app audit

### 2.1 Theme & global

| File:line | Value | Issue |
|---|---|---|
| `src/theme/variables.scss:7` | `--ion-color-primary: #21b40c` | Legacy green. White text on it is 2.76:1, which **fails AA**. |
| `src/theme/variables.scss:8` | `-rgb: 56, 128, 255` | **Wrong.** This is Ionic-blue rgb, not `#21b40c`. |
| `src/theme/variables.scss:11-12` | shade `#1d9e0b` / tint `#37bc24` | OK |
| `src/theme/variables.scss:15` | secondary `#fff200` | |
| `src/theme/variables.scss:16,18` | `-rgb: 61,194,255`, contrast-rgb `255,255,255` with contrast `#000` | **Wrong** rgb values |
| `src/theme/variables.scss:19-20` | shade `#ffff57` (lighter) / tint `#c7c000` (darker) | **Swapped** |
| `src/theme/variables.scss:23-28` | tertiary `#5260ff` … | Ionic default |
| `src/theme/variables.scss:31-36` | success `#2dd36f` … | Ionic default |
| `src/theme/variables.scss:39-44` | warning `#efb300`, `-rgb: 255,196,9` | rgb **wrong** |
| `src/theme/variables.scss:47-52` | danger `#eb445a` … | Ionic default |
| `src/theme/variables.scss:55-60` | dark `#222428` … | Ionic default. Used for every toolbar. |
| `src/theme/variables.scss:63-68` | medium `#767676`, `-rgb: 146,148,156` | rgb **wrong** |
| `src/theme/variables.scss:71-76` | light `#f4f5f8` … | Ionic default |
| `src/theme/variables.scss:78` | `--ion-font-family: Rubik` | No fallback stack |
| `src/theme/variables.scss:80-91` | uppercase `ion-button`, `ion-title` weight 500 | Component styles placed inside `:root` |
| `src/global.scss:28-31` | `@font-face Rubik` → `Rubik-VariableFont_wght.ttf` | No `font-weight` range, no italic face, no `font-display` |
| `src/index.html:7` | `color-scheme: light dark` | Declares dark support, but there is no dark palette |
| `src/index.html:21` | `apple-mobile-web-app-status-bar-style: black` | |
| `src/index.html:3,15` | `<title>Ionic App</title>`, favicon `assets/icon/favicon.png` (64×64, old green "K") | No `theme-color` meta |

**Dark mode:** there is no `prefers-color-scheme` block and no dark palette. `color-scheme: light dark` only makes native widgets go dark. The deck and home screens use photo backgrounds. Instructions and About use the default white background with `ion-text color="dark"`, which would become unreadable once a dark palette exists.

### 2.2 Pages / components (hard-coded colours, fonts, images)

| File:line | Value |
|---|---|
| `src/app/app.component.html:5,15,18` | side menu toolbar/content/items `color="dark"` |
| `src/app/home/home.page.html:2` | toolbar `color="dark"` |
| `src/app/home/home.page.html:16` | `assets/img/game_box_transparent.png` (old green box, 395×264) |
| `src/app/home/home.page.html:24` | hard-coded "© Copyright 2023 POKINO" |
| `src/app/home/home.page.scss:12` | background `homepage-background-dark.jpg` (blurred photo of the old green box) |
| `src/app/home/home.page.scss:19` | `var(--ion-color-light, #f4f5f8)` |
| `src/app/pages/deck/deck.page.html:2` | toolbar `color="dark"` |
| `src/app/pages/deck/deck.page.html:54` | inline `url('../../assets/img/cards/reverso.png')` |
| `src/app/pages/deck/deck.page.html:64,73` | footer items `color="dark"` |
| `src/app/pages/deck/deck.page.html:67,80` | `ion-text color="light"` |
| `src/app/pages/deck/deck.page.html:74` | autoflip button `primary` / `warning` |
| `src/app/pages/deck/deck.page.scss:2,6` | `reverso.png`, radius `3vw` |
| `src/app/pages/deck/deck.page.scss:9` | `box-shadow: 0 0 5px white` |
| `src/app/pages/deck/deck.page.scss:15` | `deck-background.jpg` (green felt, 3000×3000) |
| `src/app/components/card/card.component.scss:2` | radius `3vw` |
| `src/app/components/card/card.component.scss:11-12` | `#fff`, `box-shadow: 0 0 5px black` |
| `src/app/components/check-card/check-card.component.scss:9` | radius `.4em` |
| `src/app/components/check-card/check-card.component.scss:17,19,20` | check mark `#dd8f08`, border `#5e3d03`, shadow `gray` |
| `src/app/components/played-cards-strip/played-cards-strip.component.scss:2` | strip background `#000` |
| `src/app/components/played-cards-strip/played-cards-strip.component.scss:17` | radius `.3em` |
| `src/app/modals/check-card-modal/check-card-modal.component.html:2` | toolbar `color="dark"` |
| `src/app/modals/check-card-modal/check-card-modal.component.scss:2-4` | `deck-background.jpg`; commented `#383a3e` |
| `src/app/modals/settings/auto-flip/auto-flip.component.html:3` | toolbar `color="dark"` |
| `src/app/modals/settings/auto-flip/auto-flip.component.html:16,21` | `primary`/`danger` chip and range |
| `src/app/modals/settings/auto-flip/auto-flip.component.html:28` | inline `--background: transparent` |
| `src/app/modals/settings/languages/languages.component.html:3` | toolbar `color="dark"` |
| `src/app/modals/settings/languages/languages.component.html:67` | inline `style="width:100%"` round button |
| `src/app/modals/settings/languages/languages.component.html:74` | inline `--background: transparent` |
| `src/app/pages/settings/settings.page.html:2` | toolbar `color="dark"` |
| `src/app/pages/about/about.page.html:2` | toolbar `color="dark"` |
| `src/app/pages/instructions/instructions.page.html:2` | toolbar `color="dark"` |
| `src/app/pages/instructions/instructions.page.html:12,47` | `ion-text color="dark"` (body text) |
| `src/app/pages/instructions/instructions.page.html:80` | `ion-text color="medium"` |
| `src/app/pages/sandbox/sandbox.page.html:11` | `--background: green` (dev page) |

No other `font-family` declarations exist. Rubik is the only typeface.

### 2.3 Assets

| Path | Content | Rebrand action |
|---|---|---|
| `src/assets/img/game_box_transparent.png` | Old green box | Replace with the new navy box (a higher-res cut-out from the owner; the site PNG is a stopgap) |
| `src/assets/img/homepage-background-{light,dark}.jpg` | Blurred photo of the old green edition | Replace with a CSS navy gradient or a new photo |
| `src/assets/img/deck-background.jpg` | Green felt | Replace with navy felt or a gradient |
| `src/assets/img/img-2017*.jpg`, `foto-pokino-sin-reflejo-1138x608.jpg` | Old photos | Check whether they are used; probably unused, so remove |
| `src/assets/img/prizes/*.jpg` (6) | Prize photos: green cups, old cartones | Need new-edition photos (open question) |
| `src/assets/img/cards/` (41 files incl. `reverso.png`), `cards-old/` | Spanish deck faces with an "EL POKINO" footer | **Open question:** do they match the new edition? `raw_assets/cards-new*` also exist. |
| `src/assets/icon/favicon.png` | 64×64, old green "K" | Regenerate |
| `resources/icon.png` (1024²), `resources/splash.png` (2732²), `resources/android/**` | Green "K" icon, green box splash (cordova-res layout) | Replace the sources and regenerate |
| `android/app/src/main/res/mipmap-*/ic_launcher*.png`, `mipmap-anydpi-v26/ic_launcher*.xml` | Adaptive icon: green-gradient background with a yellow/orange "K" | Regenerate |
| `android/app/src/main/res/values/ic_launcher_background.xml:3` | `#FFFFFF` | Set to navy |
| `android/app/src/main/res/drawable*/splash.png` (11) | Green box on white | Regenerate |
| `android/app/src/main/res/values/styles.xml:7-9` | `@color/colorPrimary/Dark/Accent` | Not defined in the app. They come from the Capacitor library defaults (`#3F51B5`, `#303F9F`, `#FF4081`, indigo/pink). Define brand values. |
| `capacitor.config.ts` | No SplashScreen/StatusBar config. `appId: io.ionic.starter` differs from Gradle `es.elpokino.app`. | See §3.6 |
| `@capacitor/status-bar` 5.0.6 | Installed but **never called**, and v5 has no config-file options | Add a runtime call |

---

## 3. Plan

### 3.1 Design tokens

Put the tokens in a new `src/theme/brand.scss`, imported first by `variables.scss`. Use raw CSS custom properties (`--pk-*`) that no Ionic version owns. `variables.scss` then maps them onto Ionic variables. Whatever Ionic renames later, only that mapping file has to change.

**Brand primitives** (provisional, to be replaced with the owner's official hex codes):

| Token | Value | Use |
|---|---|---|
| `--pk-navy-900` | `#0A1A3A` | Dark-mode background, deck table |
| `--pk-navy-800` | `#13264D` | Dark-mode raised surface |
| `--pk-navy-700` | `#102B5F` | **Brand navy** (toolbars, primary) |
| `--pk-navy-300` | `#8FA9E0` | Primary on dark backgrounds |
| `--pk-orange-500` | `#D68618` | **Brand orange** (accents, CTA fill) |
| `--pk-orange-300` | `#F0A040` | Orange on dark backgrounds |
| `--pk-orange-700` | `#A35F0A` | Orange **text** on light backgrounds |
| `--pk-cream-100` | `#FAF7EE` | Light background |
| `--pk-cream-200` | `#EDE8D0` | **Brand cream** (wordmark, light surfaces, text on navy) |
| `--pk-ink` | `#0B1D40` | Body text on light |
| `--pk-ink-muted` | `#5C6378` | Secondary text on light |
| `--pk-green-700` | `#1A7F0A` | Success (heritage green, darkened for AA) |
| `--pk-radius-card` | `3vw` → keep | Card corners |
| `--pk-radius-pill` | `100px` | CTA buttons (site style) |
| `--pk-shadow-cta` | `0 10px 40px 0 rgba(0,0,0,.2)` | From the site |
| `--pk-font-body` | `'Rubik', system-ui, sans-serif` | |
| `--pk-font-label` | `'Montserrat', 'Rubik', sans-serif` | Buttons, toolbar titles, uppercase labels |

**Ionic mapping, light** (shade = 12 % black and tint = 10 % white, as in Ionic's colour generator):

| Ionic colour | base | -rgb | -contrast (-rgb) | -shade | -tint |
|---|---|---|---|---|---|
| primary | `#102B5F` | `16, 43, 95` | `#FFFFFF` (`255,255,255`) | `#0E2654` | `#28406F` |
| secondary | `#D68618` | `214, 134, 24` | `#102B5F` (`16,43,95`) | `#BC7615` | `#DA922F` |
| tertiary | `#EDE8D0` | `237, 232, 208` | `#102B5F` (`16,43,95`) | `#D1CCB7` | `#EFEAD5` |
| success | `#1A7F0A` | `26, 127, 10` | `#FFFFFF` | `#177009` | `#318C22` |
| warning | `#EFB300` | `239, 179, 0` | `#000000` (`0,0,0`) | `#D29E00` | `#F1BB1A` |
| danger | `#C0392B` | `192, 57, 43` | `#FFFFFF` | `#A93226` | `#C64D40` |
| dark | `#0A1A3A` | `10, 26, 58` | `#FFFFFF` | `#091733` | `#22314E` |
| medium | `#5C6378` | `92, 99, 120` | `#FFFFFF` | `#51576A` | `#6C7386` |
| light | `#FAF7EE` | `250, 247, 238` | `#102B5F` | `#DCD9D1` | `#FBF8F0` |
| `--ion-background-color` / `-rgb` | `#FAF7EE` / `250,247,238` | | | | |
| `--ion-text-color` / `-rgb` | `#0B1D40` / `11,29,64` | | | | |
| `--ion-toolbar-background` / `--ion-toolbar-color` | `#102B5F` / `#EDE8D0` | | | | |
| `--ion-font-family` | `var(--pk-font-body)` | | | | |

**Dark variant.** Apply it to *both* `@media (prefers-color-scheme: dark) { :root { … } }` (works on Ionic 6) and `:root.ion-palette-dark { … }` (the Ionic 8 class palette), so the tokens survive the upgrade:

| Ionic colour | base | contrast | notes |
|---|---|---|---|
| primary | `#8FA9E0` | `#0A1A3A` | Light navy keeps contrast on a dark background |
| secondary | `#F0A040` | `#0A1A3A` | |
| tertiary | `#EDE8D0` | `#0A1A3A` | |
| `--ion-background-color` | `#0A1A3A` | | |
| `--ion-text-color` | `#F2EEDC` | | |
| `--ion-toolbar-background` | `#13264D` | | |
| `--ion-item-background` / card | `#13264D` | | |
| step colours | Generate from `#0A1A3A`→`#F2EEDC`, written as `--ion-color-step-*` (Ionic 6/7) **and** `--ion-background-color-step-*` / `--ion-text-color-step-*` (Ionic 8) | | |

Fix the existing `-rgb` bugs (§2.1) as part of this work. Every `-rgb` value must match its hex. Add a unit test or lint script that parses `variables.scss` and checks this.

### 3.2 Typography

| Change | Detail |
|---|---|
| Keep **Rubik** for body text | It matches the site. Fix `@font-face`: `font-weight: 300 900; font-display: swap;` and add the italic file. |
| Add **Montserrat** (OFL, bundled locally, no CDN) for toolbar titles, buttons and uppercase labels | Matches the site's `.display-4`. Variable TTF/WOFF2 in `src/assets/fonts/Montserrat/` with `OFL.txt`. |
| Wordmark | Do not try to imitate it with a font. Use the owner's vector logo (SVG) on Home, About and the splash. |
| Move the `ion-button` and `ion-title` rules out of `:root` | Put them in `global.scss` and add `font-family: var(--pk-font-label)`. |

### 3.3 Per-screen changes

| Screen | Changes |
|---|---|
| **Global chrome** | Replace `color="dark"` on every toolbar (9 places) with `color="primary"`, or rely on `--ion-toolbar-*`. Side menu: navy background with cream text, and the logo at the top. |
| **Home** | New navy box cut-out (or SVG logo) instead of `game_box_transparent.png`. Background: radial navy gradient `#13264D→#0A1A3A` (no JPEG), optionally with a faint card pattern. "Start" CTA: orange pill (`secondary`, radius 100px, Montserrat uppercase, site shadow). Copyright: cream, and use a dynamic year or a translation key. |
| **Deck** | Table background: navy felt (a new texture, or a CSS gradient with noise) instead of the green felt. Card shadow: `0 4px 12px rgba(0,0,0,.45)` instead of the white glow. Progress and autoflip footers: navy-800 with an orange progress bar (`color="secondary"`). Pause/play button: secondary/tertiary instead of primary/warning. |
| **Played-cards strip** | Background `rgba(var(--pk-navy-900-rgb), .85)` instead of `#000`, with a thin orange top border. |
| **Check-card modal / component** | Same navy table background. Check mark: `--ion-color-secondary` fill, `--ion-color-secondary-shade` border, `rgba(0,0,0,.3)` shadow (instead of `#dd8f08`/`#5e3d03`/`gray`). |
| **Settings / auto-flip / languages modals** | Navy toolbar. Ranges and chips in `primary`/`secondary`. Save button: full-width orange. Replace inline styles with classes. |
| **Instructions** | Remove `ion-text color="dark"` so text inherits `--ion-text-color` and stays readable in dark mode. Accordion headers: Montserrat uppercase navy with an orange chevron. Prize cards: cream surface. |
| **About** | Logo at the top. Cream background in light mode. Developer icon in orange. |
| **Sandbox** | Dev only. Use `var(--pk-navy-900)` instead of `green`, or leave it. |
| **index.html** | `<title>El Pokino</title>`, `<meta name="theme-color" content="#102B5F">` plus a dark media variant `#0A1A3A`, regenerated favicon (PNG + SVG). |

### 3.4 Imagery & cards

| Item | Plan |
|---|---|
| Game box | Use `raw_assets/brand-2026/new-box-front-2000x1204.png` as a placeholder, resized to about 800 px wide and exported as WebP or PNG. Ask the owner for a clean high-res render. |
| Home/deck backgrounds | Prefer CSS gradients (no bitmap, theme-aware). If photos are wanted, they must show the new edition. |
| Prize images (`prizes/*.jpg`) | Need new-edition photos, or redraw them as diagrams. Open question. |
| Card faces / `reverso.png` | **Open question for the owner:** did the new edition change the card faces, the back, or the cartones (the box shows cartones with red/orange borders)? Until confirmed, keep `src/assets/img/cards`. |
| Unused legacy photos (`img-2017*`, `foto-pokino-sin-reflejo`) | Check usage with grep and delete them to shrink the APK. |

### 3.5 App icon, splash, favicon

- New sources go in `assets/` (the `@capacitor/assets` default location) and replace `resources/`:
  - `icon-only.png` 1024²
  - `icon-foreground.png` 1024²: orange "K" with its swash, or "PK", inside the 66 % safe zone
  - `icon-background.png` 1024²: flat navy `#102B5F`, optionally with a subtle gradient
  - `splash.png` and `splash-dark.png` 2732²: centred logo on navy
- Run `npx @capacitor/assets generate --android --iconBackgroundColor '#102B5F' --splashBackgroundColor '#102B5F' --splashBackgroundColorDark '#0A1A3A'`. This rewrites `mipmap-*`, `drawable*/splash.png` and the adaptive icon XML.
- Set `values/ic_launcher_background.xml` to `#102B5F`.
- Android 12+ system splash: add `windowSplashScreenBackground` `#102B5F` (with `androidx.core:core-splashscreen` if adopted during the dependency upgrade).
- Favicon: generate `src/assets/icon/favicon.png` (64², plus 192² for PWA) from `icon-only.png`.
- Delete the legacy `resources/android/**` cordova-res outputs once the new sources are in place.

### 3.6 Android status bar & theme

- Add `android/app/src/main/res/values/colors.xml` with `colorPrimary #102B5F`, `colorPrimaryDark #0A1A3A`, `colorAccent #D68618`. These override the Capacitor library defaults (indigo/pink).
- In `AppComponent` init (native only): `StatusBar.setBackgroundColor({color:'#102B5F'})` and `StatusBar.setStyle({style: Style.Dark})`. Use `#0A1A3A` in dark mode. `@capacitor/status-bar` 5 has no `capacitor.config` options, so this has to be a runtime call.
- Navigation bar colour: same navy, via `styles.xml` `android:navigationBarColor`.

### 3.7 Play Store listing

Regenerate these: hi-res icon 512² (from `icon-only.png`), feature graphic 1024×500 (navy background, logo, orange tagline "El gran juego de mesa"), and phone/tablet screenshots after the rebrand. Spanish and English captions.

---

## 4. Accessibility (WCAG 2.1 AA)

Ratios computed with the WCAG relative-luminance formula. Normal text needs ≥ 4.5:1. Large text (≥ 18.66 px bold / 24 px) and UI parts need ≥ 3:1.

| Foreground | Background | Ratio | Result / use |
|---|---|---|---|
| `#FFFFFF` | `#102B5F` navy | 13.70 | AA/AAA (toolbar text, primary button) |
| `#EDE8D0` cream | `#102B5F` navy | 11.77 (`#F2EEDC`) / ≈11.1 | AAA (toolbar title) |
| `#102B5F` navy | `#FAF7EE` cream-100 | 12.79 | AAA (links, headings) |
| `#0B1D40` ink | `#FAF7EE` | 15.51 | AAA (body) |
| `#5C6378` muted | `#FAF7EE` | 5.58 | AA (secondary text) |
| `#102B5F` navy | `#D68618` orange | 4.75 | AA (text on the orange CTA) |
| `#FFFFFF` | `#D68618` orange | 2.88 | **Fail.** Never put white text on orange. |
| `#A35F0A` orange-700 | `#FAF7EE` | 4.67 | AA (orange text on light) |
| `#000000` | `#EFB300` warning | 11.12 | AAA |
| `#FFFFFF` | `#1A7F0A` success | 5.14 | AA |
| `#FFFFFF` | `#C0392B` danger | 5.44 | AA |
| `#F2EEDC` | `#0A1A3A` dark bg | 14.76 | AAA (dark body) |
| `#F2EEDC` | `#13264D` dark surface | 12.77 | AAA |
| `#9AA3B8` | `#0A1A3A` | 6.80 | AA (dark muted text) |
| `#8FA9E0` | `#0A1A3A` | 7.30 | AAA (dark primary) |
| `#F0A040` | `#0A1A3A` | 8.03 | AAA (dark secondary) |
| *Current* `#FFFFFF` | `#21B40C` | 2.76 | **Fails today** (current primary buttons) |
| *Site* `#FFFFFF` | `#149DCC` | 3.12 | Large text only |

Also: keep tap targets ≥ 48 dp, keep the TTS behaviour, and make sure the check mark is not only shown by colour. It already uses opacity; add an icon (`checkmark`) inside the orange dot.

---

## 5. Acceptance criteria

1. No hex, rgb or named colour literals in `src/app/**` (`.scss`/`.html`). Everything goes through `--pk-*` or `--ion-*` variables. Check with `grep -rnE '#[0-9a-f]{3,6}\b|rgba?\(' src/app` → 0 hits, except `rgba(var(--…-rgb), …)`.
2. Every `--ion-color-*-rgb` matches its hex value (automated check).
3. Every text/background pair in §4 meets AA. Lighthouse/axe on the web build reports no contrast errors in light or dark mode.
4. Light and dark mode both render correctly on Home, Deck, Check-card, Settings (plus both modals), Instructions and About. Attach screenshots to the PR.
5. Only Rubik and Montserrat are loaded, both bundled locally, with OFL texts included and no network font requests.
6. App icon (legacy and adaptive, including round), splash (light/dark, Android 12+), favicon, status bar and navigation bar all use the new palette. No green "K" left in `android/app/src/main/res` or `src/assets/icon`.
7. Legacy green imagery has been removed or replaced: `game_box_transparent.png`, `homepage-background-*`, `deck-background.jpg`.
8. `ng build --configuration production` and `npx cap sync android` succeed. APK size does not grow by more than 10 % (the new font may add some; deleting unused JPEGs should offset it).

---

## 6. Sequencing

1. **First** run the framework upgrade (`docs/plans/dependency-upgrade.md`: Angular / Ionic 8 / Capacitor). Ionic 7–8 changes affect this plan:
   - The dark palette moves to `@ionic/angular/css/palettes/dark.{system,class,always}.css` and the `.ion-palette-dark` class.
   - `--ion-color-step-*` is split into `--ion-background-color-step-*` and `--ion-text-color-step-*`.
   - The modern `ion-item`/`ion-select`/`ion-range` label syntax changes the markup in the settings modals.
   - New default toolbar and item styles.
2. Then do the rebrand. Because the tokens live in `--pk-*` and are mapped in one file, the work can start early as a token-only PR, and the Ionic mapping can then be re-checked after the upgrade.
3. Asset tasks (T5, T6) do not depend on the upgrade and can run as soon as the owner delivers the assets.

## 7. Task breakdown (PR-sized)

| # | PR | Contents | Depends on |
|---|---|---|---|
| T1 | Brand tokens + Ionic mapping | `brand.scss`, rewrite `variables.scss` (light + dark, with rgb fixes), rgb-consistency check | Upgrade (or provisional) |
| T2 | Typography | Montserrat bundle, `@font-face` fixes, label font rules out of `:root` | T1 |
| T3 | Chrome + remove literals | Toolbars/menus on the theme, remove all hard-coded colours (§2.2), inline styles to classes | T1 |
| T4 | Screen polish | Home (logo, CTA pill, gradient), Deck/strip/check-card restyle, Instructions/About dark-safe text | T3, logo asset |
| T5 | Icon + splash + favicon | New `assets/` sources, `@capacitor/assets generate`, `ic_launcher_background`, Android 12 splash, delete `resources/` legacy | Owner assets |
| T6 | Android system colours | `colors.xml`, StatusBar runtime call, nav bar colour, `theme-color` meta, `<title>` | T1 |
| T7 | Imagery cleanup | New box image, remove unused JPEGs, prize images (if delivered), card faces (if changed) | Owner answers |
| T8 | Store listing | Feature graphic, 512 icon, screenshots | T4–T6 |

## 8. Open questions for the owner

1. **Official brand colours:** the exact hex/Pantone for the box navy, the "Kino" orange and the "el Po" cream. Mine are sampled from photos (`#102B5F`, `#D68618`, `#EDE8D0`).
2. **Vector logo:** SVG/AI/PDF of the "el PoKino" wordmark (horizontal plus a square/icon version, e.g. the "K" with swash or the round "1 Pokino" badge), and the name and licence of the wordmark typeface.
3. **Fonts:** is Rubik + Montserrat (OFL, as on the website) the intended UI pairing, or is there a brand font with an app-embedding licence?
4. **Card artwork:** did the new edition change the card faces, the back (`reverso.png`) or the cartones? If so, please send the files. What is `raw_assets/cards-new*` for?
5. **Photos:** high-res cut-out of the new box, plus new-edition photos for the prizes (centro, esquina, estampa, full, poker, pokino) and backgrounds.
6. **Green heritage:** should the legacy green (cups and chips are still green) stay as an accent (`success`), or be dropped completely?
7. **Dark mode:** follow the system setting (proposed), or always use the dark navy look?
8. **Website:** is a site re-theme planned? If so, share its final palette so that the app and the site match.

## Reference files

- `raw_assets/brand-2026/new-box-front-2000x1204.png`, `raw_assets/brand-2026/new-box-angle-1198x781.png`, `raw_assets/brand-2026/site-logo-box-143x86.png`: downloaded from elpokino.es (served with a `.webp` name but they are PNG files).
- `raw_assets/brand-2026/elpokino.es-mbr-additional.css.txt`: the site's theme CSS (source of the §1.2 (B) values).
