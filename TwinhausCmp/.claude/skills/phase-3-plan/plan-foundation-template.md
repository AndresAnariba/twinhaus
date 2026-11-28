# Plan: _foundation
Spec: delivery/Phase_1_Spec/_app_Approved.md   Design: delivery/Phase_2_Design/_system_Approved.md
Maximum 200 lines. Signatures only.

## Build order
_foundation, then: <slug 1>, <slug 2>, ... (from the feature map)

## Project
Namespace root: <from the wizard project>   Min SDK: <n>   iOS targets: iosArm64, iosSimulatorArm64
Modules created here: build-logic (included build: AppConfig, kmp.library, kmp.compose,
  kmp.feature), `shared`, androidApp (iosApp adapted), core: <the ones this app needs>
Features: feature/<name>/ = :feature:<name>, each applying the feature convention plugin
Database: Room | SQLDelight | none (<why>; recorded in PROJECT.md)   Variants: <e.g. mock, real>
Smoke: SMOKE_APK_TASK and SMOKE_APK_PATH recorded in harness/verify.conf

## Contracts (shared; features reference these by name, never redefine them)
core:common: AppResult<T> (Success, Failure), AppError (Network, Local), map/onSuccess/onFailure,
  DispatcherProvider
core:network: HttpClientFactory.create(engine), safeCall, base URL and auth setup
core:database: AppDatabase, <shared entities and DAOs>, safeDbCall | none
core:datastore: <Name>Preferences interface + DataStore implementation | none
core:designsystem: AppTheme, tokens, App* components and skeletons (from the design system mapping)
core:ui: UiText, AppError.toUiText(), ObserveAsEvents, <shared UI models with the features that use them>
core:domain / core:data: <shared models, repositories, use cases, with the features that use them> | none
`shared`: App(), AppNavHost (start destination, bottom bar, login gate), initKoin(), MainViewController()

## Class diagram (drawn from the contracts above)

```mermaid
classDiagram
  direction LR
  class AppResult~T~ { <<sealed interface>> }
  class AppError { <<sealed interface>> }
  class UiText { <<sealed interface>> }
  class AppNavHost
  class <Shared>Repository {
    <<interface>>
  }
  class <Shared>RepositoryImpl { <<internal>> }
  <Shared>RepositoryImpl ..|> <Shared>Repository
  <Shared>Repository ..> AppResult~T~
  AppResult~T~ ..> AppError
```

## Tasks
F0 Module layout (blocking): follow .claude/skills/project-setup/SKILL.md
   build-logic, `shared`, androidApp, the core modules above, konsist, test
   infrastructure, harness/verify.conf, testTagsAsResourceId on the App root
   Done when: scripts/verify.sh quick passes, scripts/doctor.sh has no FAIL, and
   scripts/smoke.sh start launches the app.
F1 core:common                  depends: F0
   AppResult, AppError, helpers, DispatcherProvider   Tests: helper behaviour
F2 core:network, core:database, core:datastore   depends: F1   parallel: F3
   HttpClient, safeCall, database and DataStore setup, di
   Tests: safeCall error mapping (MockEngine); a DAO test for every DAO
F3 core:designsystem            depends: F0   parallel: F2
   theme and tokens from the design system mapping; fonts bundled
F4 App* components and skeletons   depends: F3
   Tests: one ScreenshotTest per component
F5 core:ui                      depends: F1, F3
   UiText, toUiText, ObserveAsEvents
F6 `shared`                   depends: F2, F5
   App, AppNavHost, initKoin, platform entry points
   Tests (tier 7): NavigationTest for the start destination and the login gate
F7 Shared domain and data       depends: F2
   <Name>Repository, use cases, models, implementation   Tests (tiers 1 and 2)

## Coverage
| Cross-cutting concern (from the feature map) | Task |
|---|---|

## Architecture questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- AQ-1 [blocking | non-blocking]: ...
