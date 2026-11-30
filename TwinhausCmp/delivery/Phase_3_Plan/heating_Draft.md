# Plan: heating
Spec: delivery/Phase_1_Spec/openspec/specs/heating/spec.md (R-1 to R-17, 47 scenarios)   Design: delivery/Phase_2_Design/heating_Approved.md (`heating.visual.json`, 32 entries)
Depends on: _foundation, ha-connection (`ConnectionBanner` with onLogIn, `onLogInAgain` rule, `SetupRoute(LOG_IN_AGAIN)`), house-view (`HouseRoute`, `house_menu`, `navigationevent-compose` 1.1.0), settings (`UnitConversion.kt`),
  device-linking (`DeviceRowUi`, `DeviceRow`, `DevicesAndModelRoute`, `inModel`), device-control (`DeviceState.Radiator` members, `DeviceControlRules`, `StepDirection`, `DeviceCommand.applyTo`, `DeviceCommandMapper.kt`, FakeHomeStates,
  `AppIconButton.onRepeat`, core:ui status phrases), daylight (kotlinx-datetime 0.8.0) (Contracts sections). Built 8th. Late task T8 runs in the automations unit (15th) after its core tasks (foundation AQ-1 decision, as house-view).
Module: `feature/heating/` = `:feature:heating` (`kmp.feature`), package `com.twinhaus.feature.heating`   Screens: 1 (`HeatingScreen`: the list and a room's dial in one destination, so the tablet panes and the phone pages share one ViewModel)
Core modules used: core:common, core:domain, core:ui, core:designsystem   Reload: `WhileSubscribed(5_000)` (all inputs are flows; the open room lives in `_state`)
Checked 2026-11-30: home-assistant/core `dev` climate: `preset_mode`, `preset_modes`, `PRESET_BOOST = "boost"`, `PRESET_NONE = "none"`, service `climate.set_preset_mode` (`preset_mode`, feature PRESET_MODE 16);
  Compose `ProgressBarRangeInfo(current: Float, range: ClosedFloatingPointRange<Float>, steps: Int)`, `SemanticsPropertyReceiver.setProgress`; kotlinx-datetime 0.8.0 `LocalDate.Format { day(Padding.NONE); char(' '); monthName(MonthNames.ENGLISH_ABBREVIATED) }`.

## Files
Feature module `feature/heating/src/commonMain/kotlin/com/twinhaus/feature/heating/`:
- domain/model/HeatingOverview.kt (HeatingOverview, HeatingRoom, HeatingRadiator, TargetRange), domain/model/HeatingMode.kt, domain/model/TargetRules.kt
- domain/repository/: none. domain/usecase/ObserveHeatingUseCase.kt, SetRoomTargetUseCase.kt, StepRoomTargetUseCase.kt, ToggleRoomBoostUseCase.kt
- data/: none. Heating has no DTO, entity, data source or repository of its own: every input comes from core:domain repositories through their use cases (section 03), the last known states from core's DeviceStateDao (same as house-view)
- presentation/model/HeatingRoomRowUi.kt + HeatingRoomRowUiMapper.kt, RoomDialUi.kt + RoomDialUiMapper.kt, DeviceRowUiMapper.kt, HeatingModeMapper.kt, TemperatureTextMapper.kt, HeatingMessageMapper.kt, ConnectionBannerMapper.kt
- presentation/heating/HeatingScreen.kt, HeatingContent.kt, HeatingViewModel.kt, HeatingUiState.kt, HeatingAction.kt, HeatingEvent.kt
- presentation/heating/components/HeatingList.kt, RoomDial.kt, Dial.kt, Figure.kt, BoostButton.kt
- navigation/HeatingNavigation.kt (HeatingRoute, heatingGraph), di/HeatingModule.kt, composeResources/values/strings.xml
Tests `feature/heating/src/`: commonTest: ObserveHeatingUseCaseTest, SetRoomTargetUseCaseTest, StepRoomTargetUseCaseTest, ToggleRoomBoostUseCaseTest, TargetRulesTest, HeatingUiMapperTest, HeatingViewModelTest, HeatingFixtures (one HeatingUiState per
  entry of heating.visual.json); androidHostTest: HeatingContentTest (UI), HeatingScreenshotTest (screenshots)
Changes outside the feature module:
- core:domain `model/DeviceState.kt`: `DeviceState.Radiator` + `supportsBoost: Boolean` (a member of a shared type, as device-control extends it; R-5.4)
- core:data `mapper/HaStateMapper.kt` (`boost` = `preset_mode == "boost"`, `supportsBoost` = `"boost" in preset_modes`), `mapper/DeviceCommandMapper.kt` (`SetBoost(true)`: `climate.set_preset_mode` `boost`; `SetBoost(false)`: `none` if listed, else the first
  listed preset other than `boost`, else `none`, which Home Assistant rejects and the repository reverts: R-5.3; `applyTo` sets `boost`), tests HaStateMapperTest, DeviceCommandMapperTest (extended)
- core:network `fake/FakeHomeStates.kt`, `fake/FakeHomeAssistantSocket.kt` (invented; see End-to-end), test FakeHomeAssistantSocketTest (extended)
- core:ui `device/DeviceRow.kt` + `divider: Boolean = true` (the design's `DeviceList divider={false}`; DeviceRowScreenshotTest gains a no-divider image); `composeResources/values/strings.xml`: "Idle, now %1$s" if device-control's
  phrases lack it (AQ-7 of device-control: shared phrases live in core:ui)
- core:designsystem: `component/AppPanes.kt` + AppPanesScreenshotTest (ADR-3, new; rooms is the second user); `theme/AppSizes` + `dial: Dp` (304 dp, the design's missing `size-dial`; ADR-1 amendment, AQ-1)
- settings.gradle.kts (include ":feature:heating"), shared/build.gradle.kts, shared/.../navigation/AppNavHost.kt (heatingGraph call; `MenuEntry.HEATING` leads to HeatingRoute), shared/.../di/KoinInit.kt (heatingModule)
  Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/HeatingNavigationTest.kt
- T8 (automations unit) consumes automations' core contracts; proposed names below, owned by the automations plan (the overview reconciles): core:domain `RadiatorSchedule(deviceId: String, scheduleName: String, scheduledCelsius: Double)`
  (the schedule's temperature for now), `HolidayPause(isOn: Boolean, returnDate: LocalDate?, celsius: Double)`, `ObserveRadiatorSchedulesUseCase(): Flow<Map<String, RadiatorSchedule>>` (by deviceId), `ObserveHolidayPauseUseCase(): Flow<HolidayPause>`

## Contracts (signatures only; this section is the source of truth)
DTO: none   Entity: none   Errors: none (an unknown room, no reachable radiator, no common target or no boost is `AppError.Local.NOT_FOUND`, as device-control)
Domain (temperatures in `unit`, the Settings unit; core stays Celsius): `HeatingOverview(rooms: List<HeatingRoom>, unit: TemperatureUnit, isStale: Boolean)`; `HeatingRoom(key: String, roomId: String?, name: String, radiators: List<HeatingRadiator>,
  target: Double?, range: TargetRange?, isHeating: Boolean, canBoost: Boolean, isBoosting: Boolean, isUnreachable: Boolean, mode: HeatingMode)`; `HeatingRadiator(deviceId: String, name: String, inModel: Boolean, current: Double?, target: Double?,
  range: TargetRange?, isHeating: Boolean, supportsBoost: Boolean, isBoosting: Boolean, isUnreachable: Boolean, isStale: Boolean, isPending: Boolean)`; `TargetRange(min: Double, max: Double, step: Double)`;
  `sealed interface HeatingMode { data object Manual; data class Schedule(val name: String); data class Holiday(val returnDate: LocalDate) }`;
  `object TargetRules { const val NO_ROOM_KEY = "no_room"; fun range(radiator: DeviceState.Radiator, unit: TemperatureUnit): TargetRange; fun roomRange(ranges: List<TargetRange>): TargetRange?; fun snap(value: Double, range: TargetRange): Double;
  fun step(value: Double, range: TargetRange, direction: StepDirection): Double }`. Rules: `range` converts min, max and step with `fromCelsius`; in °F min rounds up, max down, the step to the nearest whole degree, at least 1 (design: 5–30 step 0.5 °C
  is 41–86 step 1 °F; AQ-3); `roomRange` = largest min, smallest max, largest step of the reachable radiators (AQ-4); `snap` = onto the step grid from min, clamped to min..max (R-10.1, R-10.2); `step` = snap(value ± step).
  Room rules (ObserveHeatingUseCase): one HeatingRoom per room with at least one RADIATOR device (linked or not in the model), sorted by name; radiators whose `roomId` is null in a last room `NO_ROOM_KEY` (AQ-5); within a room manifest order,
  not-in-model last (R-14.1); `target` the common target of the reachable radiators, null when they differ (design note, R-8.3); `isHeating` any HEATING; `canBoost` any reachable `supportsBoost`; `isBoosting` any boosting (R-9.1);
  `isUnreachable` all radiators Unavailable (R-13); a room with some Unavailable radiators acts on the reachable ones (AQ-6); `mode` Manual until T8.
  T8 mode rule: HolidayPause on → `Holiday(returnDate)` for every room (R-16.1); else every radiator of the room follows the same schedule and its target is within half a step of `scheduledCelsius` → `Schedule(name)` (R-3.4, R-11.3); else Manual (R-3.5, R-11.2).
Repository: none of its own (core: HomeRepository, DeviceStateRepository, SettingsRepository, ConnectionRepository through their core use cases)
Use cases (`domain/usecase/`, `operator fun invoke`, public): `ObserveHeatingUseCase(observeHome: ObserveHomeUseCase, observeDeviceStates: ObserveDeviceStatesUseCase, observeAppSettings: ObserveAppSettingsUseCase)(): Flow<HeatingOverview>`
  (T8 adds `observeRadiatorSchedules`, `observeHolidayPause` to the constructor); `SetRoomTargetUseCase(observeHeating: ObserveHeatingUseCase, sendDeviceCommand: SendDeviceCommandUseCase)(roomKey: String, value: Double): AppResult<Unit>`
  (reads the room with `observeHeating().first()`, snaps, converts with `toCelsius`, sends `SetTargetTemperature` to every reachable radiator of the room at once (R-4.1, R-8.1, R-6.2), returns the first Failure in radiator order; nothing else is sent: R-11.1);
  `StepRoomTargetUseCase(observeHeating: ObserveHeatingUseCase, setRoomTarget: SetRoomTargetUseCase)(roomKey: String, direction: StepDirection): AppResult<Unit>` (from the common target, `TargetRules.step`; R-10.2);
  `ToggleRoomBoostUseCase(observeHeating: ObserveHeatingUseCase, sendDeviceCommand: SendDeviceCommandUseCase)(roomKey: String): AppResult<Unit>` (boosting: `SetBoost(false)` to every boosting radiator (R-9.2), else `SetBoost(true)` to every reachable
  radiator that supports it (R-5.2, R-8.2); no duration (R-9.3)). Also used: `ObserveConnectionStatusUseCase`, `RetryConnectionUseCase` (core). The optimistic, confirmed and reverted states are DeviceStateRepository's (R-4.2, R-4.3, R-4.4, R-5.3).
UI models (`presentation/model/`): `HeatingRoomRowUi(key: String, name: String, mode: UiText, radiators: List<DeviceRowUi>)`; `RoomDialUi(key: String, name: String, mode: UiText, min: Float, max: Float, step: Float, target: Float?, targetText: String?,
  marks: List<Float>, isHeating: Boolean, enabled: Boolean, isUnreachable: Boolean, canLower: Boolean, canRaise: Boolean, boost: BoostUi, boostEnabled: Boolean, foot: UiText?, radiators: List<DeviceRowUi>)` (one radiator: `foot`, no rows;
  several: `foot` null, one row each without a value: R-8.4; unreachable: `target` null, range of DeviceControlRules defaults); `enum class BoostUi { HIDDEN, OFF, ON }`.
  Mappers: `HeatingRoom.toRowUi(unit: TemperatureUnit, isOffline: Boolean): HeatingRoomRowUi`; `HeatingRadiator.toRowUi(isOffline: Boolean, showValue: Boolean): DeviceRowUi` (icon Radiator; status "Heating, now %1$s" | "Idle, now %1$s" | "Unreachable";
  `dotTone` Heat while heating, else `dotOff` (R-15); `detail` "Not in the model yet" (R-14.1); `value` the target (R-2.4); `isStale` offline or stale, R-7.1); `HeatingRoom.toDialUi(isOffline: Boolean, dragValue: Double?): RoomDialUi` (`dragValue` wins over
  `target`: R-4.2; `enabled` false offline, stale or unreachable: R-7.3, R-13.2; `canLower`/`canRaise` false at min/max or without a target); `HeatingMode.toUi(): UiText` ("Manually", the name, "Holiday until %1$s" as "6 Dec");
  `Double.toTemperatureText(step: Double): String` (decimals of the step, "°", no letter: R-6.1); `HeatingRoom.targetFailedText(value: Double): UiText` ("Couldn't set %1$s to %2$s"), `HeatingRoom.boostFailedText(starting: Boolean): UiText`
  ("Couldn't start Boost in %1$s" | "Couldn't stop Boost in %1$s"); `ConnectionStatus.toBannerUi(): ConnectionBannerUi` (as ha-connection).
UiState: data class `HeatingUiState(isLoading: Boolean = true, rooms: List<HeatingRoomRowUi> = emptyList(), isEmpty: Boolean = false, openRoomKey: String? = null, dial: RoomDialUi? = null, dragValue: Double? = null, isTablet: Boolean = false,
  isOffline: Boolean = false, banner: ConnectionBannerUi = ConnectionBannerUi.NONE)` (`isEmpty`: no radiator at all, R-12.1; `isOffline`: status other than CONNECTED, R-7; tablet: `openRoomKey` defaults to the first room, design "Tablet")
Action: `sealed interface HeatingAction { OnRoomClick(key: String); OnTargetDrag(value: Float); OnTargetSet(value: Float); OnTargetStepClick(up: Boolean); data object OnBoostClick; data object OnDevicesAndModelClick; data object OnBackClick;
  data object OnBannerRetryClick; data object OnBannerLogInClick; OnLayoutChange(isTablet: Boolean) }` (a radiator row opens its room too)
Event: `sealed interface HeatingEvent { data object OpenDevicesAndModel; data object OpenLogInAgain; data object Back; ShowMessage(text: UiText) }`
ViewModel: `HeatingViewModel(observeHeating: ObserveHeatingUseCase, setRoomTarget: SetRoomTargetUseCase, stepRoomTarget: StepRoomTargetUseCase, toggleRoomBoost: ToggleRoomBoostUseCase, observeConnectionStatus: ObserveConnectionStatusUseCase,
  retryConnection: RetryConnectionUseCase)`. Rules: OnTargetDrag keeps `dragValue = TargetRules.snap(...)` and sends nothing; OnTargetSet sends the snapped value, `dragValue` is cleared when the call returns; a Failure sends ShowMessage (R-4.4, R-5.3);
  OnBackClick closes the open room on a phone, else sends Back; OnRoomClick only sets `openRoomKey` (R-3.1; no viewer: R-17.1); the room key survives while its room exists, else it closes.
Screen: `@Composable fun HeatingScreen(onOpenDevicesAndModel: () -> Unit, onLogInAgain: () -> Unit, onBack: () -> Unit)`: `koinViewModel()`, `ObserveAsEvents`, `AppSnackbarHostState` for ShowMessage, sends `OnLayoutChange(currentAppLayout() == Tablet)`,
  `NavigationBackHandler` enabled while a room is open on a phone (sends OnBackClick).
Content: `@Composable fun HeatingContent(state: HeatingUiState, onAction: (HeatingAction) -> Unit, snackbarHostState: AppSnackbarHostState, modifier: Modifier = Modifier)`: phone `AppPage` ("Heating" or the room's name, back, banner
  `ConnectionBanner(state.banner, onRetry, onLogIn, AppOver.Page)`) with HeatingList, StateBlock empty or RoomDial; tablet `AppPanes(detailWidth = panelWidth)` (ADR-3). No house slot: the page never shows or moves the 3D view (R-17.1).
  Components (feature-local, one user each): `HeatingList(rooms: List<HeatingRoomRowUi>, selectedKey: String?, onRoomClick: (String) -> Unit)`; `RoomDial(dial: RoomDialUi, onAction: (HeatingAction) -> Unit)`; `Dial(dial: RoomDialUi,
  onDrag: (Float) -> Unit, onSet: (Float) -> Unit, centre: @Composable () -> Unit, foot: @Composable () -> Unit)` (270° from −135°, marks, `clear` rule, slider semantics "Target temperature" with `ProgressBarRangeInfo` steps and `setProgress`);
  `Figure(text: String?, instead: String?, dimmed: Boolean)`; `BoostButton(active: Boolean, enabled: Boolean, onClick: () -> Unit)` (AppButton Secondary, `borderFocus` ring in `text` while active, `selected` semantics).
Routes: `@Serializable data object HeatingRoute`
Graph: `fun NavGraphBuilder.heatingGraph(onOpenDevicesAndModel: () -> Unit, onLogInAgain: () -> Unit, onBack: () -> Unit)`. shared: onOpenDevicesAndModel -> navigate(DevicesAndModelRoute); onLogInAgain -> SetupRoute(SetupMode.LOG_IN_AGAIN);
  onBack -> navigateUp(); `MenuEntry.HEATING` -> navigate(HeatingRoute) { launchSingleTop; popUpTo(HouseRoute) } (foundation OQ-5).
Test tags: `heating_list`, `heating_room_<key>` (room Row), `device_row_<id>` (core:ui), `heating_empty`, `heating_devices_and_model`, `heating_banner`, `heating_mode`, `heating_dial`, `heating_target`, `heating_unreachable`, `heating_boost`,
  `heating_minus`, `heating_plus`, `heating_foot`, `heating_dial_radiators` (`<key>` and `<id>` with `toTagId()`)
Koin: `heatingModule = module { factoryOf(::ObserveHeatingUseCase); factoryOf(::SetRoomTargetUseCase); factoryOf(::StepRoomTargetUseCase); factoryOf(::ToggleRoomBoostUseCase); viewModelOf(::HeatingViewModel) }`

## Class diagram (drawn from the contracts above; core types used by name are not drawn except the changed Radiator)
```mermaid
classDiagram
  direction LR
  class HeatingScreen { +HeatingScreen(onOpenDevicesAndModel, onLogInAgain, onBack) }
  class HeatingViewModel {
    +StateFlow~HeatingUiState~ state
    +Flow~HeatingEvent~ events
    +onAction(action)
  }
  class HeatingUiState { <<data class>> isLoading, rooms, isEmpty, openRoomKey, dial, dragValue, isTablet, isOffline, banner }
  class HeatingAction { <<sealed interface>> OnRoomClick, OnTargetDrag, OnTargetSet, OnTargetStepClick, OnBoostClick, OnDevicesAndModelClick, OnBackClick, OnBannerRetryClick, OnBannerLogInClick, OnLayoutChange }
  class HeatingEvent { <<sealed interface>> OpenDevicesAndModel, OpenLogInAgain, Back, ShowMessage }
  class HeatingRoomRowUi { <<data class>> key, name, mode, radiators }
  class RoomDialUi { <<data class>> key, name, mode, min, max, step, target, targetText, marks, isHeating, enabled, isUnreachable, canLower, canRaise, boost, boostEnabled, foot, radiators }
  class BoostUi { <<enum>> HIDDEN, OFF, ON }
  class DeviceRowUi { <<core:ui>> }
  class ObserveHeatingUseCase { +invoke() Flow~HeatingOverview~ }
  class SetRoomTargetUseCase { +invoke(roomKey, value) AppResult~Unit~ }
  class StepRoomTargetUseCase { +invoke(roomKey, direction) AppResult~Unit~ }
  class ToggleRoomBoostUseCase { +invoke(roomKey) AppResult~Unit~ }
  class HeatingOverview { <<data class>> rooms, unit, isStale }
  class HeatingRoom { <<data class>> key, roomId, name, radiators, target, range, isHeating, canBoost, isBoosting, isUnreachable, mode }
  class HeatingRadiator { <<data class>> deviceId, name, inModel, current, target, range, isHeating, supportsBoost, isBoosting, isUnreachable, isStale, isPending }
  class TargetRange { <<data class>> min, max, step }
  class HeatingMode { <<sealed interface>> Manual, Schedule(name), Holiday(returnDate) }
  class TargetRules { <<object>> NO_ROOM_KEY, range(radiator, unit), roomRange(ranges), snap(value, range), step(value, range, direction) }
  class Radiator { <<core:domain DeviceState, changed>> +supportsBoost }
  class HeatingRoute { <<Serializable object>> }
  HeatingScreen --> HeatingViewModel : onAction
  HeatingRoute ..> HeatingScreen : heatingGraph
  HeatingViewModel --> HeatingUiState : state
  HeatingViewModel --> HeatingEvent : events
  HeatingViewModel ..> HeatingAction
  HeatingViewModel --> ObserveHeatingUseCase
  HeatingViewModel --> SetRoomTargetUseCase
  HeatingViewModel --> StepRoomTargetUseCase
  HeatingViewModel --> ToggleRoomBoostUseCase
  HeatingViewModel ..> TargetRules : snap
  HeatingUiState --> HeatingRoomRowUi
  HeatingUiState --> RoomDialUi
  RoomDialUi --> BoostUi
  HeatingRoomRowUi --> DeviceRowUi
  RoomDialUi --> DeviceRowUi
  HeatingViewModel ..> HeatingRoomRowUi : toRowUi()
  HeatingViewModel ..> RoomDialUi : toDialUi()
  StepRoomTargetUseCase --> SetRoomTargetUseCase
  SetRoomTargetUseCase --> ObserveHeatingUseCase
  StepRoomTargetUseCase --> ObserveHeatingUseCase
  ToggleRoomBoostUseCase --> ObserveHeatingUseCase
  ObserveHeatingUseCase ..> HeatingOverview
  HeatingOverview --> HeatingRoom
  HeatingRoom --> HeatingRadiator
  HeatingRoom --> TargetRange
  HeatingRoom --> HeatingMode
  HeatingRadiator --> TargetRange
  ObserveHeatingUseCase ..> TargetRules
  ObserveHeatingUseCase ..> Radiator
```

## New-screen checklist (per screen, architecture section 07)
| Screen | 1 route | 2 composable<Route> in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|
| HeatingScreen | HeatingRoute | heatingGraph | onOpenDevicesAndModel, onLogInAgain, onBack | AppNavHost (T7; MenuEntry.HEATING) | heatingModule |

## Tasks
T0 Module and wiring (blocking, run first)   Files: settings.gradle.kts, feature/heating/build.gradle.kts, shared/build.gradle.kts, scripts/new-screen.sh heating, navigation/HeatingNavigation.kt, di/HeatingModule.kt, shared/.../AppNavHost.kt,
   shared/.../KoinInit.kt, every contract type as an empty shell. Done when: scripts/verify.sh quick passes and the menu's Heating entry opens an empty page.
T1 Core changes   depends: T0   parallel: T2, T3   Files: core:domain model/DeviceState.kt; core:data mapper/HaStateMapper.kt, mapper/DeviceCommandMapper.kt; core:network fake/FakeHomeStates.kt, fake/FakeHomeAssistantSocket.kt; their tests
   Covers: R-5.2, R-5.4, R-9.2, R-9.3 (data)   Tests (tier 2): HaStateMapperTest (preset_mode, preset_modes, no presets), DeviceCommandMapperTest (boost on, off with `none`, off with another preset), FakeHomeAssistantSocketTest (set_preset_mode answered)
T2 Domain   depends: T1   Files: domain/model/*.kt, domain/usecase/*.kt   Covers: R-2.1, R-2.2, R-2.5, R-4.1, R-6.1, R-6.2, R-8.1..R-8.3, R-9.1, R-10.1, R-10.2, R-11.1, R-12.1, R-13.1, R-14.1, R-15
   Tests (tier 1, real core use cases over Mokkery mocks of HomeRepository, DeviceStateRepository, SettingsRepository): ObserveHeatingUseCaseTest (grouping, order, no room, common target, mixed targets, heating, boost, unreachable, °F, new report),
   SetRoomTargetUseCaseTest (snap, clamp, °F to Celsius, every radiator, skips unavailable, first failure, unknown room), StepRoomTargetUseCaseTest (up, down, at max, no target), ToggleRoomBoostUseCaseTest (start, stop, none supported), TargetRulesTest
T3 Shared UI   depends: T0, ADR-3, AQ-1   parallel: T1, T2   Files: core:designsystem component/AppPanes.kt, theme/AppSizes (dial); core:ui device/DeviceRow.kt (divider), strings.xml   Tests (tier 6): AppPanesScreenshotTest, DeviceRowScreenshotTest (no divider)
T4 ViewModel   depends: T2   Files: presentation/model/*, presentation/heating/HeatingViewModel.kt, HeatingUiState.kt, HeatingAction.kt, HeatingEvent.kt   Covers: R-3.1..R-3.3, R-3.5, R-4.2..R-4.4, R-5.3, R-7.1..R-7.4, R-12.2, R-13.2, R-17.1
   Tests (tier 4, Turbine): HeatingViewModelTest, one per Action branch (drag sends nothing, set, step, boost, failed set and boost messages, back on phone and tablet, layout change opens the first room, banner retry and log in, devices and model),
   offline and back online, unreachable; HeatingUiMapperTest (rows, dial, °F text, mode texts, holiday date, messages)
T5 Components   depends: T3, T4   Files: presentation/heating/components/HeatingList.kt, RoomDial.kt, Dial.kt, Figure.kt, BoostButton.kt   Design: "A room's dial (phone)", "Heating (the list)"   Covers: R-3.2, R-3.3, R-5.1, R-8.4 (look)
   Tests: covered by T6's screenshots; the Dial's step semantics in HeatingContentTest
T6 Screen and Content   depends: T5   Files: presentation/heating/HeatingScreen.kt, HeatingContent.kt, composeResources/values/strings.xml   Design: all three screen sections, Variants
   Tests (tier 5): HeatingContentTest (room row and radiator row send OnRoomClick; plus, minus, Boost, set progress send their Actions; disabled offline and unreachable; no Boost when HIDDEN; empty state button sends OnDevicesAndModelClick)
   Tests (tier 6): HeatingScreenshotTest, one per entry of heating.visual.json (32), plus font scale 1.5 for list-content and dial-content
T7 Integration   depends: T2, T6   Files: shared/.../AppNavHost.kt (lambdas, MenuEntry.HEATING), shared/.../KoinInit.kt   Covers: R-1.1, R-1.2, R-12.2 (route)
   Tests (tier 7): HeatingNavigationTest (MenuEntry.HEATING reaches HeatingRoute, onOpenDevicesAndModel reaches DevicesAndModelRoute, onLogInAgain reaches SetupRoute(LOG_IN_AGAIN), onBack pops)
T8 Late: active mode (a heating task inside the automations unit)   depends: automations' core tasks (RadiatorSchedule, HolidayPause, their use cases)   Files: domain/usecase/ObserveHeatingUseCase.kt, HeatingModule.kt, their tests
   Covers: R-3.4, R-11.2, R-11.3, R-16.1   Tests (tier 1): ObserveHeatingUseCaseTest (schedule name, manual after a change, schedule back at its next change, holiday for every room, mixed schedules Manual); tier 6 dial-holiday already in T6

## End-to-end check (run on a device in build step B2, mock variant; connected with `example-token` as in ha-connection E7; menu entry by text, the foundation names no tag)
Mock data (core:network fake, invented, T1): living, bedroom and office radiators list `preset_modes` [none, boost]; the bathroom radiator lists none; the living radiator `hvac_action` heating; bedroom 20.0 step 0.5 (device-control E5); plus `climate.example_hall_radiator` "Hall radiator" (registry id `example_hall_radiator`, Hall area, not in the model).
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1, R-2.1, R-2.2 | as above | launch; tap id=house_menu; tap text=Heating --wait=1000 | id=heating_list; id=heating_room_bedroom; id=heating_room_living_room; id=device_row_bedroom_radiator |
| E2 | R-1.2 | as above | tap id=house_place_room_bedroom; tap id=house_menu | text=Heating |
| E3 | R-2.3, R-2.4, R-15.1, R-14.1 | as above | open Heating (E1) | id=device_row_living_radiator text=/Heating, now/; id=device_row_bedroom_radiator text=/20[.,]0/; text=/Not in the model yet/ |
| E4 | R-3.1, R-4.1, R-4.2, R-4.3 | bedroom 20.0 | E1; tap id=heating_room_bedroom; tap id=heating_plus --wait=1500 | id=heating_dial; id=heating_target text=/20[.,]5/; id=heating_mode text=Manually |
| E5 | R-5.2, R-9.1, R-9.2 | living boost | E1; tap id=heating_room_living_room; tap id=heating_boost --wait=1000; tap id=heating_boost --wait=1000 | after the first tap id=heating_boost selected=true; after the second selected=false |
| E6 | R-5.4 | bathroom no presets | E1; tap id=heating_room_bathroom | id=heating_dial; no id=heating_boost |
| E7 | R-6.1 | °F | tap id=house_menu; tap text=Settings; tap id=settings_units; tap text=°F; back; back; open Heating (E1) | id=device_row_bedroom_radiator text=/68/ |

## Coverage matrix
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-1.2 | T7 (the menu of shared, at every level) | 7 | E1, E2 |
| R-2.1, R-2.2, R-2.3, R-2.4 | T2, T4, T6 | 1, 4, 6 | E1, E3 |
| R-2.5, R-7.4 | T2, T4 | 1, 4 | - |
| R-3.1, R-3.2, R-3.3 | T4, T5, T6 | 4, 5, 6 | E4 |
| R-3.4, R-11.2, R-11.3 | T8 | 1 (dial-content, dial-manual in tier 6) | - |
| R-3.5 | T2, T4, T8 | 1, 4, 6 | E4 |
| R-4.1, R-10.1, R-10.2 | T2, T6 | 1, 5 | E4 |
| R-4.2, R-4.3 | T4 (DeviceStateRepository optimistic, then confirmed) | 4 | E4 |
| R-4.4, R-5.3 | T1, T4, T6 (dial-failed) | 2, 4, 6 | - |
| R-5.1, R-5.2, R-5.4, R-9.1, R-9.2 | T1, T2, T5, T6 | 1, 2, 5, 6 | E5, E6 |
| R-9.3 | T1, T2 | 1, 2 | - |
| R-6.1, R-6.2 | T2, T4, T6 (dial-fahrenheit) | 1, 4, 6 | E7 |
| R-7.1, R-7.2, R-7.3 | T4, T6 (list-offline, dial-offline) | 4, 5, 6 | - |
| R-8.1, R-8.2, R-8.3, R-8.4 | T2, T4, T6 (dial-several) | 1, 4, 6 | - (one radiator per room in the example home) |
| R-11.1 | T2 (only SetTargetTemperature is sent; the schedule runs in Home Assistant, automations plan) | 1 | - |
| R-12.1, R-12.2 | T2, T4, T6, T7 (list-empty) | 1, 4, 5, 6, 7 | - (the example home has radiators) |
| R-13.1, R-13.2 | T2, T4, T6 (list-unreachable, dial-unreachable) | 1, 4, 5, 6 | - |
| R-14.1, R-15.1, R-15.2 | T2, T4, T6 | 1, 4, 6 | E3 |
| R-16.1 | T8, T6 (dial-holiday) | 1, 6 | - |
| R-17.1 | T4, T6 (no viewer in the ViewModel or Content) | 4, 5 | - |

## Architecture questions
- AQ-1 [non-blocking]: ADR-1 draft amendment: `AppSizes` gains `dial: Dp` (304 dp, the design's missing `size-dial`). One user, but tokens live only in core:designsystem; no new component.
- AQ-2 [non-blocking]: ADR-3 (`AppPanes`) is drafted here for heating and rooms; if the rooms plan drafts the same component, the overview keeps one ADR and its parameters.
- AQ-3 [non-blocking, spec gap]: the dial's step in °F: HA's step converted and rounded to a whole degree, at least 1 (the design's 41–86 step 1). Values set in °F go to Celsius with `toCelsius`; Home Assistant applies its own precision.
- AQ-4 [non-blocking, spec gap]: a room with several radiators of different ranges uses the largest min, the smallest max and the largest step; different targets show no figure (design note 7.4) and minus and plus are disabled until a drag sets all.
- AQ-5 [non-blocking, spec gap]: a radiator without a room (not in the model, its area linked to no room) is listed in a last group; its title needs a word from the designer ("Other radiators" proposed).
- AQ-6 [non-blocking, spec gap]: several radiators with one Unavailable: the room's dial and Boost act on the reachable ones, the unreachable row says "Unreachable" (R-13.2 "for that radiator"); not drawn (design 7.9).
- AQ-7 [non-blocking]: heating uses ha-connection's full `ConnectionBanner` (retry and log in, graph takes onLogInAgain), while settings shows only the quiet banner (settings AQ-5); the design draws only "Not connected". The overview aligns.
- AQ-8 [non-blocking]: T8 proposes automations' core contracts (`RadiatorSchedule`, `HolidayPause`, `ObserveRadiatorSchedulesUseCase`, `ObserveHolidayPauseUseCase`); the automations plan owns and may rename them. Until T8 the mode is "Manually", which is true while no schedule exists.

## Review checklist (for the human)
- Do the contracts express the spec, and the diagram the contracts? Every layer present (data: none, as house-view), a mapper for every model pair, use cases between ViewModel and repository?
- Routing only through lambdas? Core growth: `DeviceState.Radiator.supportsBoost`, `DeviceRow.divider`, `AppPanes` (ADR-3), `AppSizes.dial` (AQ-1); everything else stays in the feature.
