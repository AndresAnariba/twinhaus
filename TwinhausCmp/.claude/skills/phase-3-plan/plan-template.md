# Plan: <feature>
Spec: delivery/Phase_1_Spec/openspec/specs/<feature>/spec.md
Design: delivery/Phase_2_Design/<feature>_Approved.md
Depends on: _foundation, <other features that must be built first>
Module: `feature/<feature>/` = `:feature:<feature>` (applies the feature convention plugin)   Screens: <n>
Core modules used: <core:domain, core:network, core:database, ...>   Reload: WhileSubscribed(5_000) | Lazily (<screen>: why)

## Files
Feature module `feature/<feature>/src/commonMain/kotlin/<ns>/feature/<feature>/`:
- domain/model/<Y>.kt, domain/repository/<Y>Repository.kt, domain/usecase/<Verb><Y>UseCase.kt
- data/remote/<Y>RemoteDataSource.kt, data/remote/dto/<Y>Dto.kt, data/local/<Y>LocalDataSource.kt (optional),
  data/mapper/<Y>Mapper.kt, data/repository/<Y>RepositoryImpl.kt
- presentation/model/<Y>Ui.kt, <Y>UiMapper.kt
- presentation/<screen>/<X>Screen.kt, <X>Content.kt, <X>ViewModel.kt, <X>UiState.kt, <X>Action.kt, <X>Event.kt, components/
- navigation/<Feature>Navigation.kt (routes + <feature>Graph), di/<Feature>Module.kt, composeResources/ (strings)
Tests `feature/<feature>/src/`:
- commonTest: <Verb><Y>UseCaseTest, <Y>RepositoryTest, <X>ViewModelTest, <X>Fixtures
- androidHostTest: <X>ContentTest (UI), <X>ScreenshotTest (screenshots)
Core modules (only what this feature adds):
- core:database: <Y>Entity, <Y>Dao (+ migration), <Y>DaoTest
Changes outside the feature module:
- settings.gradle.kts (include ":feature:<feature>"), shared/build.gradle.kts,
  shared/.../navigation/AppNavHost.kt (<feature>Graph call), shared/.../di/KoinInit.kt,
  <anything in a core module, with the rule-of-two reason or an ADR>
  Navigation test: shared/src/androidHostTest/.../<Feature>NavigationTest.kt

## Contracts (signatures only; this section is the source of truth)
DTO: <Y>Dto(fields as the backend sends them)          Entity: <Y>Entity(columns) | none
Domain: <Y>(fields)   Errors: <Feature>Error cases | none
Repository: interface <Y>Repository { suspend fun ...(): AppResult<...>; fun observe...(): Flow<...> }
Use cases: <Verb><Y>UseCase(deps) { suspend operator fun invoke(...): AppResult<...> }
UI model: <Y>Ui(display-ready fields)
UiState: <X>UiState(fields) | sealed interface <X>UiState { Loading, Content(...), Error(...) } (name the shape)
Action: <X>Action cases (named after what the user did; payloads are UI models or ids)
Event: <X>Event cases
ViewModel: <X>ViewModel(<use cases>, SavedStateHandle?)
Routes: @Serializable <X>Route(primitives, String or enums only)
Graph: fun NavGraphBuilder.<feature>Graph(on...: (...) -> Unit, ...) and what `shared` does for each lambda
Test tags: <x>_<element> for every element a test or the smoke check selects
Koin: singleOf data sources and <Y>RepositoryImpl bind <Y>Repository, factoryOf use cases, viewModelOf per ViewModel

## Class diagram (drawn from the contracts above)

```mermaid
classDiagram
  direction LR
  class <X>Screen
  class <X>ViewModel {
    +StateFlow~<X>UiState~ state
    +Flow~<X>Event~ events
    +onAction(action)
  }
  class <X>UiState { <<data class>> }
  class <X>Action { <<sealed interface>> }
  class <X>Event { <<sealed interface>> }
  class <Y>Ui { <<data class>> }
  class <Verb><Y>UseCase {
    +invoke() AppResult~<Y>~
  }
  class <Y> { <<data class>> }
  class <Y>Repository {
    <<interface>>
    +get() AppResult~<Y>~
  }
  class <Y>RepositoryImpl { <<internal>> }
  class <Y>RemoteDataSource { <<internal>> }
  class <Y>Dto { <<internal>> }
  <X>Screen --> <X>ViewModel : onAction
  <X>ViewModel --> <X>UiState : state
  <X>ViewModel --> <X>Event : events
  <X>ViewModel --> <Verb><Y>UseCase
  <X>ViewModel ..> <Y>Ui : toUi()
  <Verb><Y>UseCase --> <Y>Repository
  <Y>RepositoryImpl ..|> <Y>Repository
  <Y>RepositoryImpl --> <Y>RemoteDataSource
  <Y>RemoteDataSource ..> <Y>Dto
  <Y>RepositoryImpl ..> <Y> : toDomain()
```

## New-screen checklist (per screen, architecture section 07)
| Screen | 1 route | 2 composable<Route> in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|

## Tasks
T0 Module and wiring (blocking, run first)
   Create the module, run scripts/new-screen.sh per screen, routes, <feature>Graph with its
   lambdas, the AppNavHost call, di/<Feature>Module.kt and its initKoin entry, all
   contract types as empty shells.
   Done when: scripts/verify.sh quick passes and the app starts with empty screens.
T1 Domain           depends: T0   parallel: T2
   Files: ...   Covers: R-1.2   Tests (tier 1): every rule and failure path of each use case
T2 Data             depends: T0   parallel: T1
   Files: ...   Covers: R-1.1   Tests (tier 2): DTO mapping, error wrapping; (tier 3) DAO tests
T3 ViewModel        depends: T1
   Files: ...   Covers: R-2.1..R-2.4   Tests (tier 4): one per Action branch
T4 Screen and Content   depends: T3
   Files: ...   Covers: R-3.1   Design: <screen sections of the design file>
   Tests (tier 5): <X>ContentTest per screen with actions besides OnRefresh.
   Tests (tier 6): one <X>ScreenshotTest per entry in <feature>.visual.json, plus font scale 1.5
T5 Integration      depends: T2, T4
   Lambdas implemented in AppNavHost, strings, final check of the checklist
   Tests (tier 7): <Feature>NavigationTest, each lambda reaches its route

## End-to-end check (run on a device in build step B2, mock variant)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1 | 3 orders | launch; tap id=orders_item_0 --wait=2000 | text=/Order 1/ |

## Coverage matrix
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
(every scenario id of the spec appears here)

## Architecture questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- AQ-1 [blocking | non-blocking]: ...

## Review checklist (for the human)
- Do the contracts express the spec? Does the diagram match the contracts?
- Every layer present, a mapper for every model pair, use cases between ViewModel and repository?
- Routing only through lambdas? Does anything move into a core module, and why?
