# Plan: weather
Spec: delivery/Phase_1_Spec/openspec/specs/weather/spec.md (R-1 to R-19, 41 scenarios; updated 2026-11-30: R-1.5..R-1.7, R-5.1, R-19.2)   Design: delivery/Phase_2_Design/weather_Approved.md
Depends on: _foundation (Contracts of `_foundation_Draft.md`, ADR-1), ha-connection (`ConnectionStatus.CERTIFICATE_CHANGED`). Built 11th. Foundation AQ-1 (decided 2026-11-30): weather owns its shared types in core;
  house-view shows the weather now in its late task T9 (house-view plan), dispatched in this unit after T1 to T5 and T11.
Module: `feature/weather/` = `:feature:weather` (`kmp.feature`), package `com.twinhaus.feature.weather`   Screens: 1 (`ForecastScreen`, the next 24 hours, a `dialog` destination over the home view)
Core modules used: core:common, core:domain, core:network, core:database, core:ui, core:designsystem   Reload: WhileSubscribed(5_000) (Forecast: a flow; a new start refetches, R-18.1)
Checked 2026-11-30: HA weather entity attributes `temperature`, `temperature_unit` (°C, °F), `wind_speed`, `wind_speed_unit` (km/h, m/s, mph, kn, ft/s, Beaufort), `supported_features` bit `FORECAST_HOURLY = 2`
  (core `weather/const.py`); the 15 conditions of the developer docs; hourly forecast through WebSocket `call_service` `weather.get_forecasts` with `service_data {type: hourly}`, `target {entity_id}`,
  `return_response: true`, result `response.<entity_id>.forecast[]` with `datetime` (RFC 3339 UTC), `condition`, `temperature` in the entity's unit; `get_states` keeps HA's order. kotlinx-datetime 0.8.0
  (Maven Central; `Instant.toLocalDateTime(TimeZone)`, `TimeZone.currentSystemDefault()` on `kotlin.time.Instant`). Navigation Compose `dialog<T>(dialogProperties = DialogProperties(usePlatformDefaultWidth = false))`.

## Files
Feature module `feature/weather/src/commonMain/kotlin/com/twinhaus/feature/weather/`:
- domain/model/ForecastHour.kt, HourlyForecast.kt, ForecastFetch.kt; domain/repository/ForecastRepository.kt; domain/usecase/ObserveHourlyForecastUseCase.kt
- data/remote/ForecastRemoteDataSource.kt, data/remote/dto/ForecastDto.kt (ForecastServiceResultDto, ForecastListDto, ForecastItemDto); data/local/ForecastLocalDataSource.kt; data/mapper/ForecastMapper.kt;
  data/repository/ForecastRepositoryImpl.kt
- presentation/model/ForecastRowUi.kt, ForecastRowUiMapper.kt
- presentation/forecast/ForecastScreen.kt, ForecastContent.kt, ForecastViewModel.kt, ForecastUiState.kt, ForecastAction.kt, ForecastEvent.kt; components/ForecastSheet.kt, Hours.kt, HoursPlaceholder.kt
- navigation/WeatherNavigation.kt (ForecastRoute, weatherGraph), di/WeatherModule.kt, composeResources/values/strings.xml (English only: title, "Tomorrow", "Last known states", "Hourly forecast not available", "Close", 15 condition words)
Tests `feature/weather/src/`: commonTest: ObserveHourlyForecastUseCaseTest, ForecastRepositoryImplTest, ForecastViewModelTest, ForecastRowUiMapperTest, WeatherFixtures (one ForecastUiState per `forecast-*` and `hours-*`
  entry of weather.visual.json); androidHostTest: ForecastContentTest, ForecastScreenshotTest, ConditionsSpecimen.kt (test-only composable for `conditions-set*`: icon, word, HA name per condition)
Core modules (only what this feature adds; rule of two: house-view shows the weather now, weather opens the hours from it; Room needs every entity in core:database):
- core:domain `weather/WeatherCondition.kt`, `CurrentWeather.kt`, `WeatherReport.kt`, `UnitConversion.kt`, `WeatherRepository.kt`, `ObserveCurrentWeatherUseCase.kt` + `ObserveCurrentWeatherUseCaseTest`, `UnitConversionTest`
- core:data `weather/WeatherStateDto.kt`, `WeatherRemoteDataSource.kt`, `WeatherMapper.kt`, `WeatherRepositoryImpl.kt` + `WeatherRepositoryImplTest`; edits `LocalDataRepositoryImpl.kt` (+ test), the Koin `dataModule`
- core:database `WeatherEntity.kt`, `WeatherDao.kt`, `ForecastHourEntity.kt`, `ForecastHourDao.kt`, `WeatherMigration.kt`; edits `AppDatabase.kt`, `databasePlatformModule`; `WeatherDaoTest`, `ForecastHourDaoTest`
- core:network `fake/FakeHomeAssistantSocket.kt` (invented weather) + `FakeWeatherTest`; core:houseviewer `HouseViewerControllerTest` gains R_3_* cases (no weather in the 3D view)
- core:ui `weather/NowUi.kt`, `weather/Now.kt` (foundation OQ-1: Now in core:ui; the placeholder is a state of it; `NowHead` left the design 2026-11-30: the tablet shows Now top left as the phone, R-5) + `NowTest`, `NowScreenshotTest`
Changes outside the feature module: settings.gradle.kts (include ":feature:weather"), shared/build.gradle.kts, gradle/libs.versions.toml (`kotlinx-datetime` 0.8.0, this feature only),
  shared/.../navigation/AppNavHost.kt (weatherGraph call), shared/.../di/KoinInit.kt (weatherModule). Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/WeatherNavigationTest.kt
For house-view T9 (its plan owns those files; AQ-1): `ObserveCurrentWeatherUseCase`, `WeatherReport`, `NowUi`, `Now`, `ForecastRoute` as below; it maps `WeatherReport` to `NowUi` in its own mapper.

## Contracts (signatures only; this section is the source of truth)
core:domain: `enum class WeatherCondition(val key: String) { SUNNY("sunny"), CLEAR_NIGHT("clear-night"), PARTLY_CLOUDY("partlycloudy"), CLOUDY("cloudy"), FOG("fog"), RAINY("rainy"), POURING("pouring"),
  SNOWY_RAINY("snowy-rainy"), SNOWY("snowy"), HAIL("hail"), LIGHTNING("lightning"), LIGHTNING_RAINY("lightning-rainy"), WINDY("windy"), WINDY_VARIANT("windy-variant"), EXCEPTIONAL("exceptional") }` (design order);
  `data class CurrentWeather(val entityId: String, val condition: WeatherCondition, val temperatureCelsius: Double, val windSpeedKmh: Double?, val supportsHourly: Boolean, val reportedUnit: TemperatureUnit, val updatedAt: Instant)`
  (`reportedUnit`: the unit HA gives temperatures and forecasts in); `sealed interface WeatherReport { data object Waiting; data object NoWeather; data class Known(val weather: CurrentWeather, val isStale: Boolean) }`;
  `UnitConversion.kt`: `fun TemperatureUnit.fromCelsius(celsius: Double): Double`, `fun TemperatureUnit.toCelsius(value: Double): Double`, `fun WindSpeedUnit.fromKmh(kmh: Double): Double` (pure; AQ-3);
  `interface WeatherRepository { fun observeCurrentWeather(): Flow<WeatherReport> }`; `class ObserveCurrentWeatherUseCase(repository: WeatherRepository) { operator fun invoke(): Flow<WeatherReport> }` (users: house-view, weather).
core:database: `@Entity WeatherEntity(@PrimaryKey entityId: String, condition: String, temperatureCelsius: Double, windSpeedKmh: Double?, supportsHourly: Boolean, reportedUnit: String, updatedAt: Long)` (at most one row);
  `@Entity(primaryKeys = ["entityId", "startsAt"]) ForecastHourEntity(entityId: String, startsAt: Long, condition: String, temperatureCelsius: Double)`; `interface WeatherDao { fun observe(): Flow<WeatherEntity?>;
  suspend fun upsert(weather: WeatherEntity); suspend fun deleteOthers(entityId: String); suspend fun deleteAll() }`; `interface ForecastHourDao { fun observe(entityId: String): Flow<List<ForecastHourEntity>>` (by startsAt)`;
  suspend fun upsertAll(hours: List<ForecastHourEntity>); suspend fun deleteOutside(entityId: String, keepFrom: Long)` (rows of other entities or before keepFrom: no empty list between two fetches)`; suspend fun deleteAll() }`;
  `AppDatabase` gains `abstract fun weatherDao(): WeatherDao; abstract fun forecastHourDao(): ForecastHourDao`, version + 1 over the version before this unit, `val WeatherMigration: Migration` (CREATE TABLE of both) in `addMigrations`.
core:data (internal): `@Serializable WeatherStateDto(entity_id: String, state: String, attributes: WeatherAttributesDto, last_updated: String)`; `@Serializable WeatherAttributesDto(temperature: Double? = null,
  temperature_unit: String? = null, wind_speed: Double? = null, wind_speed_unit: String? = null, supported_features: Int = 0)`; `WeatherRemoteDataSource(socket: HomeAssistantSocket) { fun observeStates():
  Flow<List<WeatherStateDto>> }` (each time `socket.state` is CONNECTED: `get_states`, the `weather.` entities in HA's order; then `subscribe("state_changed")` updates that list from `data.new_state`; a removed entity
  reads `get_states` again); `WeatherRepositoryImpl(remote: WeatherRemoteDataSource, weatherDao: WeatherDao, connectionRepository: ConnectionRepository, dispatchers: DispatcherProvider) : WeatherRepository` (first
  entity of the list -> `upsert` + `deleteOthers` (R-9.1); empty list -> `deleteAll`, NoWeather (R-10.1); no row and no list yet -> Waiting (R-15.1); a row -> Known, `isStale` by the same ConnectionStatus rule as
  `DeviceStatus.isStale` (R-11.1); state `unavailable`/`unknown`: the row stays and is stale, without a row NoWeather (AQ-5)); `WeatherMapper.kt`: `WeatherStateDto.toDomain(): CurrentWeather?` (null when
  unavailable, unknown or no temperature; unknown condition -> EXCEPTIONAL; °F -> Celsius; wind m/s, mph, kn, ft/s -> km/h, Beaufort or none -> null; FORECAST_HOURLY bit -> supportsHourly), `CurrentWeather.toEntity():
  WeatherEntity`, `WeatherEntity.toDomain(): CurrentWeather`. `LocalDataRepositoryImpl` gains `weatherDao`, `forecastHourDao` and clears both in `deleteHomeCopy` and `deleteEverything`.
  Koin `dataModule`: `singleOf(::WeatherRemoteDataSource)`, `singleOf(::WeatherRepositoryImpl) { bind<WeatherRepository>() }`, `factoryOf(::ObserveCurrentWeatherUseCase)` (where the foundation binds core use cases).
core:network fake: `FakeHomeAssistantSocket` lists `weather.example_home` (invented: rainy, 7 °C, wind 14 km/h, `supported_features` 3) and answers `weather.get_forecasts` hourly with 24 hours from the next full
  hour, in the sample order of the design's `DAY` (R-7.1, R-7.2). core:houseviewer: unchanged (no `setWeather`, `surroundings=none`, no `weather` or `wind` parameter in the URL; R-3).
core:ui: `sealed interface NowUi { data object Waiting; data class Missing(val text: UiText); data class Shown(val temperature: String, val icon: AppIcons, val word: UiText, val wind: UiText?, val isStale:
  Boolean) }`; `@Composable fun Now(now: NowUi, onClick: () -> Unit, modifier: Modifier = Modifier, plain: Boolean = false)` (ground, `on-canvas` inks; Waiting: the bars,
  Missing: the caption, both without chevron and without click (OQ-14); Shown: one clickable block with chevron, stale inks); the same composable top left over the house on phone and tablet (house-view R-21.2, R-21.3).
Domain (feature): `data class ForecastHour(val startsAt: Instant, val condition: WeatherCondition, val temperatureCelsius: Double)`; `enum class ForecastFetch { FETCHED, NOT_OFFERED }`;
  `sealed interface HourlyForecast { data object Waiting; data object NotAvailable; data class Known(val hours: List<ForecastHour>, val isStale: Boolean) }`   Errors: none of its own (ha-connection AQ-2)
Repository: `interface ForecastRepository { fun observeHourly(entityId: String): Flow<List<ForecastHour>>; suspend fun refreshHourly(weather: CurrentWeather): AppResult<ForecastFetch> }`
Use case: `class ObserveHourlyForecastUseCase(observeCurrentWeather: ObserveCurrentWeatherUseCase, repository: ForecastRepository, clock: Clock) { operator fun invoke(): Flow<HourlyForecast> }`: Waiting and NoWeather
  -> Waiting; Known without `supportsHourly` -> NotAvailable (R-8); else refresh on start and every hour while collected (R-18), emit the stored hours from the next full hour (by `clock`), at most 24: Known(hours,
  report.isStale); none stored -> Waiting, or NotAvailable after NOT_OFFERED; a failed refresh keeps the stored hours.
Data (feature, internal): `@Serializable ForecastServiceResultDto(response: Map<String, ForecastListDto>? = null)`, `@Serializable ForecastListDto(forecast: List<ForecastItemDto> = emptyList())`,
  `@Serializable ForecastItemDto(datetime: String, condition: String? = null, temperature: Double? = null)`; `ForecastRemoteDataSource(socket: HomeAssistantSocket) { suspend fun fetchHourly(entityId: String):
  AppResult<ForecastServiceResultDto> }` (`command("call_service", ...)` as checked above); `ForecastLocalDataSource(dao: ForecastHourDao) { fun observe(entityId: String): Flow<List<ForecastHourEntity>>; suspend fun
  replace(entityId: String, hours: List<ForecastHourEntity>) }` (upsertAll, then deleteOutside from the first new hour); `ForecastRepositoryImpl(remote, local, dispatchers: DispatcherProvider) : ForecastRepository`
  (no list for the entity or an empty one -> NOT_OFFERED); `ForecastMapper.kt`: `ForecastItemDto.toDomain(unit: TemperatureUnit): ForecastHour?` (null without temperature or a readable datetime),
  `ForecastHour.toEntity(entityId: String): ForecastHourEntity`, `ForecastHourEntity.toDomain(): ForecastHour`.
UI model: `sealed interface ForecastRowUi { data class Hour(val key: Long, val hour: String, val icon: AppIcons, val word: UiText, val temperature: String); data object Tomorrow }`; `ForecastRowUiMapper.kt`:
  `fun List<ForecastHour>.toUi(settings: AppSettings, timeZone: TimeZone): List<ForecastRowUi>` (Tomorrow before a local 00:00 after the first row; hour "14:00" or "2 PM" by `timeFormat`; temperature rounded,
  no unit letter, real minus "−", by `temperatureUnit`), `fun WeatherCondition.toIcon(): AppIcons` (`AppIcons.forCondition(key)`), `fun WeatherCondition.toWord(): UiText` (design section 2 words).
UiState: sealed interface `ForecastUiState { data object Loading; data object NotAvailable; data class Content(val rows: List<ForecastRowUi>, val isStale: Boolean) }` (exclusive; layout by `currentAppLayout()`)
Action: `sealed interface ForecastAction { data object OnCloseClick; data object OnScrimClick }`   Event: `sealed interface ForecastEvent { data object Close }`
ViewModel: `ForecastViewModel(observeHourlyForecast: ObserveHourlyForecastUseCase, observeAppSettings: ObserveAppSettingsUseCase) : ViewModel { val state: StateFlow<ForecastUiState>; val events: Flow<ForecastEvent>;
  fun onAction(action: ForecastAction) }` (combines both flows, maps with `TimeZone.currentSystemDefault()`; an open list is replaced in place)
Screen: `@Composable fun ForecastScreen(onClose: () -> Unit)`; Content: `@Composable fun ForecastContent(state: ForecastUiState, onAction: (ForecastAction) -> Unit, modifier: Modifier = Modifier)`: AppScrim + ForecastSheet;
  components `ForecastSheet(layout: AppLayout, isStale: Boolean, onClose: () -> Unit, content: @Composable ColumnScope.() -> Unit)` (Phone: AppSheet `peek = 0.dp`, `handle = false`; Tablet: AppSidePanel; AppPanelHead
  "Next 24 hours", summary "Last known states" when stale, trailing AppIconButton close Fill), `Hours(rows: List<ForecastRowUi>, isStale: Boolean, modifier: Modifier = Modifier)`, `HoursPlaceholder(modifier: Modifier = Modifier)`
Routes: `@Serializable data object ForecastRoute`
Graph: `fun NavGraphBuilder.weatherGraph(onClose: () -> Unit)` registers `dialog<ForecastRoute>(dialogProperties = DialogProperties(usePlatformDefaultWidth = false))` (like foundation's MenuRoute; back dismisses
  the dialog, AQ-6). shared: onClose -> `navController.popBackStack<ForecastRoute>(inclusive = true)`; house-view's onOpenForecast -> `navController.navigate(ForecastRoute) { launchSingleTop = true }` (house-view T9).
Test tags: `forecast_sheet`, `forecast_scrim`, `forecast_close`, `forecast_hours`, `forecast_hour_<index>` (0 to 23), `forecast_placeholder`, `forecast_not_available`; house-view's `house_weather` (on Now).
Koin: `val weatherModule = module { singleOf(::ForecastRemoteDataSource); singleOf(::ForecastLocalDataSource); singleOf(::ForecastRepositoryImpl) { bind<ForecastRepository>() }; factoryOf(::ObserveHourlyForecastUseCase);
  viewModelOf(::ForecastViewModel) }`

## Class diagram (drawn from the contracts above; composables other than the Screen, mapper and conversion functions are not drawn; `NowUi` is mapped by house-view T9)

```mermaid
classDiagram
  direction LR
  ForecastScreen : <<composable>> onClose
  ForecastViewModel : +state StateFlow~ForecastUiState~, events Flow~ForecastEvent~, onAction(action)
  ForecastUiState : <<sealed>> Loading, NotAvailable, Content(rows, isStale)
  ForecastAction : <<sealed>> OnCloseClick, OnScrimClick
  ForecastEvent : <<sealed>> Close
  ForecastRowUi : <<sealed>> Hour(key, hour, icon, word, temperature), Tomorrow
  ForecastRoute : <<data object>>
  ObserveHourlyForecastUseCase : +invoke() Flow~HourlyForecast~
  HourlyForecast : <<sealed>> Waiting, NotAvailable, Known(hours, isStale)
  ForecastHour : +startsAt, condition, temperatureCelsius
  ForecastFetch : <<enum>> FETCHED, NOT_OFFERED
  ForecastRepository : <<interface>> +observeHourly(entityId) Flow~List~ForecastHour~~, refreshHourly(weather) AppResult~ForecastFetch~
  ForecastRemoteDataSource : <<internal>> +fetchHourly(entityId) AppResult~ForecastServiceResultDto~
  ForecastLocalDataSource : <<internal>> +observe(entityId), replace(entityId, hours)
  ForecastServiceResultDto : <<internal>> +response
  ForecastListDto : <<internal>> +forecast
  ForecastItemDto : <<internal>> +datetime, condition, temperature
  ObserveCurrentWeatherUseCase : <<core:domain>> +invoke() Flow~WeatherReport~
  WeatherReport : <<sealed>> Waiting, NoWeather, Known(weather, isStale)
  CurrentWeather : +entityId, condition, temperatureCelsius, windSpeedKmh, supportsHourly, reportedUnit, updatedAt
  WeatherCondition : <<enum>> +key, SUNNY .. EXCEPTIONAL (15)
  WeatherRepository : <<interface>> +observeCurrentWeather() Flow~WeatherReport~
  WeatherRemoteDataSource : <<core:data internal>> +observeStates() Flow~List~WeatherStateDto~~
  WeatherStateDto : <<internal>> +entity_id, state, attributes, last_updated
  WeatherAttributesDto : <<internal>> +temperature, temperature_unit, wind_speed, wind_speed_unit, supported_features
  WeatherDao : <<core:database>> +observe(), upsert(weather), deleteOthers(entityId), deleteAll()
  WeatherEntity : <<core:database>> +entityId, condition, temperatureCelsius, windSpeedKmh, supportsHourly, reportedUnit, updatedAt
  ForecastHourDao : <<core:database>> +observe(entityId), upsertAll(hours), deleteOutside(entityId, keepFrom), deleteAll()
  ForecastHourEntity : <<core:database>> +entityId, startsAt, condition, temperatureCelsius
  NowUi : <<core:ui sealed>> Waiting, Missing(text), Shown(temperature, icon, word, wind, isStale)
  ForecastRoute ..> ForecastScreen : weatherGraph
  ForecastScreen --> ForecastViewModel : onAction
  ForecastViewModel --> ForecastUiState
  ForecastUiState --> ForecastRowUi : toUi()
  ForecastViewModel --> ObserveHourlyForecastUseCase
  ObserveHourlyForecastUseCase --> ObserveCurrentWeatherUseCase
  ObserveHourlyForecastUseCase --> ForecastRepository
  HourlyForecast --> ForecastHour
  ForecastRepositoryImpl ..|> ForecastRepository
  ForecastRepositoryImpl --> ForecastRemoteDataSource
  ForecastRepositoryImpl --> ForecastLocalDataSource
  ForecastRemoteDataSource ..> ForecastServiceResultDto
  ForecastServiceResultDto --> ForecastListDto
  ForecastListDto --> ForecastItemDto
  ForecastLocalDataSource --> ForecastHourDao
  ForecastHourDao ..> ForecastHourEntity
  ObserveCurrentWeatherUseCase --> WeatherRepository
  WeatherReport --> CurrentWeather
  CurrentWeather --> WeatherCondition
  WeatherRepositoryImpl ..|> WeatherRepository
  WeatherRepositoryImpl --> WeatherRemoteDataSource
  WeatherRepositoryImpl --> WeatherDao
  WeatherDao ..> WeatherEntity
  WeatherRemoteDataSource ..> WeatherStateDto
  WeatherStateDto --> WeatherAttributesDto
```

## New-screen checklist (architecture section 07)
| Screen | 1 route | 2 composable<Route> in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|
| ForecastScreen | ForecastRoute | `dialog<ForecastRoute>` in weatherGraph | onClose | AppNavHost (T11) | weatherModule |

## Tasks
T0 Module and wiring (blocking, run first)   Files: feature/weather/build.gradle.kts, settings.gradle.kts, shared/build.gradle.kts, gradle/libs.versions.toml, scripts/new-screen.sh output for ForecastScreen,
   navigation/WeatherNavigation.kt, di/WeatherModule.kt, AppNavHost weatherGraph call, KoinInit entry, every contract type of this plan as an empty shell. Done when: scripts/verify.sh quick passes and the app starts.
T1 core:domain weather   depends: T0   parallel: T2, T4, T5   Files: core:domain weather/*.kt above   Covers: R-2.1, R-2.2, R-6.1, R-6.2, R-13.2 (conversion)   Tests (tier 1): ObserveCurrentWeatherUseCaseTest, UnitConversionTest (°C/°F both ways, km/h to m/s and mph, below zero)
T2 core:database weather tables   depends: T0   Files: the core:database list above   Covers: R-11.1 (the last known copy)   Tests (tier 3): WeatherDaoTest (one row, deleteOthers, observe), ForecastHourDaoTest (order, deleteOutside keeps the new hours, no empty emission between upsertAll and deleteOutside)
T3 core:data weather   depends: T1, T2   Files: the core:data list above   Covers: R-2.1, R-2.2, R-8.1 (supportsHourly), R-9.1, R-10.1, R-11.1, R-13.1, R-15.1   Tests (tier 2): WeatherRepositoryImplTest (Mokkery:
   socket, DAO, ConnectionRepository): first of two entities, none -> NoWeather, Waiting before the first list, a state_changed with a new temperature and a new condition, stale by status, unavailable with and without a row, °F and mph converted, Beaufort -> no wind, supported_features 1 vs 3; LocalDataRepositoryImplTest (weather tables cleared)
T4 core checks: fake and viewer   depends: T0   Files: core:network fake/FakeHomeAssistantSocket.kt, FakeWeatherTest; core:houseviewer HouseViewerControllerTest   Covers: R-7.1, R-7.2, R-3.1..R-3.4 Tests (tier 2): FakeWeatherTest (get_states lists weather.example_home; get_forecasts gives 24 hours from the next full hour); R_3_1..R_3_4 (the config URL sets `surroundings=none` and no `weather` or `wind`;
   no controller call produces `setWeather` or `setSurroundings`)
T5 core:ui Now   depends: T0   Files: core/ui/.../weather/NowUi.kt, Now.kt, NowTest, NowScreenshotTest   Covers: R-1.1, R-1.2, R-4.1, R-9.2, R-10.1, R-11.1, R-13.1, R-14.1, R-14.2, R-15.1, R-19.1
   Design: "Home level, the weather now" phone and tablet (Now, NowPlaceholder; no NowHead)   Tests (tier 5): NowTest (Shown click calls onClick; Waiting and Missing take no click; one click target, no other control); (tier 6): NowScreenshotTest (each state, ground light and dark, no wind, stale, font scale 1.5)
T6 Domain   depends: T1   Files: domain/**   Covers: R-1.3, R-8.1, R-8.2, R-11.1, R-18.1, R-18.2   Tests (tier 1): ObserveHourlyForecastUseCaseTest (virtual time: refresh at start, again after 60 min, not before;
   a new collection refreshes; NotAvailable without supportsHourly and after NOT_OFFERED; the next 24 from the full hour; failed refresh keeps the hours; stale passes through; Waiting and NoWeather -> Waiting)
T7 Data   depends: T2, T6   Files: data/**   Covers: R-1.3, R-6.1 (°F response), R-8.2, R-12.1..R-12.3 (fields)   Tests (tier 2): ForecastRepositoryImplTest (the exact call_service payload; response parsing; °F to Celsius; no entity key or empty list -> NOT_OFFERED; Failure passes through; replace keeps the old rows until the new ones are in)
T8 ViewModel   depends: T6   Files: presentation/forecast/ForecastViewModel.kt, ForecastUiState.kt, ForecastAction.kt, ForecastEvent.kt, presentation/model/**   Covers: R-6.1..R-6.4, R-8.2, R-11.1, R-12.1..R-12.3,
   R-18.1   Tests (tier 4): ForecastViewModelTest (each HourlyForecast state; OnCloseClick and OnScrimClick send Close; °C/°F and 12/24-hour follow a settings change in place; resubscribe after 5 s refetches); ForecastRowUiMapperTest (Tomorrow before 00:00, "12 AM", "−1°", 15 words and icons)
T9 Content   depends: T8   Files: ForecastContent.kt, components/*, strings.xml, WeatherFixtures, ConditionsSpecimen.kt   Design: "Next 24 hours" phone and tablet, "The hours table and the conditions" Covers: R-1.3, R-4.1, R-8.2, R-9.2, R-11.1, R-12.1..R-12.3, R-14.1, R-14.2, R-15.1 (forecast placeholder), R-19.2 (the hours in the control panel: phone AppSheet, tablet AppSidePanel)   Tests (tier 5): ForecastContentTest (each state shows its elements; 24 rows with hour, word,
   temperature; close and scrim send their Actions; no other control); (tier 6): ForecastScreenshotTest per `forecast-*`, `hours-*`, `conditions-set*` entry of weather.visual.json (home view under the scrim is a placeholder slot), plus font scale 1.5 for forecast-content and forecast-content-tablet. The `home-*` entries are house screens: house-view T9's HouseScreenshotTest.
T10 Screen   depends: T9   Files: ForecastScreen.kt (koinViewModel, collectAsStateWithLifecycle, ObserveAsEvents: Close -> onClose)   Covers: R-18.1 (collection stops in the background)   Tests: E2E E2, E3
T11 Integration   depends: T3, T7, T10   Files: shared/.../AppNavHost.kt (onClose), KoinInit.kt (weatherModule)   Covers: R-19.1, R-19.2 (destination)   Tests (tier 7): WeatherNavigationTest (ForecastRoute opens as a dialog over HouseRoute; onClose pops it and HouseRoute is current; back closes it)
then house-view T9 (house-view's plan): Now on the ground top left on phone and tablet (none in the panel), `house_weather`, OnWeatherClick -> onOpenForecast, `weatherVisible` false at Room, Device and Zone; Covers here: R-1.1, R-1.2, R-1.4, R-1.5, R-1.6, R-5.1, R-6.1, R-6.2, R-10.1, R-11.1, R-13.2, R-16.1, R-16.2, R-19.1, R-19.2 (tiers 4, 5, 6 `home-*`, 7); R-1.7 (zone) in house-view's T11, which adds the Zone level

## End-to-end check (run on a device in build step B2, mock variant, example home, fake Home Assistant connected)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-7.1, R-1.1, R-1.2, R-13.1, R-14.2 | fake weather.example_home (rainy, 7 °C, 14 km/h) | launch --wait=8000 | id=house_weather with text=/°/, text=Rainy, text=/Wind \d+ (km\/h\|m\/s\|mph)/ |
| E2 | R-19.1, R-7.2, R-1.3, R-12.1..R-12.3 | fake 24 hours | tap id=house_weather --wait=1500 | id=forecast_sheet, text=Next 24 hours, id=forecast_hour_0 with an hour, a word and text=/°/ |
| E3 | R-19.1 (close) | same | (after E2) tap id=forecast_close --wait=1000; tap id=house_weather; back --wait=1000 | no id=forecast_sheet both times; id=house_weather |
| E4 | R-6.2, R-6.4 | same | open Settings > Units (settings plan's tags), choose °C and 24-hour; back to home; tap id=house_weather | text=/\d\d:00/ in id=forecast_hours, temperatures without "F" |
| E5 | R-16.1, R-1.5 | same | tap id=house_place_room_bedroom --wait=1500; then tap id=house_head_close --wait=1500 | no id=house_weather; then id=house_weather again (house-view R-21.7) |
| E6 | R-1.4 | same | scroll id=house_sheet up --wait=1000 | no id=forecast_hours, no text=Next 24 hours |
| E7 | R-3.1, R-4.1 | fake weather rainy | launch --wait=8000; capture | id=house_viewer shows no rain (looked at); no control to set the weather |

## Coverage matrix (hv-T9 = house-view's T9, run in this unit)
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-1.2, R-13.1, R-14.1, R-14.2 | T3, T5, T8 (R-14), T9 (R-14), hv-T9 | 2, 4, 5, 6 | E1 |
| R-1.3, R-12.1, R-12.2, R-12.3 | T6, T7, T8, T9 | 1, 2, 4, 5, 6 | E2 |
| R-1.4, R-1.5, R-1.6, R-1.7, R-5.1, R-16.1, R-16.2 | T5, hv-T9, hv-T11 (R-1.7) | 4, 5, 6 (`home-*-tablet`: Now top left, none in the panel) | E5 (R-16.1, R-1.5), E6 (R-1.4); device, zone and tablet none |
| R-2.1, R-2.2, R-9.1 | T1, T3 | 1, 2 | none (a changing HA value; one fake entity) |
| R-3.1, R-3.2, R-3.3, R-3.4 | T4 | houseviewer controller test (section 14) | E7 (R-3.1) |
| R-4.1, R-9.2 | T5, T9 | 5 | E7 (R-4.1) |
| R-6.1, R-6.2, R-6.3, R-6.4, R-13.2 | T1, T7 (R-6.1), T8, hv-T9 (R-6.1, R-6.2, R-13.2) | 1, 2, 4 | E4 (R-6.2, R-6.4) |
| R-7.1, R-7.2 | T4 | 2 | E1, E2 |
| R-8.1, R-8.2 | T3 (R-8.1), T6, T7, T8, T9 | 1, 2, 4, 5 | none |
| R-10.1, R-15.1 | T3, T5, T9 (R-15.1), hv-T9 | 2, 5, 6 | none |
| R-11.1 | T2, T3, T5, T6, T8, T9, hv-T9 | 1, 2, 3, 4, 5, 6 | none (needs a lost connection) |
| R-18.1, R-18.2 | T6, T8, T10 | 1, 4 | none (time) |
| R-19.1, R-19.2 | T5, T9 (R-19.2), T11, hv-T9 | 5, 6, 7 | E2, E3 |

## Architecture questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- AQ-1 [non-blocking]: house-view's provisional names change (its AQ-7): `ObserveCurrentWeatherUseCase(): Flow<WeatherReport>`, not `Flow<CurrentWeather?>` (Waiting and NoWeather must differ, R-10, R-15). core:ui
  cannot see core:domain, so house-view T9 needs its own `presentation/model/NowUiMapper.kt` (`WeatherReport.toNowUi(settings: AppSettings): NowUi`) and strings (15 words, "Wind %1$s", "No weather in Home Assistant").
- AQ-2 [non-blocking]: the 15 condition words then live in weather and house-view (and daylight or quick-actions if they show Now): section 03 keeps only globally reused terms in core. Alternative: a core:ui
  `WeatherConditionUi` with the words. This plan follows section 03.
- AQ-3 [non-blocking]: `UnitConversion.kt` in core:domain (weather and house-view; heating and device-control will convert Celsius too). If the settings or device-control plan names its own, the overview merges them.
- AQ-4 [non-blocking]: R-18 is read as "while the next 24 hours are open": fetched on each start of the forecast flow (opening it, or the foreground after more than WhileSubscribed's 5 s) and hourly while it is
  open. A fetch with the list closed shows nothing; an app-wide refresher would need a process-scoped trigger section 06 does not have.
- AQ-5 [non-blocking, spec gap, design 11.7]: an entity that reports `unavailable` or `unknown` keeps its last known values greyed, or shows "No weather in Home Assistant" without them (the design's proposal).
  Also assumed: an unknown condition reads as `exceptional`; wind in Beaufort is left out.
- AQ-6 [non-blocking]: the forecast is a `dialog` destination like the foundation's menu; its content draws AppScrim and the sheet. Back is the dialog's own dismiss (navigation pops it); close and the scrim go
  through Actions.

## Review checklist (for the human)
- Do the contracts express the spec? Does the diagram match the contracts? Every layer present, a mapper per model pair, use cases between ViewModel and repository? Routing only through lambdas? What moves into core (current weather, its tables, Now, unit conversion), and is the rule of two met (AQ-1 to AQ-3)?
