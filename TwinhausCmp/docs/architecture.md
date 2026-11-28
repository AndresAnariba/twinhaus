# Architecture: Clean Architecture for Compose Multiplatform

Module layout, layer rules and state conventions for Kotlin Multiplatform / Compose
Multiplatform apps (Android + iOS). It follows Clean Architecture (domain, data,
presentation; dependencies point inward to the domain) and the standard KMP/CMP and
Android architecture guidance (UDF, `ViewModel` + `StateFlow`, repositories as the
data source of truth, type-safe navigation, Koin for DI).

Stack: Kotlin, Compose Multiplatform, Koin, Ktor, Navigation Compose (type-safe routes),
Room (KMP) or SQLDelight, DataStore, kotlinx.serialization, Mokkery, Turbine.

This document is binding. Agents follow it exactly, read it by section, and never
invent patterns. Section 12 is the contract for the automated checks (Konsist).
Section 13 lists the additions of this harness.

## 01 Module layout

```mermaid
flowchart LR
  androidApp -->|only| shared
  iosApp -->|framework| shared
  shared --> featureA[":feature:a"]
  shared --> featureB[":feature:b"]
  shared --> coreData[":core:data"]
  featureA --> coreDomain[":core:domain"]
  featureA --> coreUi[":core:ui"]
  featureA --> coreNetwork[":core:network"]
  featureA --> coreDatabase[":core:database"]
  coreData --> coreDomain
  coreData --> coreNetwork
  coreData --> coreDatabase
  coreUi --> coreDesign[":core:designsystem"]
  coreDomain --> coreCommon[":core:common"]
```

- **Platform hosts** (`androidApp`, `iosApp`) contain only the entry point. Android:
  `Application.onCreate()` calls `initKoin()`, `MainActivity` shows `App()`. iOS: a
  SwiftUI wrapper around `MainViewController()`, which calls `initKoin()`.
- **`shared`** is the app: `App()` (theme, root `NavHost`), `AppNavHost` (wires the
  feature graphs and decides where each outcome leads), `initKoin()` (lists every Koin
  module) and platform glue (expect/actual, iOS framework export). Package `<ns>.app`.
- **Feature module** (folder `feature/<name>/`, Gradle path `:feature:<name>`, package
  `<ns>.feature.<name>`): one slice of the app with its own three layers as packages:
  `domain/`, `data/`, `presentation/`, plus `navigation/` and `di/`. Features never
  depend on each other.
- **core modules** (folder `core/<name>/`, Gradle path `:core:<name>`, package
  `<ns>.core.<name>`): code that two or more features need.

| Core module | Contains |
|---|---|
| `core:common` | `AppResult`, `AppError`, dispatcher provider, pure utilities. Pure Kotlin. |
| `core:domain` | Domain models, repository interfaces and use cases shared by two or more features. Pure Kotlin. |
| `core:data` | Implementations of the `core:domain` repositories, their DTOs and mappers. |
| `core:network` | The configured Ktor `HttpClient`, `safeCall`, network error mapping. |
| `core:database` | The Room database (or SQLDelight schema), entities, DAOs / queries. |
| `core:datastore` | DataStore preferences behind an interface. |
| `core:designsystem` | Theme, tokens, typography, generic components (`App*` composables). |
| `core:ui` | Shared UI helpers that are not design: `UiText`, `ObserveAsEvents`, shared UI models. |
| `core:houseviewer` | twinhaus only: the 3D house view (a WebView with the three.js viewer) and its typed bridge. See section 14. |

A core module exists only when something needs it; a project without a database has no
`core:database`. **build-logic** is an included build with the Gradle convention
plugins, build time only.

## 02 Principles

1. **Dependencies point inward.** `presentation -> domain <- data`. The domain knows
   nothing about Compose, Ktor, Room, Koin or Android.
2. **Separate modules, each its own Gradle artifact**, so build boundaries enforce the
   module rules. Inside a module, the layers are packages and Konsist enforces them.
3. **Features are independent.** A feature never imports another feature. A type two
   features need moves down to a core module (rule of two).
4. **`shared` is the app.** Root composable, navigation host, DI startup. `androidApp`
   and `iosApp` are thin hosts that depend only on `shared`.
5. **Unidirectional data flow.** The screen sends an `Action` to the ViewModel through
   one `onAction(action)` entry point; the ViewModel publishes a `UiState` through a
   `StateFlow` and one-shot `Event`s through a `Channel`. Only the ViewModel changes state.
6. **Use cases hold the business logic.** One class per use case, one public
   `operator fun invoke`. ViewModels call use cases, never repositories or data sources.
7. **Repositories are the single source of truth** for one data domain. The interface
   lives in `domain/`, the implementation in `data/`.
8. **One model per layer.** DTOs and entities stay in data, domain models in the
   domain, UI models in presentation; explicit mappers convert between them (section 05).
9. **Nothing throws across a layer boundary.** Repositories and use cases return
   `AppResult<T>` (or a `Flow`). The ViewModel turns a failure into visible state.
10. **Routing is centralised in `shared`.** A feature exposes its routes and a graph
    function that takes one lambda per outcome. `shared` decides where each leads.
11. **Build conventions live in build-logic**, so every module configures targets, SDK
    levels and namespaces the same way.
12. **Uniformity over elegance.** Rules apply always, with named exceptions only. A rule
    that can be checked mechanically is checked by Konsist (section 12), not by a reviewer.
13. **One reference feature is the executable version of this document.** It is the
    first approved feature (named in `PROJECT.md`). Until it exists, the skeletons in
    the `clean-patterns` skill play that role.

## 03 Module reference

| Module | May depend on | Must not depend on |
|---|---|---|
| androidApp | `shared` | anything else |
| `shared` | every feature and core module | hosts |
| `:feature:<name>` | core:common, core:domain, core:ui, core:designsystem, core:network, core:database, core:datastore, core:houseviewer | other features, `shared`, core:data |
| core:common | libraries only | every app module |
| core:domain | core:common | everything else |
| core:data | core:common, core:domain, core:network, core:database, core:datastore | features, `shared`, UI modules |
| core:network, core:database, core:datastore | core:common | everything else |
| core:designsystem | libraries only | every app module |
| core:ui | core:designsystem, core:common | everything else |
| core:houseviewer | core:common | everything else |

A feature does not depend on `core:data`: it sees a shared repository through its
interface in `core:domain`, and `shared`'s Koin setup binds the implementation.

**Feature packages.** Every feature uses the same layout:

```
<ns>.feature.orders
  domain/model/          Order.kt                     plain Kotlin data classes
  domain/repository/     OrderRepository.kt           interface
  domain/usecase/        GetOrdersUseCase.kt          one class per use case
  data/remote/           OrderRemoteDataSource.kt     Ktor calls (internal)
  data/remote/dto/       OrderDto.kt                  @Serializable wire models (internal)
  data/local/            OrderLocalDataSource.kt      wraps the DAO from core:database (internal, optional)
  data/mapper/           OrderMapper.kt               toDomain(), toEntity(), toDto() (internal)
  data/repository/       OrderRepositoryImpl.kt       internal
  presentation/orders/   OrdersScreen.kt, OrdersContent.kt, OrdersViewModel.kt,
                         OrdersUiState.kt, OrdersAction.kt, OrdersEvent.kt
  presentation/orders/components/   sub-composables of that screen
  presentation/model/    OrderUi.kt, OrderUiMapper.kt UI models + toUi()
  navigation/            OrdersNavigation.kt          routes + ordersGraph(...)
  di/                    OrdersModule.kt              Koin module
```

Each screen has its own subpackage under `presentation/`. A feature with one screen
still uses `presentation/<screen>/`.

**What may move into a core module.** Core modules grow only by these rules; anything
else stays in the feature that needs it.
- A domain model, repository or use case moves to `core:domain` (its implementation to
  `core:data`) only when two or more features need it. The architect decides this in the
  plan; a developer never moves code on their own.
- `core:designsystem` holds only generic building blocks. A composable that knows a
  feature's domain stays in that feature. A new `core:designsystem` component needs an ADR.
- Strings: each feature owns its strings in its own `composeResources/`. Core holds only
  globally reused terms (OK, Cancel, Retry, generic error texts).
- `core:common` holds only pure functions and types with no feature, UI or framework dependency.

## 04 Data sources, network and persistence

- **Remote.** One configured `HttpClient` in `core:network` (base URL, JSON, auth,
  timeouts, logging). A feature's `data/remote/XRemoteDataSource` uses it and returns
  DTOs; `safeCall { }` from `core:network` turns exceptions into `AppResult.Failure`.
- **Local.** The database lives in `core:database`, because Room needs every entity and
  DAO in one `@Database` (SQLDelight: every `.sq` file in one schema). A feature reaches
  its tables through the DAO or queries class, optionally wrapped in `data/local/`.
  Each project chooses Room or SQLDelight once and records it in `PROJECT.md`.
- **Preferences** use DataStore behind an interface in `core:datastore`.
- **Offline-first** (when the plan says so): the repository writes network results into
  the database and exposes the database `Flow` mapped to domain models.
- A DTO or entity never leaves the data layer: the repository maps it before returning.

## 05 Models: DTO, entity, domain, UI

`JSON -> XDto (remote data source) -> X (toDomain(), repository) -> XUi (toUi(), ViewModel)
-> XUiState -> Screen`. Database rows go `XEntity -> toDomain()`, writes go back with
`toEntity()` / `toDto()`.

| Kind | Name | Lives in | Purpose |
|---|---|---|---|
| Wire model | `XDto` | `data/remote/dto/` (or `core:data`) | Mirrors the backend 1:1, `@Serializable`, internal. |
| Database row | `XEntity` | `core:database` | Room entity (SQLDelight: the generated row type). |
| Domain model | `X` (no suffix) | `domain/model/` | The business model. Plain data class, no annotations. |
| UI model | `XUi` | `presentation/model/` (or `core:ui`) | Display-ready: formatted, filtered, grouped. |
| Screen state | `XUiState` | `presentation/<screen>/` | Everything the screen draws. |

- **Mappers always.** Mapping functions are extension functions in a file named
  `*Mapper.kt`: data mappers (`toDomain()`, `toEntity()`, `toDto()`) in `data/mapper/`,
  UI mappers (`toUi()`) next to the UI model in `presentation/model/`. No inline mapping
  in a repository, use case or ViewModel body.
- A domain model is always present, even when it looks like the DTO. A UI model is used
  whenever the screen shows formatted data; a screen may show a domain model's
  primitive fields directly only when nothing is formatted, and the plan says so.
- A `UiState` never holds a DTO or an entity. An `Action` or `Event` never carries one.
- Structurally identical models in two features are correct. Each feature owns its models.
- `AppResult<T>` and `UiText` are wrappers, never suffixed or mapped.

## 06 ViewModel, actions, state and events

One loop per interaction: (1) the screen sends an `Action`, (2) the ViewModel launches
a coroutine and calls a use case, (3) gets an `AppResult` and maps it to UI models,
(4) publishes new state, (5) sends a one-shot `Event` if something must happen once.

**Actions in**
- Each screen has a `sealed interface XAction` next to its ViewModel.
- The ViewModel exposes one public function, `fun onAction(action: XAction)`, with an
  exhaustive `when`. A screen without user input (a splash that only routes) has no
  `onAction` and no Action file.
- Name actions after what the user did: `OnRefresh`, `OnDeleteClick`,
  `OnDeleteConfirm`, `OnErrorDismiss`. `data object` without payload, `data class` with it.

**State out**
- `XUiState` is a `data class` (or a `sealed interface` when the screen has truly
  exclusive states) holding UI models plus transient flags (`isLoading`,
  `isDeleting`, the item a dialog is confirming, `error: UiText?`).
- The ViewModel owns loading and error state; the screen never decides what is loading.
- `MutableStateFlow` is private. The public `StateFlow` loads data with
  `onStart { load() }` and `stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), initial)`.
  A screen that must not reload when you come back to it (a form being edited) uses
  `SharingStarted.Lazily` and reloads only on an explicit `OnRefresh`. The plan says which.
- Only the ViewModel writes state, with `_state.update { it.copy(...) }`.
- A load failure is visible and can be retried; a failed user action keeps the content
  visible and shows the error (dialog or snackbar through an Event).

**Events out**
- One-shot things (snackbar, navigation, permission prompt, share sheet) are a
  `sealed interface XEvent`, sent through a private `Channel<XEvent>(Channel.BUFFERED)`
  exposed as `val events = _events.receiveAsFlow()`.
- The screen collects them with `ObserveAsEvents(viewModel.events) { ... }` from
  `core:ui` (lifecycle aware, `Dispatchers.Main.immediate`). One collector per screen.
- Never model a one-shot event as state with a "consumed" flag; never use `SharedFlow`
  for events.

```kotlin
// feature/orders/.../presentation/orders/OrdersViewModel.kt
class OrdersViewModel(
    private val getOrders: GetOrdersUseCase,
    private val deleteOrder: DeleteOrderUseCase,
) : ViewModel() {

    private val _state = MutableStateFlow(OrdersUiState())
    val state: StateFlow<OrdersUiState> = _state
        .onStart { load() }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), OrdersUiState())

    private val _events = Channel<OrdersEvent>(Channel.BUFFERED)
    val events: Flow<OrdersEvent> = _events.receiveAsFlow()

    fun onAction(action: OrdersAction) {
        when (action) {
            OrdersAction.OnRefresh -> load()
            is OrdersAction.OnDeleteClick -> _state.update { it.copy(confirmDelete = action.order) }
            OrdersAction.OnDeleteConfirm -> confirmDelete()
            is OrdersAction.OnOrderClick -> viewModelScope.launch { _events.send(OrdersEvent.OpenOrder(action.order.id)) }
        }
    }

    private fun load() {
        viewModelScope.launch {
            _state.update { it.copy(isLoading = true, error = null) }
            getOrders()
                .onSuccess { orders -> _state.update { it.copy(isLoading = false, orders = orders.toUi()) } }
                .onFailure { error -> _state.update { it.copy(isLoading = false, error = error.toUiText()) } }
        }
    }

    private fun confirmDelete() { /* same shape: update state, call the use case, send an Event */ }
}
```

**Screen and Content.** Each screen splits in two: `XScreen` (stateful: gets the
ViewModel from Koin, collects state and events, turns navigation events into lambda
calls) and `XContent(state, onAction)` (stateless: draws everything, used by previews,
UI tests and screenshot tests). Only `XScreen` sees the ViewModel.

## 07 Navigation (type-safe Navigation Compose)

Routes are `@Serializable` types in the feature's `navigation/` package. The feature
exposes one `NavGraphBuilder` extension that registers its destinations and takes one
lambda per outcome. `shared` implements those lambdas with the `NavController`.

```kotlin
// feature/orders/.../navigation/OrdersNavigation.kt: the feature's routing contract
@Serializable data object OrdersRoute
@Serializable data class OrderDetailRoute(val orderId: String)

fun NavGraphBuilder.ordersGraph(
    onOpenCheckout: (orderId: String) -> Unit,
    onBack: () -> Unit,
) {
    composable<OrdersRoute> { OrdersScreen(onOpenOrder = { /* within the feature: see below */ }) }
    composable<OrderDetailRoute> { OrderDetailScreen(onOpenCheckout = onOpenCheckout, onBack = onBack) }
}

// shared/.../navigation/AppNavHost.kt: shared decides where outcomes lead
NavHost(navController, startDestination = OrdersRoute) {
    ordersGraph(
        onOpenCheckout = { id -> navController.navigate(CheckoutRoute(id)) },
        onBack = navController::navigateUp,
    )
    checkoutGraph(onDone = { navController.popBackStack(OrdersRoute, inclusive = false) })
}
```

- Route payloads are primitives, `String` or enums (`OrderDetailRoute(val orderId: String)`),
  never a domain or UI model.
- Navigation inside a feature also goes through a lambda of its graph function, so all
  `NavController` use stays in `shared`. Only `navigation/` packages and `shared`
  import `androidx.navigation`; a ViewModel may read its route arguments with
  `savedStateHandle.toRoute<XRoute>()`.
- **New-screen checklist.** A screen is complete only when: (1) its route exists in the
  feature's `navigation/`, (2) `composable<XRoute>` is registered in the feature's graph
  function, (3) the graph function has a lambda for every outcome of the screen,
  (4) `shared` calls the graph function with those lambdas implemented, and (5) its
  ViewModel is bound in the feature's Koin module.
- The ViewModel decides that navigation should happen by sending an Event. The screen
  turns it into a lambda call. The ViewModel never holds a `NavController`.

## 08 Concurrency and streams

- Suspend functions are main-safe. Blocking work moves off the main thread with
  `withContext(dispatchers.io)` in the data layer (inject the dispatcher provider from
  `core:common`). Ktor and Room suspend calls already are main-safe.
- The ViewModel creates coroutines in `viewModelScope` and exposes no suspend functions.
  `GlobalScope` is never used.
- Use cases run independent repository calls in parallel with `async` inside
  `coroutineScope` and return the first failure.
- One-shot reads and commands are `suspend fun ...(): AppResult<T>`. Data that changes
  over time (database, preferences) is `fun observeX(): Flow<T>`; the ViewModel collects
  it into its state.
- The UI collects `StateFlow` with `collectAsStateWithLifecycle()`.

## 09 build-logic

`build-logic` is an included build (`pluginManagement { includeBuild("build-logic") }`)
with convention plugins. Versions stay in `gradle/libs.versions.toml`.

| Convention | Does | Used by |
|---|---|---|
| `AppConfig` | Namespace root, compile/min/target SDK, JVM target | every convention |
| `kmp.library` | KMP + Android KMP library plugin; targets android, iosArm64, iosSimulatorArm64; namespace from the module path | core modules |
| `kmp.compose` | `kmp.library` + Compose Multiplatform and the Compose compiler | core:designsystem, core:ui |
| `kmp.feature` | `kmp.compose` + the allowed core modules + Koin, lifecycle-viewmodel, navigation, and the test setup (kotlin-test, coroutines-test, Turbine, Mokkery, Ktor MockEngine, Robolectric, Roborazzi, Kover) | every `:feature:<name>` |

```kotlin
// feature/orders/build.gradle.kts: a feature module needs only its own extras
plugins { id("kmp.feature") }   // the project's feature convention plugin id
compose.resources { packageOfResClass = "<ns>.feature.orders.resources" }
```

The library convention also applies ktlint (reading `.editorconfig`) and detekt with
`config/detekt/detekt.yml` over every source set, no baseline. When the same block shows
up in two module build files, it moves into build-logic.

## 10 Platform code, DI, tests

**Platform code**
- Write in `commonMain` by default. `androidMain`/`iosMain` hold only `actual`
  implementations and platform classes bound through an `expect val platformModule: Module`.
- Swapping an implementation per platform uses a plain interface plus a platform Koin
  module, never an `expect class`.
- iOS calls exactly one Kotlin function, `MainViewController()`, which starts Koin.

**Koin**
- Repositories: `singleOf(::XRepositoryImpl) { bind<XRepository>() }` (or `.bind<XRepository>()`).
- Use cases: `factoryOf(::XUseCase)`. Data sources: `singleOf(::XRemoteDataSource)`.
- ViewModels: `viewModelOf(::XViewModel)`.
- Each feature has one `di/<Feature>Module.kt` with `val <feature>Module = module { }`;
  every Koin module of every module is listed in `shared`'s `initKoin()`.
- Koin is used only in `di/` packages, `shared` and the `XScreen` composables
  (`koinViewModel()`). No class asks Koin for its dependencies; they come through the constructor.

**Visibility**
- Repository interfaces, use cases, domain models, UI models, routes, graph functions
  and the Koin module are public. Everything in a feature's `data/` package is `internal`.
  Every class named `*Impl` is `internal`.

**Tests**

| Tier | Tests | Lives in | Tool |
|---|---|---|---|
| 1 Use case | business rules, combining calls, every failure path | feature `commonTest` | Mokkery (mock repository interfaces) |
| 2 Repository | DTO/entity mapping, error wrapping, caching | feature or core:data `commonTest` | Ktor `MockEngine`, Mokkery for DAOs |
| 3 Persistence | every DAO or `.sq` file against an in-memory database | core:database `androidHostTest` (or jvm) | Room / SQLDelight in-memory driver |
| 4 ViewModel | `state` and collected `events` per Action | feature `commonTest` | real use cases over mocked repositories, Turbine |
| 5 UI behaviour | `XContent`: each state shows the right elements, each interaction sends the right Action | feature `androidHostTest`, `*ContentTest.kt` | Compose UI test on Robolectric |
| 6 Screenshot | against the design board, plus a font-scale 1.5 image | feature `androidHostTest`, `*ScreenshotTest.kt` | Roborazzi on Robolectric |
| 7 Navigation | the lambdas in `AppNavHost` reach their routes | `shared` `androidHostTest`, `*NavigationTest.kt` | Compose UI test, `TestNavHostController` |

- Test names start with the scenario they cover: `fun R_3_1_delete_shows_confirmation()`.
- Mocks are Mokkery mocks of interfaces. No hand-written fake repositories or use cases.
- Every Action branch of a ViewModel has a test. Every failure path of a use case has one.
- UI tests find elements by semantics first (text, content description, role), and by
  `testTag` only when needed. Coverage (Kover) is reported, not a gate.

## 11 Error handling

```kotlin
// core:common
sealed interface AppResult<out T> {
    data class Success<T>(val data: T) : AppResult<T>
    data class Failure(val error: AppError) : AppResult<Nothing>
}

sealed interface AppError {
    enum class Network : AppError { NO_INTERNET, TIMEOUT, UNAUTHORIZED, NOT_FOUND, SERVER, SERIALIZATION, UNKNOWN }
    enum class Local : AppError { NOT_FOUND, DISK_FULL, UNKNOWN }
}
```

- `AppResult` has the helpers `map`, `onSuccess`, `onFailure` and `asEmptyResult()`.
- A feature with its own failure cases declares them as `sealed interface XError : AppError`
  in its `domain/model/`.
- `safeCall` (network) and `safeDbCall` (local) are the only places that catch exceptions,
  and they rethrow `CancellationException`.
- The ViewModel maps an `AppError` to a `UiText` (`error.toUiText()` in `core:ui`).

## 12 Enforceable rules

Every rule below is a Konsist test in `konsist/` whose name starts with the rule ID.
Build-file rules read `build.gradle.kts` files from the same test module. The rules pass
on an empty project, so they run from the first commit. `harness/konsist-selftest/`
proves each rule against a compliant and a violating sample project. A rule that is
not on this list is a review concern, not a build failure. `@Suppress` of a Konsist rule
is itself a violation (GEN-02).

| ID | Rule |
|---|---|
| MOD-01 | A feature module neither depends on (build file) nor imports another feature module. |
| MOD-02 | Only androidApp depends on `shared`, and androidApp depends only on `shared`. |
| MOD-03 | Each core module depends only on the core modules section 03 allows; no core module depends on a feature or `shared`. |
| MOD-04 | A feature depends only on the core modules section 03 allows (never core:data). |
| MOD-05 | Every feature build file applies the feature convention plugin. |
| LAY-01 | Code in a `domain` package imports nothing from `data`, `presentation`, `navigation` or `di` packages. |
| LAY-02 | Code in a `domain` package, `core:domain` and `core:common` is pure Kotlin: no Android, Compose, Ktor, Room, SQLDelight, Koin or serialization imports. |
| LAY-03 | Code in a `presentation` package imports nothing from a `data` package or `core:data`/`core:network`/`core:database`/`core:datastore`. |
| LAY-04 | Code in a `data` package imports nothing from `presentation` or `navigation`. |
| MDL-01 | Classes named `*Dto` live in a `data` package or `core:data`/`core:network`. |
| MDL-02 | Classes named `*Entity` live in `core:database`. |
| MDL-03 | No `*Dto` or `*Entity` type the project declares is referenced in a `domain` or `presentation` package. |
| MDL-04 | Domain models (`domain.model`) carry no `Dto`/`Entity`/`Ui`/`UiState`/`Request`/`Response` suffix and no `@Serializable`. |
| MDL-05 | Classes named `*Ui` or `*UiState` live in a `presentation` package or `core:ui`. |
| MDL-06 | `toDomain`, `toEntity`, `toDto` and `toUi` functions are declared only in `*Mapper.kt` files: the first three in `data` packages (or `core:data`), `toUi` in `presentation` packages (or `core:ui`). |
| UC-01 | Classes named `*UseCase` live in a `domain.usecase` package. |
| UC-02 | A use case has exactly one public function: `operator fun invoke`. |
| UC-03 | A use case's constructor takes only repositories, other use cases or the allowed helpers (dispatcher provider, clock). |
| REP-01 | Interfaces named `*Repository` live in a `domain.repository` package. |
| REP-02 | Classes named `*RepositoryImpl` live in a `data.repository` package (or `core:data`), are `internal`, and implement the repository interface of the same name. |
| ERR-01 | No `throw` in a public function of a repository implementation or a use case. |
| ERR-02 | Every repository interface function and every `invoke` declares its return type explicitly, and it is `AppResult<...>` or `Flow<...>`. |
| VM-01 | Classes named `*ViewModel` live in a `presentation` package and extend `ViewModel`. |
| VM-02 | A ViewModel declares no public function other than `onAction`. |
| VM-03 | A ViewModel's `MutableStateFlow` and `Channel` properties are `private`; it declares no `MutableSharedFlow`. |
| VM-04 | A ViewModel's constructor takes only use cases and `SavedStateHandle`. |
| VM-05 | A ViewModel never references `NavController`, `NavHostController` or Koin. |
| UI-01 | Each `XScreen.kt` in a presentation package has a sibling `XViewModel.kt` and `XUiState.kt`, plus `XAction.kt` when the ViewModel has `onAction`. |
| UI-02 | `*UiState` is a data class or sealed interface; `*Action` and `*Event` are sealed interfaces. |
| UI-03 | No composable other than an `*Screen` composable takes or obtains a ViewModel. |
| NAV-01 | Classes and objects named `*Route` are `@Serializable` and live in a `navigation` package. |
| NAV-02 | Route properties are primitives, `String` or enums. |
| NAV-03 | Every `NavGraphBuilder.*` extension declared in a feature is called in `shared`. |
| NAV-04 | Only `navigation` packages and `shared` import `NavController` / `NavHostController`. |
| DI-01 | Every Koin `module` declared in a `di` package is referenced in `shared`'s `initKoin`. |
| DI-02 | `*RepositoryImpl` is bound with `singleOf`, `*UseCase` with `factoryOf`, `*ViewModel` with `viewModelOf`. |
| DI-03 | Koin is imported only in `di` packages, `shared` and `*Screen.kt` files. |
| VIS-01 | Every class named `*Impl` is `internal`. |
| VIS-02 | Every class, interface and object in a feature's `data` package is `internal`. |
| TST-01 | Every ViewModel, use case and repository implementation has a `<Name>Test` (for `XRepositoryImpl`: `XRepositoryTest` or `XRepositoryImplTest`). |
| TST-02 | No test source declares a class that implements a `*Repository` or `*DataSource` interface (use Mokkery). |
| TST-03 | Every `*Dao` interface has a `*DaoTest`. |
| GEN-01 | No wildcard imports. |
| GEN-02 | No `@Suppress` of a Konsist rule in production code. |
| GEN-03 | No `GlobalScope` and no `runBlocking` in production `commonMain` code. |

**Review-only rules** (not mechanically checked): actions are named after what the user
did; use cases stop at the first failure; one-shot effects are never modelled as state;
core additions follow the rule of two (section 03); the plan's class diagram matches the
code; UI tests match by semantics before test tags; a UI model is skipped only where the
plan says so.

## 13 Additions of this harness

1. **Previews.** Each `XContent` has an `XContentPreview` (private, `@Preview`), used by
   the implementer to look at its work before committing.
2. **Requirement ids.** Specs are written with OpenSpec: requirements `R-<n>`, scenarios
   `R-<n>.<m>`. Tests carry them as `R_3_1_...` in the name or `// R-3.1` in a comment.
3. **Pixel check.** Screenshot tests render `XContent` with fixed states (`XFixtures` in
   `commonTest`, one `UiState` per design state) and are compared with the claude-design boards.
4. **Stable selectors.** On Android, `App()` sets `Modifier.semantics { testTagsAsResourceId = true }`
   on its root, so device tests can find elements by test tag.
5. **ADRs.** Decisions this document asks an ADR for (a new `core:designsystem`
   component, a new core module, a library that replaces part of the stack) are written
   by the architect as `delivery/Phase_3_Plan/ADR-<n>-<slug>_Draft.md` and approved by a human.
6. **Tests that drive the whole app** (end-to-end, benchmarks) live in a separate
   `com.android.test` module (`targetProjectPath = ":androidApp"`), never in androidApp,
   so MOD-02 holds. The module rules do not apply to it.

## 14 twinhaus: the 3D house view

The house is shown by the three.js viewer of `../3d-house-renderer/` in a platform WebView
(`../wiki/decisions/0005-3d-display-layer.md`). It is not a screen: several features show
it (home, room, device, the scene editor), each with other controls on top.

**Module.** `core:houseviewer` holds everything about the 3D view and nothing else:
- `HouseViewer(controller, modifier)`: the composable. `expect`/`actual` per platform
  (Android `WebView` with `WebViewAssetLoader`, iOS `WKWebView` with a URL scheme handler);
  the only platform UI code in the module.
- `HouseViewerController`: the typed bridge. One Kotlin function per call of
  `../3d-house-renderer/preview/viewer/BRIDGE.md` (`setDeviceStates`, `focusRoom`,
  `setDaylight`, ...) and a `Flow` of viewer events (`DeviceTapped`, `RoomTapped`,
  `BackgroundTapped`, `CameraChanged`, `Ready`, `Error`). No JavaScript string leaves the
  module.
- The house files (`manifest.json`, `models/`, `viewer/`) are read by this module. Where they
  live per build variant is decided in the foundation plan: the `mock` variant uses the
  example home, the `real` variant the owner's home, and neither is ever committed.

**State flows one way.** A feature's ViewModel owns what the house shows: its `UiState`
holds the device states, the open room and the daylight level for the view. The screen
passes them to the controller; viewer events come back as `Action`s. The viewer holds no
app state of its own beyond the camera.

**The view is a slot.** `XContent` never contains `HouseViewer`. It takes the view as a
parameter, `house: @Composable () -> Unit`, and `XScreen` passes the real viewer. Tests and
previews pass a placeholder. This keeps tiers 5 and 6 (Robolectric, Roborazzi) working:
Robolectric does not draw a WebView.

**Tests of the 3D part.**
- The viewer itself (camera, gestures, lamps, animations) is tested where it is built:
  `../3d-house-renderer/tools/check_gestures.py`, `check_lamps.py`, `review_shots.py`.
- `core:houseviewer`: the controller turns each Kotlin call into the right bridge call
  and each bridge message into the right event (`commonTest`, against a fake JavaScript
  channel).
- On a device, the smoke check covers the house: it loads, a tap on a room opens it, a tap
  on a device reaches the app.

**Rules.** `core:houseviewer` follows section 03 like every core module (MOD-03): it may
depend on `core:common` only, and features may depend on it.

