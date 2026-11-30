# Plan: house-view
Spec: delivery/Phase_1_Spec/openspec/specs/house-view/spec.md (R-1 to R-21)   Design: delivery/Phase_2_Design/house-view_Approved.md
Depends on: _foundation (contracts of `_foundation_Draft.md`, ADR-1). Consumes later owners' core contracts in late tasks (see Build order).
Module: `feature/house-view/` = `:feature:house-view` (`kmp.feature`), package `com.twinhaus.feature.houseview`   Screens: 1 (`HouseScreen`: home, zone, room and device levels in one destination, so one WebView keeps the camera moves of R-2.2, R-4.3)
Core modules used: core:common, core:domain, core:ui, core:designsystem, core:houseviewer   Reload: WhileSubscribed(5_000) (all data are flows; the level lives in `_state` and survives)

## Build order of the tasks (foundation AQ-1, decided 2026-11-30)
- In house-view's own unit (2nd): T0 to T6. The house shows home, room and device levels with heads, rooms in the home panel, loading, error, menu, mic, banner.
- Late tasks, each dispatched as a house-view task inside the owner's build unit, right after the owner's core tasks: T7 after device-control (5th) core and AQ-1; T8 after quick-actions (10th);
  T9 after weather (11th); T10 after daylight (12th); T11 after zones (13th) and T7; T12 after scenes (14th) and T11; T13 after AQ-2 (renderer); T14 after assistant (16th). Until then: no action tiles, no room switch, no weather text, daylight 1 (day), no zones group, device level without its controls, no device close-up, no zone mark, mic tap goes nowhere.

## Files
Feature module `feature/house-view/src/commonMain/kotlin/com/twinhaus/feature/houseview/`:
- domain/model/HomeOverview.kt (HomeOverview, RoomOverview, LampLight; ZoneOverview in T11), domain/model/HouseOutline.kt (HouseOutline, PlanSegment, RoomShape)
- domain/usecase/ObserveHomeOverviewUseCase.kt, domain/usecase/ObserveHouseOutlineUseCase.kt
- data/: none. house-view has no DTO, entity, data source or repository of its own: every input comes from core:domain repositories through their use cases (section 03), and nothing is stored (R-1.2: never the last view)
- presentation/model/HomePanelUi.kt, HomePanelUiMapper.kt; PanelHeadUi.kt, PanelHeadUiMapper.kt; HousePlanUi.kt, HousePlanUiMapper.kt; LampLightMapper.kt; ViewerStateMapper.kt; ConnectionBannerMapper.kt; QuickActionTileUi.kt + QuickActionTileUiMapper.kt (T8)
- presentation/house/HouseScreen.kt, HouseContent.kt, HouseViewModel.kt, HouseUiState.kt (with HouseLevelUi, HouseViewerStatus), HouseAction.kt, HouseEvent.kt
- presentation/house/components/HousePlan.kt, HomePanel.kt, LevelPanelHead.kt, ZonePanel.kt (T11)
- navigation/HouseViewNavigation.kt (HouseRoute, houseViewGraph), di/HouseViewModule.kt, composeResources/values/strings.xml
Tests `feature/house-view/src/`: commonTest: ObserveHomeOverviewUseCaseTest, ObserveHouseOutlineUseCaseTest, HouseUiMapperTest, HouseViewModelTest, HouseFixtures (one HouseUiState per entry of house-view.visual.json); androidHostTest: HouseContentTest (UI), HouseScreenshotTest (screenshots)
Changes outside the feature module:
- core:domain `Home.kt`, `Room.kt`, new `PlanGeometry.kt` (Room.polygon, Home.view; rule of two: house-view HousePlan, rooms KeyPlan, zones ZonePlan all draw the manifest's room polygons under its camera, AQ-4)
- core:data `ManifestDto.kt`, `ManifestMapper.kt`, `HomeRepositoryImplTest.kt` (rooms[].polygon, camera.azimuth, camera.elevation, camera.home.target, camera.home.radius)
- core:ui `place/PlaceUi.kt`, `place/Place.kt`, `PlaceScreenshotTest.kt` (foundation OQ-1: Place in core:ui, planned by its first user)
- core:designsystem (ADR-1 draft amendment, AQ-3): `AppSheet` and `AppHouseScreen` gain `expanded: Boolean, onExpandedChange: (Boolean) -> Unit` (back closes a pulled sheet, R-4.4)
- gradle/libs.versions.toml: `org.jetbrains.androidx.navigationevent:navigationevent-compose` 1.1.0 (checked 2026-11-30; the version navigation-compose 2.10.0 already brings), used by HouseScreen for `NavigationBackHandler`
- settings.gradle.kts (include ":feature:house-view"), shared/build.gradle.kts, shared/.../navigation/AppNavHost.kt (houseViewGraph call; StartDestination.HOME and MenuEntry.HOME lead to HouseRoute),
  shared/.../di/KoinInit.kt (houseViewModule), androidApp/src/main/AndroidManifest.xml (MainActivity `android:configChanges="orientation|screenSize|screenLayout|smallestScreenSize"`, no orientation lock: R-10)
  Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/HouseViewNavigationTest.kt

## Contracts (signatures only; this section is the source of truth)
DTO: none (core:data `ManifestDto` gains `RoomDto.polygon: List<List<Double>>`, `CameraDto(azimuth: Double, elevation: Double, home: CameraPresetDto?)`, `CameraPresetDto(target: List<Double>, radius: Double)`)   Entity: none
core:domain (changed): `Room(id: String, name: String, areaId: String?, polygon: List<PlanPoint>)`; `Home(rooms: List<Room>, devices: List<Device>, view: PlanView?)`; `PlanPoint(x: Double, z: Double)` (glTF metres); `PlanView(azimuthDeg: Double, elevationDeg: Double, targetX: Double, targetZ: Double, radius: Double)`
Domain: `HomeOverview(rooms: List<RoomOverview>, zones: List<ZoneOverview> /* T11 */, lightsOn: Int, heatingRooms: Int, isStale: Boolean)`; `RoomOverview(roomId: String, name: String, lampLights: List<LampLight>, hasLamps: Boolean, isStale: Boolean)`;
  `LampLight(rgb: Int?, kelvin: Int?)` (a lamp that is on, in device order); `ZoneOverview(zoneId: String, name: String, roomIds: List<String>, roomNames: List<String>, lampLights: List<LampLight>)` (T11);
  `HouseOutline(outer: List<PlanPoint>, innerWalls: List<PlanSegment>, rooms: List<RoomShape>, view: PlanView)`; `PlanSegment(from: PlanPoint, to: PlanPoint)`; `RoomShape(roomId: String, polygon: List<PlanPoint>)`   Errors: none
Repository: none of its own (uses HomeRepository, DeviceStateRepository, ConnectionRepository, SettingsRepository through core:domain use cases)
Use cases: `ObserveHomeOverviewUseCase(observeHome: ObserveHomeUseCase, observeDeviceStates: ObserveDeviceStatesUseCase) { operator fun invoke(): Flow<HomeOverview> }` (rooms A to Z by name; lamps on per room; T11 adds
  `observeZones` and the zones without "Whole home", in creation order); `ObserveHouseOutlineUseCase(observeHome: ObserveHomeUseCase) { operator fun invoke(): Flow<HouseOutline?> }` (outer = outline of the union of
  the room polygons, innerWalls = edges two rooms share, door gaps left as the polygons leave them; null when no room has a polygon or `view` is missing)
Consumed from owner plans (provisional names; the owner's Contracts section wins, AQ-7; not part of this contract and not drawn): device-control: room/device content per AQ-1; quick-actions: `ObserveHomeQuickActionsUseCase(): Flow<List<QuickAction>>`,
  `RunQuickActionUseCase(actionId: String): AppResult<Unit>`, `SwitchRoomLightsUseCase(roomId: String, on: Boolean): AppResult<Unit>`; weather: `ObserveCurrentWeatherUseCase(): Flow<CurrentWeather?>` and core:ui `NowUi`, `Now` (`NowHead` left the design 2026-11-30);
  daylight: `ObserveDaylightUseCase(): Flow<Float>`; zones: `Zone`, `ObserveZonesUseCase(): Flow<List<Zone>>`; scenes: `ObserveScenesUseCase(ownerId: String)`, `ApplySceneUseCase(sceneId: String): AppResult<Unit>`, core:ui `SceneTileUi`, `SceneTile`;
  assistant: the voice route. ha-connection (`ha-connection_Draft.md`, used as written): `ConnectionStatus.CERTIFICATE_CHANGED`, `ConnectionBanner(banner, onRetry, onLogIn, over)`, the `onLogInAgain` lambda of every graph with the banner, `SetupRoute(SetupMode.LOG_IN_AGAIN)`; the certificate dialog is routed by `shared` from `AppUiState.certificateChanged`, not by this graph.
core:ui (added): `PlaceUi(id: String, name: String, lights: List<Color>, switchOn: Boolean?, opens: Boolean, isStale: Boolean)` (`switchOn` null = no switch; `opens` = chevron, a zone); `@Composable fun Place(place: PlaceUi, onClick: () -> Unit,
  onSwitchChange: (Boolean) -> Unit, modifier: Modifier = Modifier)`
UI model: `HomePanelUi(summary: UiText, rooms: List<PlaceUi>, zones: List<PlaceUi> /* T11 */, actions: List<QuickActionTileUi> /* T8 */)`; `PanelHeadUi(title: String, caption: String?, lights: List<Color>)`;
  `HousePlanUi(outer: List<Offset>, innerWalls: List<Pair<Offset, Offset>>, rooms: List<List<Offset>>)` (projected with the view's azimuth and elevation, normalised to a unit box; HousePlan fits it into the free area);
  `QuickActionTileUi(id: String, label: UiText, icon: AppIcons, state: AppActionTileState)` (T8). Mappers: `HomeOverview.toUi(isOffline: Boolean): HomePanelUi`, `RoomOverview.toUi(isOffline: Boolean): PlaceUi`, `ZoneOverview.toUi(): PlaceUi` (T11),
  `Room.toHeadUi(lights: List<Color>): PanelHeadUi`, `Device.toHeadUi(roomName: String?): PanelHeadUi`, `HouseOutline.toUi(): HousePlanUi`, `LampLight.toColor(): Color` (rgb, else the kelvin colour of the viewer's light model),
  `DeviceStatus.toViewerState(): ViewerDeviceState?` (null for Unavailable), `ConnectionStatus.toBannerUi(): ConnectionBannerUi` (CERTIFICATE_CHANGED and RETRY_STOPPED give RETRY, as ha-connection maps it)
UiState: data class `HouseUiState(level: HouseLevelUi = HouseLevelUi.Home, viewer: HouseViewerStatus = HouseViewerStatus.LOADING, viewerAttempt: Int = 0, plan: HousePlanUi? = null, homePanel: HomePanelUi? = null,
  head: PanelHeadUi? = null, focusedRoomId: String? = null, viewerStates: Map<String, ViewerDeviceState> = emptyMap(), freeArea: ViewerPadding? = null, showReset: Boolean = false, showMic: Boolean = false,
  isOffline: Boolean = false, banner: ConnectionBannerUi = ConnectionBannerUi.NONE, sheetExpanded: Boolean = false, canGoBack: Boolean = false, weather: NowUi? = null /* T9 */, weatherVisible: Boolean = false /* T9 */,
  daylight: Float = 1f /* T10 */, night: Boolean = false /* T10 */, zoneScenes: List<SceneTileUi> = emptyList() /* T12 */, markedRoomIds: List<String> = emptyList() /* T13 */)`;
  `sealed interface HouseLevelUi { data object Home; data class Zone(zoneId: String) /* T11 */; data class Room(roomId: String); data class Device(deviceId: String, roomId: String) }`; `enum class HouseViewerStatus { LOADING, SHOWN, FAILED }`
Level rules (HouseViewModel, the spec's tap rules): Home: room or device tap in the model, Place room -> Room (R-2.1, R-2.3, R-17.1); ground -> Home (R-5.3); back -> collapse a pulled sheet, else `canGoBack` false and the system leaves the app (R-4.4, R-4.5).
  Room(r): other room -> Room (R-2.4); open room (`wasFocused`) -> Home (R-2.5, R-2.6); device tap or panel device -> Device (R-3.1, R-3.2); ground, close, back -> Home (R-5.2, R-4.2).
  Device(d, r): other device of r -> Device (R-14.1); other room -> Room (R-14.2); open room -> Home (R-14.3); ground, close, back -> Room(r) (R-5.1, R-4.1). Zone(z) (T11): room tap -> Room; ground, close, back -> Home (R-18.5, R-18.6).
  Reset at any level -> Home + `ResetCamera` (R-7). `focusedRoomId` = the level's room, null at Home and Zone (R-18.4). Viewer `Error` before `Ready` -> FAILED (R-9.1); after `Ready` it is ignored (the bridge restores the picture itself).
  `showReset` = last CameraChanged `isDefault` is false (design decision 11.5); the camera is never restored at start (R-1.2). `showMic` = AppSettings.assistantEnabled (R-12).
  `weatherVisible` (T9) = level is Home: false at Zone, Room and Device, true again back at Home (R-21.4 to R-21.7); Now sits top left over the house on phone and tablet, never in the panel (R-11.6, R-21.2, R-21.3).
  HomePanel order (R-20): rooms A to Z first, then the zones at the bottom in creation order (T11).
Action: `sealed interface HouseAction { OnHouseRoomTap(roomId: String, wasFocused: Boolean); OnHouseDeviceTap(deviceId: String, roomId: String?); data object OnHouseBackgroundTap; OnCameraMoved(isDefault: Boolean, view: ViewerView);
  data object OnHouseReady; data object OnHouseFailed; OnRoomPlaceClick(roomId: String); OnPanelDeviceClick(deviceId: String) /* T7 */; data object OnPanelCloseClick; data object OnBack; data object OnResetClick;
  data object OnRetryHouseClick; data object OnBannerRetryClick; data object OnBannerLogInClick; OnSheetExpandedChange(expanded: Boolean); OnFreeAreaChange(padding: ViewerPadding); data object OnMenuClick; data object OnMicClick;
  OnRoomSwitchToggle(roomId: String, on: Boolean) /* T8 */; OnQuickActionClick(actionId: String) /* T8 */; data object OnWeatherClick /* T9 */; OnZonePlaceClick(zoneId: String) /* T11 */; OnSceneClick(sceneId: String) /* T12 */ }`
Event: `sealed interface HouseEvent { data object OpenMenu; data object OpenForecast /* T9 */; OpenVoice(roomId: String?, deviceId: String?); data object OpenLogInAgain; data object ResetCamera; ShowMessage(text: UiText) }`
ViewModel: `HouseViewModel(observeHomeOverview: ObserveHomeOverviewUseCase, observeHouseOutline: ObserveHouseOutlineUseCase, observeHome: ObserveHomeUseCase, observeDeviceStates: ObserveDeviceStatesUseCase,
  observeConnectionStatus: ObserveConnectionStatusUseCase, retryConnection: RetryConnectionUseCase, observeAppSettings: ObserveAppSettingsUseCase) : ViewModel { val state: StateFlow<HouseUiState>; val events: Flow<HouseEvent>;
  fun onAction(action: HouseAction) }` (late tasks add the owners' use cases to the constructor)
Screen: `@Composable fun HouseScreen(onOpenMenu: () -> Unit, onOpenForecast: () -> Unit, onOpenVoice: (roomId: String?, deviceId: String?) -> Unit, onLogInAgain: () -> Unit)`: `koinViewModel()`; inside `key(state.viewerAttempt)`
  `rememberHouseViewerController(HouseViewerConfig(canvas day, canvas night as hex))`; viewer events -> Actions; on state: `focusRoom(focusedRoomId)`, `setDeviceStates(viewerStates)`, `setPadding(freeArea)`, `setDaylight(daylight)`;
  `ResetCamera` -> `resetCamera()`; `NavigationBackHandler(rememberNavigationEventState(NavigationEventInfo.None), isBackEnabled = state.canGoBack, onBackCompleted = { onAction(OnBack) })`
Content: `@Composable fun HouseContent(state: HouseUiState, onAction: (HouseAction) -> Unit, house: @Composable () -> Unit, modifier: Modifier = Modifier)` on `AppHouseScreen(left = Menu, ...)`, inside `AppGround(night)`;
  components `HousePlan(plan: HousePlanUi, failed: Boolean, modifier: Modifier)` (steps 0 to 4 of the design, takes no taps), `HomePanel(panel: HomePanelUi, isOffline: Boolean, onAction: (HouseAction) -> Unit)`,
  `LevelPanelHead(head: PanelHeadUi, onClose: () -> Unit)`, `ZonePanel(head: PanelHeadUi, scenes: List<SceneTileUi>, onAction: (HouseAction) -> Unit)` (T11)
Routes: `@Serializable data object HouseRoute`
Graph: `fun NavGraphBuilder.houseViewGraph(onOpenMenu: () -> Unit, onOpenForecast: () -> Unit, onOpenVoice: (roomId: String?, deviceId: String?) -> Unit, onLogInAgain: () -> Unit)`. shared: onOpenMenu -> navigate(MenuRoute);
  onLogInAgain -> SetupRoute(LOG_IN_AGAIN) (ha-connection plan); onOpenForecast -> weather's forecast route (T9; until then `{}`); onOpenVoice -> assistant's voice route (T14; until then `{}`).
Test tags: `house_viewer`, `house_loading`, `house_plan`, `house_error_retry`, `house_menu`, `house_reset`, `house_mic`, `house_sheet`, `house_panel`, `house_head`, `house_head_close`, `house_place_room_<roomId>`,
  `house_place_switch_<roomId>` (T8), `house_action_<actionId>` (T8), `house_weather` (T9), `house_place_zone_<zoneId>` (T11), `house_scene_<sceneId>` (T12)
Koin: `val houseViewModule = module { factoryOf(::ObserveHomeOverviewUseCase); factoryOf(::ObserveHouseOutlineUseCase); viewModelOf(::HouseViewModel) }`

## Class diagram (drawn from the contracts above; foundation types used by name are not drawn: ObserveHomeUseCase, ObserveDeviceStatesUseCase, ObserveConnectionStatusUseCase, RetryConnectionUseCase, ObserveAppSettingsUseCase, ViewerDeviceState, ViewerView, ViewerPadding, ConnectionBannerUi, UiText)
```mermaid
classDiagram
  direction LR
  HouseScreen : +HouseScreen(onOpenMenu, onOpenForecast, onOpenVoice, onLogInAgain)
  HouseContent : +HouseContent(state, onAction, house, modifier)
  HouseViewModel : +state StateFlow~HouseUiState~, events Flow~HouseEvent~, onAction(action)
  HouseUiState : <<data class>> level, viewer, viewerAttempt, plan, homePanel, head, focusedRoomId, viewerStates, freeArea, showReset, showMic, isOffline, banner, sheetExpanded, canGoBack, weather, weatherVisible, daylight, night, zoneScenes, markedRoomIds
  HouseLevelUi : <<sealed>> Home, Zone(zoneId), Room(roomId), Device(deviceId, roomId)
  HouseViewerStatus : <<enum>> LOADING, SHOWN, FAILED
  HouseAction : <<sealed>> OnHouseRoomTap, OnHouseDeviceTap, OnHouseBackgroundTap, OnCameraMoved, OnHouseReady, OnHouseFailed, OnRoomPlaceClick, OnPanelDeviceClick, OnPanelCloseClick, OnBack, OnResetClick, OnRetryHouseClick, OnBannerRetryClick, OnBannerLogInClick, OnSheetExpandedChange, OnFreeAreaChange, OnMenuClick, OnMicClick, OnRoomSwitchToggle, OnQuickActionClick, OnWeatherClick, OnZonePlaceClick, OnSceneClick
  HouseEvent : <<sealed>> OpenMenu, OpenForecast, OpenVoice(roomId, deviceId), OpenLogInAgain, ResetCamera, ShowMessage(text)
  HomePanelUi : <<data class>> summary, rooms, zones, actions
  PanelHeadUi : <<data class>> title, caption, lights
  HousePlanUi : <<data class>> outer, innerWalls, rooms
  QuickActionTileUi : <<data class>> id, label, icon, state
  PlaceUi : <<core:ui>> id, name, lights, switchOn, opens, isStale
  ObserveHomeOverviewUseCase : +invoke() Flow~HomeOverview~
  ObserveHouseOutlineUseCase : +invoke() Flow~HouseOutline?~
  HomeOverview : <<data class>> rooms, zones, lightsOn, heatingRooms, isStale
  RoomOverview : <<data class>> roomId, name, lampLights, hasLamps, isStale
  ZoneOverview : <<data class>> zoneId, name, roomIds, roomNames, lampLights
  LampLight : <<data class>> rgb, kelvin
  HouseOutline : <<data class>> outer, innerWalls, rooms, view
  PlanSegment : <<data class>> from, to
  RoomShape : <<data class>> roomId, polygon
  PlanPoint : <<core:domain>> x, z
  PlanView : <<core:domain>> azimuthDeg, elevationDeg, targetX, targetZ, radius
  HouseRoute : <<Serializable object>>
  HouseScreen --> HouseViewModel : onAction
  HouseScreen --> HouseContent
  HouseViewModel --> HouseUiState : state
  HouseViewModel --> HouseEvent : events
  HouseUiState --> HouseLevelUi
  HouseUiState --> HouseViewerStatus
  HouseUiState --> HomePanelUi
  HouseUiState --> PanelHeadUi
  HouseUiState --> HousePlanUi
  HomePanelUi --> PlaceUi
  HomePanelUi --> QuickActionTileUi
  HouseViewModel --> ObserveHomeOverviewUseCase
  HouseViewModel --> ObserveHouseOutlineUseCase
  ObserveHomeOverviewUseCase ..> HomeOverview
  HomeOverview --> RoomOverview
  HomeOverview --> ZoneOverview
  RoomOverview --> LampLight
  ObserveHouseOutlineUseCase ..> HouseOutline
  HouseOutline --> PlanSegment
  HouseOutline --> RoomShape
  HouseOutline --> PlanView
  RoomShape --> PlanPoint
  HouseViewModel ..> HomePanelUi : toUi()
  HouseViewModel ..> HousePlanUi : toUi()
```

## New-screen checklist (architecture section 07)
| Screen | 1 route | 2 composable<Route> in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|
| HouseScreen | HouseRoute | houseViewGraph | onOpenMenu, onOpenForecast, onOpenVoice, onLogInAgain | AppNavHost (T6) | houseViewModule |

## Tasks
T0 Module and wiring (blocking, run first)   Files: feature/house-view/build.gradle.kts, settings.gradle.kts, shared/build.gradle.kts, gradle/libs.versions.toml, scripts/new-screen.sh output for HouseScreen, every contract type as
   an empty shell, navigation/HouseViewNavigation.kt, di/HouseViewModule.kt, AppNavHost and KoinInit entries. Done when: scripts/verify.sh quick passes and the app starts on an empty HouseScreen.
T1a core:domain and core:data geometry   depends: T0   parallel: T1b, T1c   Files: core:domain Home.kt, Room.kt, PlanGeometry.kt; core:data ManifestDto.kt, ManifestMapper.kt   Covers: R-8.1 (input)   Tests (tier 2): HomeRepositoryImplTest (polygon and view mapped, missing camera gives view null)
T1b core:ui Place   depends: T0   Files: core/ui/.../place/PlaceUi.kt, Place.kt   Covers: R-19.1, R-19.4   Tests (tier 6): PlaceScreenshotTest (unlit, lit, stale, switch on, chevron)
T1c ADR-1 sheet parameter   depends: T0, AQ-3   Files: core/designsystem/.../component/AppSheet.kt, AppHouseScreen.kt and their ScreenshotTests   Covers: R-4.4, R-11.2
T2 Domain   depends: T1a   Files: domain/model/*, domain/usecase/*   Covers: R-16.1, R-19.2, R-20.3, R-8.1   Tests (tier 1): ObserveHomeOverviewUseCaseTest (A to Z, lamps on per room, counts, stale), ObserveHouseOutlineUseCaseTest (outer, shared walls, null cases)
T3 ViewModel   depends: T2   Files: presentation/house/HouseViewModel.kt, HouseUiState.kt, HouseAction.kt, HouseEvent.kt; presentation/model/* (all T0-T6 mappers)   Covers: every level rule above, R-1, R-2.1..R-2.6, R-3.1, R-3.5, R-4.1, R-4.2,
   R-4.4, R-4.5, R-5, R-7, R-8.2, R-8.3, R-9.1, R-9.2, R-9.4, R-10.3, R-12, R-13, R-14   Tests (tier 4): HouseViewModelTest, one test per Action branch and per level rule; HouseUiMapperTest (summary, tint, projection, viewer state)
T4 Content and components   depends: T3, T1b, T1c   Files: HouseContent.kt, components/HousePlan.kt, HomePanel.kt, LevelPanelHead.kt, strings.xml   Design: Home level, Room level, Device level, Loading animation, Error screen, Menu
   Covers: R-8.1, R-9.1, R-9.3, R-11.1..R-11.5, R-12.4, R-13, R-16.1, R-17.1   Tests (tier 5): HouseContentTest (each state, each tap sends its Action); (tier 6): HouseScreenshotTest per entry of house-view.visual.json
   (house slot empty on `canvas`), plus font scale 1.5 for home-rest and room-rest
T5 Screen   depends: T4   Files: HouseScreen.kt   Covers: R-2.2, R-4.3, R-6.1..R-6.10, R-10.1, R-10.2 (controller calls, back handler; the gestures are the viewer's, `rotate=1`, never `setRotationEnabled(false)`)   Tests: E2E rows E1 to E7
T6 Integration   depends: T5   Files: shared/.../AppNavHost.kt, KoinInit.kt, androidApp/src/main/AndroidManifest.xml   Tests (tier 7): HouseViewNavigationTest (HouseRoute is HOME's destination, onOpenMenu opens MenuRoute, onLogInAgain reaches SetupRoute(LOG_IN_AGAIN))
T7 Room and device content   depends: device-control core tasks, AQ-1   Files: HomePanel/LevelPanelHead callers in HouseContent.kt, HouseViewModel.kt, HouseUiState.kt, HouseAction.kt (OnPanelDeviceClick)   Covers: R-3.2   Tests (tier 4, 5): per new Action; screenshots room-*, device-*
T8 Quick actions   depends: quick-actions core tasks, AQ-6   Files: QuickActionTileUi.kt, QuickActionTileUiMapper.kt, HomePanel.kt, HouseViewModel.kt, HouseAction.kt   Covers: R-19.3   Tests (tier 4): OnRoomSwitchToggle, OnQuickActionClick, failure -> ShowMessage; (tier 5)
T9 Weather   depends: weather core tasks   Files: HouseContent.kt, HouseViewModel.kt, HouseEvent.kt, AppNavHost.kt (onOpenForecast)   Design: Home level (Now on the ground top left, phone and tablet; no NowHead)
   Covers: R-11.6, R-21.1, R-21.2, R-21.3, R-21.4, R-21.5, R-21.7   Tests (tier 4): OnWeatherClick -> OpenForecast; `weatherVisible` false at Room and Device, true again at Home; (tier 5): Now top left on phone and tablet, no weather inside the panel;
   (tier 6): `home-rest*-tablet` entries; (tier 7): onOpenForecast reaches the forecast route
T10 Daylight   depends: daylight core tasks   Files: HouseViewModel.kt, HouseScreen.kt (`setDaylight`), HouseContent.kt (`AppGround(night)`)   Covers: daylight's own ids (its plan)   Tests (tier 4): daylight and night follow the use case
T11 Zones   depends: zones core tasks, T7   Files: domain (ZoneOverview, observeZones), ZonePanel.kt, HomePanel.kt, HouseViewModel.kt, HouseUiState.kt   Covers: R-15.1..R-15.3, R-18.2, R-18.4..R-18.6, R-20.1, R-20.2, R-21.6
   Tests (tier 1): zone order and Whole home left out; (tier 4): OnZonePlaceClick, back and ground from Zone, `weatherVisible` false at Zone and true again at Home (R-21.6); (tier 5): HomePanel lists the rooms, then the zones at the bottom (R-20.1); (tier 6): zone-*, home-pulled* and home-nozones-night
T12 Zone scenes   depends: scenes core tasks, T11   Files: ZonePanel.kt, HouseViewModel.kt   Covers: R-18.1   Tests (tier 4): OnSceneClick applies, failure -> ShowMessage; (tier 5)
T13 Viewer bridge additions   depends: AQ-2 (renderer), foundation F6 extended by one controller function per new bridge call   Files: HouseViewModel.kt, HouseScreen.kt   Covers: R-3.3, R-3.4, R-18.3   Tests (tier 4); viewer checks in the renderer
T14 Voice   depends: assistant plan   Files: shared/.../AppNavHost.kt (onOpenVoice)   Covers: R-12 (destination)   Tests (tier 7): onOpenVoice reaches the voice route with roomId and deviceId

## Viewer bridge gaps (bridge 1.6 has none of these; `../3d-house-renderer/` is outside the app: AQ-2)
| Gap | Needed by | What the app does until the bridge has it | When it exists |
|---|---|---|---|
| Device close-up | house-view R-3.3, R-3.4; device-linking | Device level keeps the room's framing (`focusRoom(roomId)`); no zoom is faked with `setView` | core:houseviewer gets one function for the call (section 14); T13 sends it on entering and leaving Device |
| Mark a zone's or several rooms, camera still | house-view R-18.3; zones; device-control and vacuum "Pick rooms" | No mark; the camera stays home (`focusRoom(null)`); nothing native is drawn over the model | T13 sends the zone's roomIds (`markedRoomIds`), clears them on leaving Zone |
| Frame the whole house (with marks) | device-control, vacuum | not needed here: `focusRoom(null)` and `resetCamera()` give the home framing | owners' plans |
| Ring for "this device"; placed marker and a tap on a spot | device-linking | not used by house-view | device-linking's plan |
No gap is worked around natively (for example drawing over `getScreenPosition`): text and controls are native, marks on the model are the viewer's.

## End-to-end check (device, build step B2, mock variant, example home; T7, T8, T9, T11 and T12 add their rows (with the owners' tags) when they are built)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1, R-11.4 | example home, fake HA connected | launch --wait=8000 | id=house_panel with text=Home; id=house_viewer; no id=house_loading |
| E2 | R-8.1 | same | launch; capture at once | id=house_loading or id=house_plan shown |
| E3 | R-11.2, R-16.1, R-20.3 (R-20.1 once T11 is built) | same | scroll id=house_sheet up --wait=1000 | text=Bathroom, Bedroom, Hall, Living room + kitchen, Office, in this order; after T11 any id=house_place_zone_* below Office |
| E4 | R-17.1, R-4.2 | same | tap id=house_place_room_bedroom --wait=1500; then tap id=house_head_close --wait=1500 | id=house_head text=Bedroom; then text=Home in id=house_panel |
| E5 | R-2.1 | same | tap id=house_viewer --wait=1500 (centre of the house) | id=house_head shows one room of the example home |
| E6 | R-13.1, R-13.2 | same | tap id=house_menu; (again after E4's first step) | text=Settings (menu footer) both times |
| E7 | R-12.4 | assistant off (default) | launch --wait=8000 | no id=house_mic |

## Coverage matrix (every scenario id; viewer check = `../3d-house-renderer/tools/check_gestures.py`, section 14)
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-1.2 | T3, T6 | 4 (start at Home, no camera restore), 7 | E1 |
| R-2.1, R-2.3, R-2.4, R-2.5, R-2.6 | T3 | 4 (R-2.6 through the viewer's tap rule, AQ-5) | E5 |
| R-2.2, R-4.3, R-6.1, R-6.2, R-6.3, R-6.4, R-6.5, R-6.6, R-6.7, R-6.8, R-6.9, R-6.10 | T5 | viewer check, manual; 4 (no rotation setting, R-6.10) | - |
| R-3.1, R-3.5, R-14.1, R-14.2, R-14.3, R-5.1, R-5.2, R-5.3 | T3 | 4 | - |
| R-3.2 | T7 | 4, 5 | (T7) |
| R-3.3, R-3.4, R-18.3 | T13 | 4, viewer check, manual | - |
| R-4.1, R-4.2, R-4.4, R-4.5, R-7.1, R-7.2, R-7.3, R-17.1 | T3, T4, T1c | 4, 5 | E4 |
| R-8.1, R-8.2, R-8.3, R-9.1, R-9.2, R-9.3, R-9.4 | T2, T3, T4 | 1, 4, 5, 6 (loading-*, error-*) | E2 |
| R-10.1, R-10.2, R-10.3 | T3, T5, T6 | 4 (level kept), manual rotation | - |
| R-11.1, R-11.2, R-11.3, R-11.4, R-11.5, R-16.1, R-20.3 | T1c, T2, T4 | 1, 5, 6 | E1, E3 |
| R-12.1, R-12.2, R-12.3, R-12.4, R-13.1, R-13.2, R-13.3 | T3, T4, T6, T14 | 4, 5, 6 (home-micoff), 7 | E6, E7 |
| R-15.1, R-15.2, R-15.3, R-18.2, R-18.4, R-18.5, R-18.6, R-20.1, R-20.2 | T11 | 1, 4, 5, 6 | (T11) |
| R-18.1 | T12 | 4, 5 | (T12) |
| R-19.1, R-19.2, R-19.4 | T1b, T2, T3 | 1, 4, 6 | - |
| R-19.3 | T8 | 4, 5 | (T8) |
| R-11.6, R-21.1, R-21.2, R-21.3, R-21.4, R-21.5, R-21.7 | T9 | 4, 5, 6, 7 | (T9; weather E5 for R-21.4, R-21.7) |
| R-21.6 | T11 | 4 | (T11) |

## Architecture questions
- AQ-1 [blocking] (T7, and R-18.2 of T11): the room and device levels show device-control's content (its R-1 to R-25) inside house-view's frame, and both designs name a local RoomPanel. Foundation OQ-1 keeps RadiatorPanel, SpeakerPanel, VacuumPanel and
  DeviceControl in device-control, but house-view's device level is a second user, so they cannot stay there (MOD-01). Recommendation: device-control's plan puts its panels and DeviceList, DeviceRow, LampTile, LampPanel with their UI models in core:ui and its
  operations in core:domain use cases; T7 shows them and maps their callbacks to HouseActions. A composable slot passed from `shared` through the graph is not in section 07 and is not proposed.
- AQ-2 [blocking] (T13: R-3.3, R-3.4, R-18.3): the bridge gaps above are renderer work outside this app. Who changes `../3d-house-renderer/` and publishes the next bridge version? Until then the app behaves as the gap table says.
- AQ-3 [non-blocking]: ADR-1 draft amendments: `AppSheet`/`AppHouseScreen` get `expanded` and `onExpandedChange` (R-4.4 needs the state in the ViewModel); a reduced-motion signal in `AppMotion` for HousePlan and the cross-fades (foundation spec 7).
- AQ-4 [non-blocking]: core:domain grows by `Room.polygon`, `Home.view`, `PlanPoint`, `PlanView` (rule of two: house-view, rooms, zones). The manifest has no front door: the outer wall is drawn from the outline's first point, not "from the front door".
- AQ-5 [non-blocking]: R-2.6 follows from the viewer's tap rule (not zoomed, a tap acts at once, so the first tap on the open room goes home); the second tap then lands at home level and may open a room. Checked on the device; a renderer change if it does.
- AQ-6 [blocking] (T8 only): spec gap 11.12, the switch of a room without a lamp (hidden or disabled) is not specified; `PlaceUi.switchOn = null` is ready for either answer.
- AQ-7 [non-blocking]: the consumed names of zones, scenes, quick-actions, weather, daylight and assistant are provisional (ha-connection's are taken from its draft); the overview reconciles them before the late tasks run.

## Review checklist (for the human)
- Contracts express the spec, diagram matches them? "No data layer" (no own source, nothing stored) acceptable? Mappers per model pair, use cases only, routing only through lambdas? - Core growth: Room.polygon/Home.view (rule of two), Place in core:ui (foundation OQ-1), ADR-1 sheet parameter (AQ-3). Late-task order against the owners' units.
