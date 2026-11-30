# Plan: daylight
Spec: delivery/Phase_1_Spec/openspec/specs/daylight/spec.md (R-1 to R-15, 34 scenarios)   Design: delivery/Phase_2_Design/daylight_Approved.md   ADRs: ADR-2 (ground follows the level)
Depends on: _foundation (Contracts section, ADR-1), house-view (Contracts section: HouseUiState, HouseScreen, HouseContent, test tags). Built 12th; house-view T10 runs in this unit after D1 to D5.
Module: none of its own (AQ-2). Daylight has no screen, no route and no graph: it draws nothing (design "Mapping summary"), and every type below is used by two or more features (house-view and
  every other screen that shows the 3D house: ha-connection Setup's house slot, device-linking, the scene editor), so all of it is core (section 03, rule of two; foundation AQ-1, decided 2026-11-30).
Core modules used: core:domain, core:data, core:datastore, core:network (fake), core:designsystem (ADR-2), core:houseviewer (tests only)   Reload: no screen of its own; consumers collect with their policy (house-view WhileSubscribed(5_000))
Checked 2026-11-30: HA `sun.sun` attributes `next_rising`, `next_setting`, `next_dawn`, `next_dusk` (UTC ISO 8601; dawn and dusk are civil, -6 degrees: `homeassistant/components/sun/entity.py`, `ELEVATION_CIVIL`); REST
  `GET /api/states/<entity_id>` (404 when missing); viewer curve `daylightFromElevation(e) = smoothstep(-7, 4, e)` (`preview/viewer/src/sky.js`, bridge 1.6); `setDaylight` only after `ready`; `kotlin.time.Instant.parseOrNull`
  (offsets accepted); kotlinx-datetime 0.8.0 (Maven Central; `TimeZone.currentSystemDefault()`, `LocalDate.atTime`, `LocalDateTime.toInstant(TimeZone)` on `kotlin.time.Instant`); Compose `lerp(Color)` mixes in Oklab,
  `Color.convert(ColorSpaces.LinearSrgb)` exists; `LifecycleStartEffect` in `lifecycle-runtime-compose` 2.11.0 (commonMain).

## Files
core:domain `core/domain/src/commonMain/kotlin/com/twinhaus/core/domain/`:
- model/SunTimes.kt, model/Daylight.kt (Daylight, DaylightPhase, DaylightRules), repository/SunRepository.kt, usecase/ObserveDaylightUseCase.kt
core:data `core/data/src/commonMain/kotlin/com/twinhaus/core/data/`:
- remote/dto/SunStateDto.kt (SunStateDto, SunAttributesDto), remote/SunRemoteDataSource.kt, local/SunLocalDataSource.kt, local/PhoneTimeZone.kt, local/SunFallback.kt, mapper/SunMapper.kt,
  repository/SunRepositoryImpl.kt; repository/LocalDataRepositoryImpl.kt (changed, AQ-6); di/DataModule.kt (bindings)
core:datastore `core/datastore/src/commonMain/kotlin/com/twinhaus/core/datastore/`: SunPreferences.kt (SunPreferences, StoredSun), SunPreferencesImpl.kt; di/DatastoreModule.kt (binding)
core:network `core/network/src/commonMain/kotlin/com/twinhaus/core/network/fake/`: FakeSun.kt; the file of `fakeHomeAssistantEngine()` answers `GET /api/states/sun.sun` (R-15)
core:designsystem (ADR-2): `core/designsystem/src/commonMain/kotlin/com/twinhaus/core/designsystem/theme/AppGround.kt` (AppGround, AppGroundColors, AppGroundDefaults)
Tests:
- core/domain/src/commonTest/.../usecase/ObserveDaylightUseCaseTest.kt, core/domain/src/commonTest/.../DaylightFixtures.kt (invented sun times, a test `Clock` over the test scheduler)
- core/data/src/commonTest/.../repository/SunRepositoryImplTest.kt, mapper/SunMapperTest.kt, repository/LocalDataRepositoryImplTest.kt (added cases)
- core/datastore/src/androidHostTest/.../SunPreferencesTest.kt (temp-file DataStore, as foundation F2b)
- core/network/src/commonTest/.../fake/FakeSunTest.kt
- core/designsystem/src/androidHostTest/.../theme/AppGroundTest.kt (roles per level), AppGroundScreenshotTest.kt (levels 1, 0.5, 0.2, 0; light and dark theme)
- core/houseviewer/src/commonTest/.../HouseViewerControllerTest.kt (added cases, D6)
Changes outside the core modules (house-view's files, task HV-T10 of house-view's plan): HouseViewModel.kt, HouseUiState.kt, HouseScreen.kt, HouseContent.kt, HouseFixtures.kt, HouseViewModelTest.kt,
  HouseContentTest.kt, HouseScreenshotTest.kt (12 entries of daylight.visual.json). gradle/libs.versions.toml: `org.jetbrains.kotlinx:kotlinx-datetime` 0.8.0 (core:data and core:network only).
No settings.gradle.kts, AppNavHost or initKoin change (no module, no graph). Navigation test: none (no graph function).

## Contracts (signatures only; this section is the source of truth)
DTO (core:data, internal, `@Serializable`): `SunStateDto(entity_id: String, state: String, attributes: SunAttributesDto)`; `SunAttributesDto(next_rising: String? = null, next_setting: String? = null, next_dawn: String? = null,
  next_dusk: String? = null)` (unknown keys ignored by the foundation's JSON)   Entity: none   Stored (core:datastore): `StoredSun(nextRisingMs: Long, nextSettingMs: Long, nextDawnMs: Long?, nextDuskMs: Long?)`
Domain (core:domain): `SunTimes(sunrise: Instant, sunset: Instant, dawn: Instant?, dusk: Instant?)` (`kotlin.time.Instant`; the events of any one day, the use case moves them by whole days); `Daylight(level: Float,
  phase: DaylightPhase)` (level 1 = day, 0 = night, the viewer's `setDaylight` scale); `enum class DaylightPhase { DAY, TWILIGHT, NIGHT }`; `object DaylightRules { const val DAY_ABOVE_DEG: Double = 4.0;
  const val NIGHT_BELOW_DEG: Double = -7.0; const val HORIZON_DEG: Double = -0.833; const val CIVIL_DEG: Double = -6.0; val DEFAULT_CIVIL_TWILIGHT: Duration /* 30.minutes, AQ-1 */; val MAX_CIVIL_TWILIGHT:
  Duration /* 3.hours */; val TICK: Duration /* 60.seconds, design spec 7 */ }`   Errors: none (a missing or failed fetch keeps the stored or the fallback times)
Repository: `interface SunRepository { fun observeSunTimes(): Flow<SunTimes> }` (always emits: the last times received, else the fallback; never waits for a connection)
Use case: `ObserveDaylightUseCase(sunRepository: SunRepository, clock: Clock) { operator fun invoke(): Flow<Daylight> }`. Rules (R-2, R-3, R-9, R-12):
  1. Combine the sun times with a tick of `clock.now()` at once and every `TICK`; emit on each, `distinctUntilChanged()`. No weather, connection, theme, level or time-zone input exists (R-7.4, R-10, R-14, R-8, R-12).
  2. Move `sunrise` and `sunset` by whole days to the ones nearest to now; use the nearer of the two events.
  3. Civil twilight: morning `(sunrise - dawn)`, evening `(dusk - sunset)`, each modulo one day; used when above zero and at most `MAX_CIVIL_TWILIGHT`, else `DEFAULT_CIVIL_TWILIGHT`.
     Rate = `(HORIZON_DEG - CIVIL_DEG) / twilight` degrees per minute.
  4. Elevation = `HORIZON_DEG + rate * minutes since sunrise` at a sunrise, `HORIZON_DEG - rate * minutes since sunset` at a sunset (a straight line over the -7 to 4 band only).
  5. `level = smoothstep(NIGHT_BELOW_DEG, DAY_ABOVE_DEG, elevation)` (the viewer's curve, R-9); phase DAY at or above 4, NIGHT at or below -7, else TWILIGHT.
Data (core:data, all internal): `SunRemoteDataSource(client: HttpClient, auth: HomeAssistantAuth) { suspend fun fetchSun(): AppResult<SunStateDto> }` (`safeCall`, GET `<baseUrl>/api/states/sun.sun`; no base URL:
  `AppError.Network.UNKNOWN`); `SunLocalDataSource(preferences: SunPreferences) { val stored: Flow<StoredSun?>; suspend fun save(sun: StoredSun) }`; `fun interface PhoneTimeZone { fun current(): TimeZone }`;
  `object SunFallback { val SUNRISE: LocalTime /* 07:00 */; val SUNSET: LocalTime /* 19:00 */; fun on(date: LocalDate, timeZone: TimeZone): SunTimes }` (R-11, the phone's clock and zone, no dawn or dusk);
  `SunRepositoryImpl(remote: SunRemoteDataSource, local: SunLocalDataSource, socket: HomeAssistantSocket, clock: Clock, phoneTimeZone: PhoneTimeZone, dispatchers: DispatcherProvider) : SunRepository`:
  emits `local.stored` mapped, or `SunFallback.on(today, phoneTimeZone.current())` while nothing is stored; while collected and `socket.state` is CONNECTED it fetches, saves a mapped result, waits until the earlier of the
  stored next sunrise and sunset plus one minute (at least 1 minute, at most 6 hours) and fetches again (R-2.3); a failure keeps the stored times and tries again after 15 minutes; leaving CONNECTED stops the loop (R-10).
  Mappers `SunMapper.kt`: `SunStateDto.toDomain(): SunTimes?` (null without a parsable `next_rising` or `next_setting`), `SunTimes.toStored(): StoredSun`, `StoredSun.toDomain(): SunTimes`.
core:datastore: `interface SunPreferences { val stored: Flow<StoredSun?>; suspend fun save(sun: StoredSun); suspend fun clear() }`; internal `SunPreferencesImpl` (own file `sun.preferences_pb`, `createWithPath`).
core:data (changed, AQ-6): `LocalDataRepositoryImpl` gains `sunPreferences: SunPreferences`; `deleteHomeCopy()` and `deleteEverything()` also call `sunPreferences.clear()`.
core:network fake (mock only, invented): `internal fun fakeSunStateJson(now: Instant, timeZone: TimeZone): String`: the next sunrise 07:42, sunset 16:24 (design `SUN`, R-15), dawn 07:04, dusk 17:02 after `now`,
  in the phone's zone; `fakeHomeAssistantEngine()` returns it for `GET /api/states/sun.sun`.
core:designsystem (ADR-2): `@Composable fun AppGround(daylight: Float, content: @Composable () -> Unit)` replaces `AppGround(night: Boolean, ...)`; `AppGroundColors` gains `isNightInk: Boolean`;
  `object AppGroundDefaults { const val NightInkBelow: Float = 0.21f; const val VeilAlpha: Float = 0.92f }`.
core:houseviewer: unchanged. Daylight uses `setDaylight(level, animate)`, `HouseViewerConfig` (`surroundings=none`, day and night `canvas`); never a sun or weather call (the controller has none: R-6, R-7).
UI model: none. The level is a primitive shown unformatted: consumers put `Daylight.level` in their `UiState` as a `Float` (section 05 exception, named here). Action, Event, ViewModel, Route, Graph, Test tags: none.
Koin: core:data `dataModule`: `singleOf(::SunRemoteDataSource)`, `singleOf(::SunLocalDataSource)`, `single<PhoneTimeZone> { PhoneTimeZone { TimeZone.currentSystemDefault() } }`,
  `singleOf(::SunRepositoryImpl) { bind<SunRepository>() }`, `factoryOf(::ObserveDaylightUseCase)` (beside the foundation's core:domain use cases); core:datastore `datastoreModule`: `singleOf(::SunPreferencesImpl) { bind<SunPreferences>() }`.
What house-view HV-T10 does with it (house-view's contract names; provisional names there yield to these, house-view AQ-7):
  `HouseViewModel` gains `observeDaylight: ObserveDaylightUseCase`; `HouseUiState.daylight` = `Daylight.level` at every level, also while not connected (R-8, R-10); `HouseContent` calls `AppGround(daylight = state.daylight)`;
  `HouseScreen`: on `ViewerEvent.Ready` first `setDaylight(daylight, animate = false)`, then `OnHouseReady` (R-1.3, AQ-4); in `LifecycleStartEffect` (back in the foreground) `setDaylight(daylight, animate = false)`;
  every later change `setDaylight(daylight)` (the viewer's 0.6 s fade, R-3); `HouseViewerConfig(canvas day, canvas night)` gives the background fade (R-13). No Day/Night control anywhere (R-5).

## Class diagram (drawn from the contracts above; foundation types used by name are not drawn: HttpClient, HomeAssistantAuth, HomeAssistantSocket, Clock, DispatcherProvider, AppResult; AppGround is a composable and not drawn)
```mermaid
classDiagram
  direction LR
  SunTimes : <<data class>> sunrise, sunset, dawn, dusk
  Daylight : <<data class>> level, phase
  DaylightPhase : <<enum>> DAY, TWILIGHT, NIGHT
  DaylightRules : <<object>> DAY_ABOVE_DEG, NIGHT_BELOW_DEG, HORIZON_DEG, CIVIL_DEG, DEFAULT_CIVIL_TWILIGHT, MAX_CIVIL_TWILIGHT, TICK
  SunRepository : <<interface>> +observeSunTimes() Flow~SunTimes~
  ObserveDaylightUseCase : +invoke() Flow~Daylight~
  SunRepositoryImpl : <<internal>>
  SunRemoteDataSource : <<internal>> +fetchSun() AppResult~SunStateDto~
  SunLocalDataSource : <<internal>> +stored Flow~StoredSun?~, save(sun)
  PhoneTimeZone : <<fun interface>> +current() TimeZone
  SunFallback : <<object>> SUNRISE, SUNSET, on(date, timeZone) SunTimes
  SunStateDto : <<internal>> entity_id, state, attributes
  SunAttributesDto : <<internal>> next_rising, next_setting, next_dawn, next_dusk
  SunPreferences : <<interface>> +stored Flow~StoredSun?~, save(sun), clear()
  SunPreferencesImpl : <<internal>>
  StoredSun : <<data class>> nextRisingMs, nextSettingMs, nextDawnMs, nextDuskMs
  AppGroundColors : <<ADR-2>> canvas, onCanvas, onCanvasSecondary, onCanvasFill, canvasVeil, isNightInk
  AppGroundDefaults : <<object>> NightInkBelow, VeilAlpha
  ObserveDaylightUseCase --> SunRepository
  ObserveDaylightUseCase ..> Daylight
  ObserveDaylightUseCase ..> DaylightRules
  Daylight --> DaylightPhase
  SunRepository ..> SunTimes
  SunRepositoryImpl ..|> SunRepository
  SunRepositoryImpl --> SunRemoteDataSource
  SunRepositoryImpl --> SunLocalDataSource
  SunRepositoryImpl --> PhoneTimeZone
  SunRepositoryImpl ..> SunFallback
  SunRemoteDataSource ..> SunStateDto
  SunStateDto --> SunAttributesDto
  SunLocalDataSource --> SunPreferences
  SunPreferencesImpl ..|> SunPreferences
  SunPreferences ..> StoredSun
  SunRepositoryImpl ..> SunTimes : toDomain()
```

## New-screen checklist (architecture section 07)
No screen, route or graph: nothing to check. The lighting is shown by house-view's `HouseScreen` (its checklist row stands).

## Tasks (all in daylight's build unit, in this order)
D0 Wiring (blocking, run first)   Files: gradle/libs.versions.toml (kotlinx-datetime 0.8.0), core/data/build.gradle.kts, core/network/build.gradle.kts, every contract type above as an empty shell, the Koin lines.
   Done when: scripts/verify.sh quick passes.
D1 Domain   depends: D0   parallel: D2, D4, D5   Files: core:domain SunTimes.kt, Daylight.kt, SunRepository.kt, ObserveDaylightUseCase.kt; tests ObserveDaylightUseCaseTest.kt, DaylightFixtures.kt
   Covers: R-1.1, R-1.2, R-2.1, R-2.2, R-2.3, R-3.1, R-3.2, R-3.3, R-7.4, R-9.1, R-9.2, R-9.3, R-10.1, R-11.1, R-11.2, R-12.1   Tests (tier 1, Mokkery SunRepository, test clock, virtual time): sun at 5, 0 and -8 degrees;
   the evening and the morning through the twilight in steps of TICK (monotone, each step under 1/40 of the way); first value at once; a later sunset the next day moves the night; times days old still give the right
   phase; no dawn or dusk uses DEFAULT_CIVIL_TWILIGHT; fixed 07:00/19:00 times give night at 20:00 and day at 12:00; instants only, so the phone's zone never enters.
D2 Stored sun   depends: D0   parallel: D1, D4, D5   Files: core:datastore SunPreferences.kt, SunPreferencesImpl.kt, DatastoreModule.kt; SunPreferencesTest.kt   Covers: R-10.1 (kept across restarts)
   Tests (androidHostTest): save, read back after a new instance, clear.
D3 Repository   depends: D1, D2   Files: core:data SunStateDto.kt, SunRemoteDataSource.kt, SunLocalDataSource.kt, PhoneTimeZone.kt, SunFallback.kt, SunMapper.kt, SunRepositoryImpl.kt, LocalDataRepositoryImpl.kt,
   DataModule.kt; tests SunRepositoryImplTest.kt, SunMapperTest.kt, LocalDataRepositoryImplTest.kt   Covers: R-2.1, R-2.2, R-2.3, R-10.1, R-10.2, R-11.1, R-11.2, R-11.3, R-12.1
   Tests (tier 2; MockEngine for the REST call, Mokkery for HomeAssistantSocket, HomeAssistantAuth, SunPreferences): ISO strings with offsets and microseconds parse; missing `next_setting` gives null; fetch on CONNECTED
   and save; refetch after the stored next event; 404 and timeout keep the stored times; NOT_CONNECTED stops fetching and keeps emitting the stored times; nothing stored gives 07:00/19:00 in the given zone;
   the first HA times replace the fallback; deleteHomeCopy and deleteEverything clear the stored sun.
D4 Fake sun (mock)   depends: D0   parallel: D1, D2, D5   Files: core:network fake/FakeSun.kt, the fake engine file; FakeSunTest.kt   Covers: R-15.1   Tests: before 07:42, between, after 16:24 (next events, zone given).
D5 Ground (ADR-2)   depends: D0, ADR-2 approved, house-view AQ-3 (reduced motion)   parallel: D1, D2, D4   Files: core:designsystem theme/AppGround.kt, the ADR-1 components that read `AppGround(night)`; AppGroundTest.kt,
   AppGroundScreenshotTest.kt   Covers: R-3.3, R-13.1, R-13.2, R-14.1, R-14.2   Tests: canvas at 1 is `#F4F1EC`, at 0 `#1E2028`, at 0.5 the linear mix (not Oklab); `isNightInk` false at 0.21, true at 0.2099;
   secondary equals primary at 0.5; the same roles under `AppTheme(darkTheme = true)` and `false`; (tier 6) screenshots at 1, 0.5, 0.2, 0.
D6 Viewer calls   depends: D0   parallel: D1 to D5   Files: core/houseviewer/src/commonTest/.../HouseViewerControllerTest.kt (cases only; foundation F6 owns the class)   Covers: R-4.1, R-6.1, R-7.1, R-7.2, R-7.3, R-7.5
   Tests: `setDaylight(0f, animate = false)` gives `setDaylight(0, { animate: false })` (the night of today's button, level 0); no controller call yields `setSun`, `setWeather` or `setSurroundings`; the config URL holds `surroundings=none`.
HV-T10 House view shows the daylight (house-view's task T10, its files)   depends: D1, D3, D5, house-view T6   Files: as listed under "Changes outside"   Design: every screen section of daylight_Approved.md
   Covers: R-1.3, R-5.1, R-8.1, R-8.2, R-10.2, R-14.1, R-14.2, R-13.1, R-13.2   Tests (tier 4) HouseViewModelTest: `daylight` follows the use case, the same at Home, Room and Device, unchanged with NOT_CONNECTED;
   (tier 5) HouseContentTest: no Day/Night control at any level (no node with text Day or Night, no toggle in the top right corner); (tier 6) HouseScreenshotTest: one per entry of daylight.visual.json (pixel and look
   checks, house slot empty on the ground of the fixture level), fixtures in HouseFixtures.kt.

## End-to-end check (device, build step B2, mock variant, example home; the fake reports sunrise 07:42 and sunset 16:24 local; the device clock decides the rows)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-5.1 | example home, fake HA connected | launch --wait=8000; tap id=house_place_room_bedroom --wait=1500 | id=house_viewer shown; no text=/^(Day|Night)$/ at home and room level |
| E2 | R-5.2 | same | tap id=house_menu; tap text=Settings --wait=1500; scroll to the end | no text=/Daylight|Day\/Night|Sun|Time of day/ |
| E3 | R-1.1, R-13.2 | device clock 09:00 to 15:30 | launch --wait=8000; capture | id=house_viewer; capture: day ground `#F4F1EC`, day ink (reviewer) |
| E4 | R-15.1, R-1.2, R-1.3, R-13.1 | device clock after 17:10 | launch --wait=8000; capture at once and after 8 s | id=house_viewer; both captures: night ground `#1E2028`, never day first (reviewer) |
| E5 | R-8.1 | device clock after 17:10 | E4; tap id=house_place_room_bedroom --wait=1500; capture | id=house_head text=Bedroom; capture: night ground |

## Coverage matrix
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-1.2 | D1 | 1 | E3, E4 |
| R-1.3 | HV-T10 | 4, manual (E4) | E4 |
| R-2.1, R-2.2, R-2.3 | D1, D3 | 1, 2 | - |
| R-3.1, R-3.2 | D1 | 1 (steps of TICK), viewer fade 0.6 s | - |
| R-3.3 | D1, D5 | 1, 6 (ground at 0.5) | - |
| R-4.1 | D6 | houseviewer commonTest, manual (night look against today's) | - |
| R-5.1 | HV-T10 | 5 | E1 |
| R-5.2 | HV-T10 (house screen), settings plan (no such entry) | 5, E2E | E2 |
| R-6.1 | D6 | houseviewer commonTest (no `setSun`) | - |
| R-7.1, R-7.2, R-7.3, R-7.5 | D6 | houseviewer commonTest (no `setWeather`, `surroundings=none`) | - |
| R-7.4 | D1 | 1 (no weather input; the level depends on sun times and clock only) | - |
| R-8.1, R-8.2 | HV-T10 | 4 | E5 |
| R-9.1, R-9.2, R-9.3 | D1 | 1 | - |
| R-10.1 | D1, D2, D3 | 1, 2 | - |
| R-10.2 | D3, HV-T10 | 2, 4, 6 (home-offline) | - |
| R-11.1, R-11.2 | D1, D3 | 1, 2 | - |
| R-11.3 | D3 | 2 | - |
| R-12.1 | D1, D3 | 1, 2 | - |
| R-13.1, R-13.2 | D5, HV-T10 | 6 | E3, E4 |
| R-14.1, R-14.2 | D5, HV-T10 | 5 (AppGroundTest), 6 (home-rest-dark, home-light-night) | - |
| R-15.1 | D4 | FakeSunTest | E4 |

## Architecture questions
- AQ-1 [non-blocking]: R-11 and R-15 give sunrise and sunset only, and HA gives no dawn or dusk at high latitudes in summer; the twilight then needs a length. Proposed `DEFAULT_CIVIL_TWILIGHT` = 30 minutes
  (civil twilight is about 22 minutes at the equator and 35 to 50 minutes at 45 to 55 degrees). The fake's dawn 07:04 and dusk 17:02 are invented mock data.
- AQ-2 [non-blocking]: no `:feature:daylight` module: with no screen, route or graph and every type shared, an empty feature module would hold nothing. The foundation's module diagram (`dy`) and build order keep
  daylight as a unit of core tasks plus house-view T10. The overview confirms.
- AQ-3 [non-blocking]: contract changes asked of house-view (provisional names, its AQ-7): `ObserveDaylightUseCase(): Flow<Daylight>` (not `Flow<Float>`); `AppGround(daylight)` (ADR-2) makes `HouseUiState.night` unneeded;
  the default `daylight = 1f` can draw a day ground for the first frames of a night start (R-1.3). Recommendation: `daylight: Float? = null`, HouseContent draws its ground and HouseScreen sends `setDaylight` from the first value.
- AQ-4 [non-blocking]: the viewer has no start-level parameter and takes `setDaylight` only after `ready`, so a day frame may show before the call lands. HV-T10 sends `setDaylight(animate = false)` before
  `OnHouseReady`, so the loading plan covers the model until then; a `daylight` query parameter is renderer work and joins house-view AQ-2.
- AQ-5 [non-blocking]: ha-connection's Setup shows the house (`SetupContent(house)`) without daylight, and device-linking and the scene editor will too: R-1 says the house always shows the time of day.
  Each such plan adds `ObserveDaylightUseCase` and `AppGround(daylight)` as HV-T10 does; the overview checks it.
- AQ-6 [non-blocking]: `LocalDataRepositoryImpl` (foundation) clears the stored sun on `deleteHomeCopy()` (another home's sun times) and `deleteEverything()` (R-11 holds again afterwards). The settings plan, drafted in
  parallel, uses `deleteEverything()`; the overview checks that both agree.

## Review checklist (for the human)
- Do the contracts express the spec? Does the diagram match them? No feature module (AQ-2) and no UI model (a primitive level) acceptable?
- Is the straight-line elevation near the horizon (from HA's sunrise, sunset, dawn and dusk) an acceptable reading of "the height of the sun" (R-9), given that no location leaves Home Assistant?
- Core growth: SunTimes, Daylight, SunRepository, ObserveDaylightUseCase (core:domain), SunPreferences (core:datastore), AppGround(daylight) (ADR-2). HV-T10 order against house-view's unit.
