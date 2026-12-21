# ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.
# Agents: run only make targets listed here. No direct shell commands.
# Wraps npm / Angular CLI / Ionic CLI / Capacitor CLI / Gradle for this repo.

.DEFAULT_GOAL := help

NPX      := npx --no-install
GRADLEW  := cd android && ./gradlew

# ─── Help ────────────────────────────────────────────────────────────────────

.PHONY: help
help: ## Show available commands
	@echo "Usage: make <target>"
	@echo "Agents: run only make targets listed here. No direct shell commands."
	@echo ""
	@awk 'BEGIN {FS=":.*## "}; /^[a-zA-Z0-9_-]+:.*## / { printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

.PHONY: doctor
doctor: ## Print toolchain versions (expected: Node 16, JDK 17)
	@echo "node:  $$(node -v 2>/dev/null || echo missing)   (Angular 13 supports ^12.20 || ^14.15 || ^16.10)"
	@echo "npm:   $$(npm -v 2>/dev/null || echo missing)"
	@echo "java:  $$(java -version 2>&1 | head -n1)   (AGP 8.1 / Gradle 8.0 need JDK 17)"
	@echo "JAVA_HOME: $${JAVA_HOME:-unset}"

# ─── Development ─────────────────────────────────────────────────────────────

.PHONY: install
install: ## Install npm dependencies from package-lock.json (npm ci)
	npm ci

.PHONY: build
build: ## Development web build into www/
	$(NPX) ng build

.PHONY: build-prod
build-prod: ## Production web build into www/ (enforces bundle budget)
	$(NPX) ng build --configuration production

.PHONY: run
run: ## Serve the app in the browser with live reload (ionic serve)
	$(NPX) ng serve

.PHONY: dev
dev: run ## Alias for run

# ─── Validation (agents run these) ───────────────────────────────────────────

.PHONY: test
test: ## Run unit tests once (Vitest + jsdom)
	$(NPX) ng test --watch=false

.PHONY: test-watch
test-watch: ## Run unit tests in watch mode
	$(NPX) ng test

.PHONY: lint
lint: ## Lint TS and HTML (angular-eslint)
	$(NPX) ng lint

.PHONY: lint-fix
lint-fix: ## Lint and apply auto-fixes
	$(NPX) ng lint --fix

.PHONY: theme-check
theme-check: ## Check theme rgb values and that src/app has no colour literals
	python3 scripts/check-theme.py

.PHONY: typecheck
typecheck: ## Type-check app and spec sources (templates are checked by build)
	$(NPX) tsc -p tsconfig.app.json --noEmit
	$(NPX) tsc -p tsconfig.spec.json --noEmit

.PHONY: check
check: ## Run all validation (lint + typecheck + test); runs every step, fails if any failed
	@rc=0; \
	$(MAKE) --no-print-directory lint || rc=1; \
	$(MAKE) --no-print-directory typecheck || rc=1; \
	$(MAKE) --no-print-directory test || rc=1; \
	exit $$rc

# ─── Capacitor / Android ─────────────────────────────────────────────────────

.PHONY: sync
sync: ## Copy www/ and plugin config into android/ (cap sync android)
	$(NPX) cap sync android

.PHONY: copy
copy: ## Copy www/ only, no plugin update (cap copy android)
	$(NPX) cap copy android

.PHONY: android
android: build sync ## Web build + sync into the Android project

.PHONY: android-open
android-open: ## Open android/ in Android Studio
	$(NPX) cap open android

.PHONY: android-run
android-run: ## Build, sync and run on a device/emulator
	$(NPX) cap run android

.PHONY: android-livereload
android-livereload: ## Run on device with live reload from the dev server
	$(NPX) cap run android -l --host=0.0.0.0

.PHONY: android-apk
android-apk: ## Gradle debug APK (needs JDK 17; run `make android` first)
	$(GRADLEW) assembleDebug

.PHONY: android-bundle
android-bundle: ## Gradle unsigned release AAB (needs JDK 17; run build-prod + sync first)
	$(GRADLEW) bundleRelease

# ─── Maintenance ──────────────────────────────────────────────────────────────

.PHONY: clean
clean: ## Remove web build output, Angular cache and coverage
	rm -rf www/ .angular/cache/ coverage/

.PHONY: clean-android
clean-android: ## Gradle clean (needs JDK 17)
	$(GRADLEW) clean
