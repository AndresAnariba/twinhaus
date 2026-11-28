---
name: project-setup
description: Turn a fresh JetBrains KMP wizard project into the Clean Architecture module layout (build-logic, `shared`, thin androidApp and iosApp hosts, core modules, feature/<name> modules) with test infrastructure, Konsist and harness config. Use once, when the first foundation task (F0) is built, and when a feature module is added.
---

# Project setup: wizard project to Clean Architecture layout

The JetBrains wizard creates a `shared` module (and, with newer templates, an
`androidApp` host) plus `iosApp`. The target is the layout of `docs/architecture.md`,
sections 01, 03, 09 and 10. This is task F0 of the foundation plan, done by one `implementer`.

## Target layout

```
build-logic/        included build: AppConfig, kmp.library, kmp.compose, kmp.feature
shared/         App(), AppNavHost, initKoin(), platform glue, iOS framework export
androidApp/         Application, MainActivity, manifest, flavors  (depends on :shared only)
iosApp/             Xcode project, SwiftUI wrapper around MainViewController()
core/common/        AppResult, AppError, DispatcherProvider        pure Kotlin
core/<name>/        the other core modules the foundation plan lists
feature/<name>/     :feature:<name>, added per feature, applies kmp.feature
konsist/            architecture tests (already in the repo)
```

## Steps

1. **Record the namespace and the database.** Read the namespace and SDK levels the
   wizard chose. The database (Room, SQLDelight or none) and the core modules come from
   the foundation plan. Put them in your report: a human writes them into `PROJECT.md`
   and sets `appNamespace` / `featurePluginId` in `konsist/build.gradle.kts`.
2. **Create build-logic** as an included build (`pluginManagement {
   includeBuild("build-logic") }` in `settings.gradle.kts`) with:
   - `AppConfig`: namespace root, compile, min and target SDK, JVM target.
   - `kmp.library`: Kotlin Multiplatform and the Android KMP library plugin; targets
     `android`, `iosArm64`, `iosSimulatorArm64`; namespace
     `${AppConfig.namespace}.<module path with dots>`; ktlint and detekt
     (`config/detekt/detekt.yml`, no baseline); Kover.
   - `kmp.compose`: `kmp.library` plus Compose Multiplatform and the Compose compiler.
   - `kmp.feature`: `kmp.compose` plus, in `commonMain`, the core modules a feature may use
     (architecture section 03; never `:core:data`), Koin (core, compose, viewmodel),
     lifecycle-viewmodel-compose, navigation-compose, kotlinx-serialization; in
     `commonTest` kotlin-test, coroutines-test, Turbine, Mokkery, Ktor MockEngine; in
     `androidHostTest` Robolectric, Roborazzi, Compose UI test (`ui-test-junit4`).
     Mokkery is a compiler plugin: apply `dev.mokkery` here.
   Versions stay in `gradle/libs.versions.toml`; build-logic holds logic only. Check
   plugin and library APIs you are unsure of in their documentation before writing them.
3. **Create the core modules** the plan lists, each under `core/<name>/` with
   `include(":core:<name>")`, applying `kmp.library` (`kmp.compose` for designsystem and
   ui), with exactly the dependencies architecture section 03 allows. Set up the chosen
   database in `core:database` (Room with KSP and the bundled SQLite driver, or
   SQLDelight) with an in-memory builder or driver for tests.
4. **Shape `shared`**: keep its source sets and the iOS framework export; make it the
   app library module that depends on every feature and core module. `App()` sets
   `Modifier.semantics { testTagsAsResourceId = true }` on its root (Android), so test
   tags are visible to device tests. Add `AppNavHost` and `initKoin()`.
5. **androidApp** is a plain Android application module: `Application` (calls
   `initKoin { androidContext(this@App) }`), `MainActivity` (calls `App()`), manifest,
   signing, and the product flavors the plan names (for example `mock` with fake data for
   the smoke check). It depends on `:shared` only (MOD-02). If the wizard put the
   Android application into `shared`, move it out.
6. **Point iosApp** at the `shared` framework (framework name and the Gradle task in the
   Xcode build phase). `MainViewController()` calls `initKoin()`.
7. **settings.gradle.kts**: include `:shared`, `:androidApp`, the core modules and
   `:konsist`. Features are added as `include(":feature:<name>")`. Enable
   `enableFeaturePreview("TYPESAFE_PROJECT_ACCESSORS")` if the project uses
   `projects.core.common`-style dependencies (the Konsist build-file rules read both styles).
8. **Write `harness/verify.conf`** (only if it does not exist): copy
   `harness/verify.conf.example` and set the Gradle task names that differ (host test
   tasks, compile tasks), `SMOKE_APK_TASK` / `SMOKE_APK_PATH` for the debug variant with
   fake data, and `SMOKE_AVD`. After that the file belongs to the human.
9. **Verify.** `scripts/verify.sh quick` must pass (compile + Konsist), `scripts/doctor.sh`
   must show no FAIL, and `scripts/smoke.sh start` must launch the app. Report anything
   that needed a different value than the example config.

## Adding a feature module later (first task of every feature, T0)

1. Create `feature/<name>/build.gradle.kts`: the feature plugin id, the resources package
   `<ns>.feature.<name>.resources`, and only the feature's own extra libraries.
2. Add `include(":feature:<name>")` to `settings.gradle.kts` and
   `implementation(projects.feature.<name>)` to `shared`.
3. Create the packages `domain/`, `data/`, `presentation/`, `navigation/`, `di/` under
   `<ns>.feature.<name>`, then run `scripts/new-screen.sh <name> <Screen> <ns>` per screen.
4. Add `di/<Feature>Module.kt` and list it in `initKoin()`, add the routes and the
   `<feature>Graph(...)` function, and call it in `AppNavHost`.
5. `scripts/verify.sh task <name>` must pass with the empty screens.

## Limits

Gradle convention code depends on the plugin versions of the project, so this skill
describes the result, not copy-paste code. If a step cannot be done as described, stop
and report it as "blocked" with the Gradle error; do not restructure differently.
