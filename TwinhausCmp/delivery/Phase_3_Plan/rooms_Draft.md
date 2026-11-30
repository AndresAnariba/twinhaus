# Plan: rooms
Spec: delivery/Phase_1_Spec/openspec/specs/rooms/spec.md (R-1 to R-26, 52 scenarios)   Design: delivery/Phase_2_Design/rooms_Approved.md (`rooms.visual.json`, 23 boards, light and dark)
Depends on: _foundation, ha-connection (`ConnectionStatus.CERTIFICATE_CHANGED`, `ConnectionBanner(banner, onRetry, onLogIn, over)`, `onLogInAgain`, `SetupRoute(LOG_IN_AGAIN)`), house-view (`HouseRoute`, `HouseViewModel`, `HouseLevelUi`, `PlanPoint`, `PlanView`, `Room.polygon`, `Home.view`), settings (`TemperatureUnit.fromCelsius`),
  device-linking (`Room.name`/`modelName`, `Device.name`/`inModel`, `entityDeviceId`, `DevicesAndModelRoute`, `onRenameRoom`), device-control (`RoomDevices`, `DeviceItem`, `DeviceDetail`, its 18 use cases, core:ui `device/` UI models and composables, `toTagId`) (Contracts sections). scenes (built 14th): provisional names, T8 (AQ-5). Built 7th.
Module: `feature/rooms/` = `:feature:rooms` (`kmp.feature`), package `com.twinhaus.feature.rooms`   Screens: 3 (Rooms, Room, RenameRoom)
Core modules used: core:common, core:domain, core:network, core:ui, core:designsystem   Reload: Rooms and Room `WhileSubscribed(5_000)` (flows only); RenameRoom `Lazily` (a name being edited)
Core types added: none. Checked 2026-11-30 (home-assistant/core `dev`): `config/area_registry/list` (`area_id`, `name`), `config/area_registry/update` (`area_id`, `name`; `require_admin`), area names unique after `normalize_name` (`casefold()`, spaces removed; a clash raises "already in use").

## Files
Feature module `feature/rooms/src/commonMain/kotlin/com/twinhaus/feature/rooms/`:
- domain/model/RoomsOverview.kt (RoomsOverview, RoomSummary, RoomLight, PlanOutline, RoomOutline), RoomPage.kt (RoomPage, RenameAccess, `renameAccessOf`), RoomRename.kt (RoomRename, RoomNameOutcome, `normalizeAreaName`), Area.kt; domain/repository/AreaRepository.kt
- domain/usecase/ObserveRoomsUseCase.kt, ObserveRoomPageUseCase.kt, ObserveRoomRenameUseCase.kt, SaveRoomNameUseCase.kt; data/remote/AreaRemoteDataSource.kt, data/remote/dto/AreaDto.kt, data/mapper/AreaMapper.kt, data/repository/AreaRepositoryImpl.kt
- presentation/model/RoomRowUi.kt + RoomRowUiMapper.kt, KeyPlanUi.kt + KeyPlanUiMapper.kt, RenameRowUi.kt + RenameRowUiMapper.kt, RenameMessageUi.kt + RenameMessageUiMapper.kt, RoomDeviceUiMapper.kt (core:ui device models), ConnectionBannerMapper.kt, SceneTileUiMapper.kt (T8)
- presentation/rooms/RoomsScreen.kt, RoomsContent.kt, RoomsViewModel.kt, RoomsUiState.kt, RoomsAction.kt, RoomsEvent.kt, components/KeyPlan.kt, components/RoomList.kt;
  presentation/room/RoomScreen.kt, RoomContent.kt, RoomViewModel.kt, RoomUiState.kt, RoomAction.kt, RoomEvent.kt, components/RoomBody.kt, components/RoomScenes.kt, components/DeviceSheet.kt;
  presentation/rename/RenameRoomScreen.kt, RenameRoomContent.kt, RenameRoomViewModel.kt, RenameRoomUiState.kt, RenameRoomAction.kt, RenameRoomEvent.kt, components/RenameForm.kt; presentation/panes/RoomPanes.kt (T6, AQ-1); navigation/RoomsNavigation.kt; di/RoomsModule.kt; composeResources/values/strings.xml
Tests `feature/rooms/src/`: commonTest: ObserveRoomsUseCaseTest, ObserveRoomPageUseCaseTest, ObserveRoomRenameUseCaseTest, SaveRoomNameUseCaseTest, AreaRepositoryImplTest, RoomsUiMapperTest, RoomsViewModelTest, RoomViewModelTest, RenameRoomViewModelTest, RoomsFixtures (one UiState per `rooms.visual.json` entry); androidHostTest: RoomsContentTest, RoomContentTest, RenameRoomContentTest (UI); RoomsScreenshotTest, RoomScreenshotTest, RenameRoomScreenshotTest (screenshots)
Core modules (only what this feature adds): core:network `fake/FakeHomeAssistantSocket.kt` + `FakeHomeAssistantSocketTest` (mock only, invented: answers `config/area_registry/list` if device-linking's fake does not yet, and `config/area_registry/update`, which renames and emits `area_registry_updated`; the name "Rejected room" is refused with an error; `office` linked to the area "Office", `hall` to "Hall")
Changes outside the feature module: settings.gradle.kts (include ":feature:rooms"), shared/build.gradle.kts, shared/.../navigation/AppNavHost.kt (roomsGraph call, MenuEntry.ROOMS -> RoomsRoute, device-linking's onRenameRoom -> RenameRoomRoute), shared/.../di/KoinInit.kt (roomsModule)
- house-view hv-T16 (run in this unit, AQ-2): navigation/HouseViewNavigation.kt `HouseRoute` becomes a data class; presentation/house/HouseViewModel.kt gains `savedStateHandle`; HouseViewModelTest (start level); shared callers of `HouseRoute` become `HouseRoute()`
  Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/RoomsNavigationTest.kt

## Contracts (signatures only; this section is the source of truth)
DTO: `@Serializable internal AreaDto(area_id: String, name: String)`   Entity: none   Errors: none (ha-connection AQ-2); a refused name is a `RoomNameOutcome`, a rejection by Home Assistant is `AppResult.Failure`
Domain: `RoomLight(rgb: Int?, kelvin: Int?, brightnessPct: Int?)`; `RoomSummary(roomId: String, name: String, lights: List<RoomLight>, deviceCount: Int, temperatureCelsius: Double?, speakersPlaying: Int, isStale: Boolean)` (lights = lamps that are on, device order);
  `RoomOutline(roomId: String, polygon: List<PlanPoint>)`; `PlanOutline(rooms: List<RoomOutline>, view: PlanView)`; `RoomsOverview(rooms: List<RoomSummary>, plan: PlanOutline?, unit: TemperatureUnit)`;
  `enum RenameAccess { ALLOWED, NO_AREA, NOT_ADMIN, NOT_CONNECTED }`; `fun renameAccessOf(room: Room, connection: HomeConnection?, status: ConnectionStatus): RenameAccess` (the first that applies in that order, AQ-4); `RoomPage(room: Room, devices: RoomDevices, plan: PlanOutline?, access: RenameAccess, userName: String?)`;
  `RoomRename(room: Room, sharedWith: List<String>, access: RenameAccess, userName: String?)` (sharedWith: model names of every room linked to the same area, this one included; empty when only this one: R-22.1); `Area(id: String, name: String)`;
  `sealed interface RoomNameOutcome { data object Renamed; data object Empty; data object Unchanged; data class Taken(areaName: String) }`; `fun normalizeAreaName(name: String): String` (lower-cased, spaces removed: HA `normalize_name`)
Repository: `interface AreaRepository { suspend fun loadAreas(): AppResult<List<Area>> }`
Data (internal): `AreaRemoteDataSource(socket: HomeAssistantSocket) { suspend fun list(): AppResult<List<AreaDto>> }` (`config/area_registry/list`); `AreaMapper.kt` `AreaDto.toDomain(): Area`; `AreaRepositoryImpl(remote: AreaRemoteDataSource, dispatchers: DispatcherProvider) : AreaRepository`
Use cases (`operator fun invoke`): `ObserveRoomsUseCase(observeHome: ObserveHomeUseCase, observeDeviceStates: ObserveDeviceStatesUseCase, observeAppSettings: ObserveAppSettingsUseCase)(): Flow<RoomsOverview>` (the model's rooms only, devices with a roomId only, A to Z by `name` ignoring case: R-13, R-14; temperature: AQ-3; plan null when no polygon or no view);
  `ObserveRoomPageUseCase(observeHome: ObserveHomeUseCase, observeRoomDevices: ObserveRoomDevicesUseCase, observeHomeConnection: ObserveHomeConnectionUseCase, observeConnectionStatus: ObserveConnectionStatusUseCase)(roomId: String): Flow<RoomPage?>`;
  `ObserveRoomRenameUseCase(observeHome: ObserveHomeUseCase, observeHomeConnection: ObserveHomeConnectionUseCase, observeConnectionStatus: ObserveConnectionStatusUseCase)(roomId: String): Flow<RoomRename?>`;
  `SaveRoomNameUseCase(areas: AreaRepository, observeHome: ObserveHomeUseCase, renameRoom: RenameRoomUseCase)(roomId: String, name: String): AppResult<RoomNameOutcome>` (trimmed; blank: Empty; same as the room's name: Unchanged; another area with the same `normalizeAreaName`: Taken; these three send nothing (R-21); else `renameRoom`: Renamed, or its failure (R-10.1)).
  Foundation: ObserveConnectionStatusUseCase, RetryConnectionUseCase. device-control: ObserveRoomDevicesUseCase, ObserveDeviceDetailUseCase and the commands SwitchLamp, SetLampBrightness, SetLampColour, SetLampKelvin, SetLampColourMode, StepRadiatorTarget, SwitchRadiator, SetSpeakerPlaying, SetSpeakerVolume, SkipSpeakerTrack, StopVacuum, DockVacuum, SetVacuumMode, SetVacuumSuction, SetVacuumWater (each `...UseCase`).
UI models: `RoomRowUi(id: String, name: String, summary: UiText, light: Color?, isStale: Boolean)` (light: the brightest lamp that is on, null when none: design 9.6); `KeyPlanRoomUi(roomId: String, points: List<Offset>)`; `KeyPlanUi(rooms: List<KeyPlanRoomUi>)` (projected under the view's azimuth and elevation, unit box);
  `RenameRowUi(enabled: Boolean, reason: UiText?)`; `sealed interface RenameMessageUi { data object Help; data object Empty; data class Taken(areaName: String); data class Shared(roomNames: List<String>); data class Failed(oldName: String) }`.
  Mappers: `RoomSummary.toUi(unit: TemperatureUnit, isOffline: Boolean): RoomRowUi` ("4 lights on, 19.5°, 2 speakers playing", "Lights off ...", "No devices yet"), `RoomLight.toColor(): Color`, `PlanOutline.toUi(): KeyPlanUi`, `RenameAccess.toUi(roomName: String, userName: String?): RenameRowUi` (the three reasons of `06-rooms-spec.md` section 2),
  `RoomNameOutcome.toMessageUi(): RenameMessageUi`, `RoomRename.toMessageUi(): RenameMessageUi` (Shared or Help); RoomDeviceUiMapper.kt `RoomDevices.toUi(isOffline: Boolean): RoomPanelBodyUi`, `DeviceItem.toTileUi(isOffline: Boolean): LampTileUi`, `DeviceItem.toRowUi(unit: TemperatureUnit, isOffline: Boolean): DeviceRowUi`, `DeviceDetail.toUi(isOffline: Boolean): DeviceControlUi`,
  `RoomDevices.headLights(isOffline: Boolean): List<Color>` (lit lamps in tile order, empty offline: R-26); `ConnectionStatus.toBannerUi(): ConnectionBannerUi` (as house-view maps it); T8 `Scene.toTileUi(isOffline: Boolean): SceneTileUi`. Device summaries and phrases are core:ui strings (device-control AQ-7), so they equal the room panel's (R-15.1).
UiState (data classes): `RoomsUiState(rooms: List<RoomRowUi> = emptyList(), plan: KeyPlanUi? = null, isOffline: Boolean = false, banner: ConnectionBannerUi = ConnectionBannerUi.NONE)` (no loading, no empty state: design);
  `RoomUiState(roomId: String = "", title: String = "", lights: List<Color> = emptyList(), plan: KeyPlanUi? = null, body: RoomPanelBodyUi? = null, rename: RenameRowUi = RenameRowUi(false, null), control: DeviceControlUi? = null, isOffline: Boolean = false, banner: ConnectionBannerUi = ConnectionBannerUi.NONE, scenes: List<SceneTileUi> = emptyList() /* T8 */, canManageScenes: Boolean = false /* T8 */)` (control non-null: the sheet is open);
  `RenameRoomUiState(title: String = "", currentName: String = "", nameInput: String = "", message: RenameMessageUi = RenameMessageUi.Help, canEdit: Boolean = false, reason: UiText? = null, canSave: Boolean = false, isSaving: Boolean = false, isOffline: Boolean = false, banner: ConnectionBannerUi = ConnectionBannerUi.NONE)` (canSave: input differs from currentName, canEdit, not saving).
Action: `sealed interface RoomsAction { OnRoomClick(roomId: String); data object OnBackClick; data object OnBannerRetryClick; data object OnBannerLogInClick }`;
  `sealed interface RoomAction { data object OnBackClick; data object OnShowInHouseClick; data object OnAddSceneClick; data object OnEditScenesClick; OnSceneClick(sceneId: String) /* T8 */; data object OnDevicesAndModelClick; data object OnRenameClick; OnDeviceClick(deviceId: String); data object OnControlClose; data object OnBannerRetryClick; data object OnBannerLogInClick;
  OnDeviceSwitchToggle(deviceId: String, on: Boolean); OnPlayPauseClick(deviceId: String); OnBrightnessChange(deviceId: String, pct: Int); OnBrightnessChangeFinished(deviceId: String, pct: Int); OnColourModeClick(deviceId: String, white: Boolean); OnColourChange(deviceId: String, rgb: Int); OnColourChangeFinished(deviceId: String, rgb: Int); OnKelvinChange(deviceId: String, kelvin: Int); OnKelvinChangeFinished(deviceId: String, kelvin: Int); OnSwatchClick(deviceId: String, rgb: Int);
  OnTargetStepClick(deviceId: String, up: Boolean); OnSkipClick(deviceId: String, next: Boolean); OnVolumeChange(deviceId: String, level: Float); OnVolumeChangeFinished(deviceId: String, level: Float); OnStopClick(deviceId: String); OnDockClick(deviceId: String); OnModeSelect(deviceId: String, optionId: String); OnSuctionSelect(deviceId: String, optionId: String); OnWaterSelect(deviceId: String, optionId: String); data object OnPickRoomsClick /* AQ-6 */ }` (control names as device-control's HouseAction);
  `sealed interface RenameRoomAction { OnNameChange(value: String); data object OnSaveClick; data object OnBackClick; data object OnBannerRetryClick; data object OnBannerLogInClick }`
Event: `sealed interface RoomsEvent { OpenRoom(roomId: String); data object Back; data object OpenLogInAgain }`; `sealed interface RoomEvent { data object Back; ShowInHouse(roomId: String); AddScene(roomId: String); EditScenes(roomId: String); data object OpenDevicesAndModel; OpenRename(roomId: String); data object OpenLogInAgain; ShowMessage(text: UiText) }`;
  `sealed interface RenameRoomEvent { data object Back; data object OpenLogInAgain }`
ViewModel: `RoomsViewModel(observeRooms: ObserveRoomsUseCase, observeConnectionStatus: ObserveConnectionStatusUseCase, retryConnection: RetryConnectionUseCase)`;
  `RoomViewModel(observeRoomPage: ObserveRoomPageUseCase, observeDeviceDetail: ObserveDeviceDetailUseCase, observeConnectionStatus: ObserveConnectionStatusUseCase, retryConnection: RetryConnectionUseCase, <the 15 device-control command use cases above>, savedStateHandle: SavedStateHandle)` (T8 adds `observeScenes`, `applyScene`);
  `RenameRoomViewModel(observeRoomRename: ObserveRoomRenameUseCase, saveRoomName: SaveRoomNameUseCase, observeConnectionStatus: ObserveConnectionStatusUseCase, retryConnection: RetryConnectionUseCase, savedStateHandle: SavedStateHandle)`; each `{ val state: StateFlow<XUiState>; val events: Flow<XEvent>; fun onAction(action: XAction) }`.
  Rules: OnDeviceClick collects ObserveDeviceDetailUseCase into `control` (R-16.1), OnControlClose drops it, nothing else changes (R-16.2); a tap on a device never sends a command; controls `enabled` false offline, stale or Unavailable (R-12.2, R-23.2); a failed command: the repository reverts, `ShowMessage` (R-4); rename row and RenameRoom `canEdit` false unless ALLOWED (R-9.1, R-12.3);
  OnSaveClick: `isSaving`, SaveRoomNameUseCase; Renamed: Back (R-8.2); Empty, Taken: message, no request; Failed: message `Failed(currentName)`, the name stays (R-10); Unchanged: nothing.
Screen: `RoomsScreen(onOpenRoom: (String) -> Unit, onLogInAgain: () -> Unit, onBack: () -> Unit)`; `RoomScreen(onShowInHouse: (String) -> Unit, onAddScene: (String) -> Unit, onEditScenes: (String) -> Unit, onOpenDevicesAndModel: () -> Unit, onOpenRename: (String) -> Unit, onLogInAgain: () -> Unit, onBack: () -> Unit)`
  (`NavigationBackHandler(..., isBackEnabled = state.control != null, onBackCompleted = { onAction(OnControlClose) })`; ShowMessage to an `AppSnackbarHost`); `RenameRoomScreen(onLogInAgain: () -> Unit, onBack: () -> Unit)` (RenameForm fits `WindowInsetsRulers.Ime`: edge-to-edge skill).
Content: `RoomsContent(state: RoomsUiState, onAction: (RoomsAction) -> Unit, modifier: Modifier = Modifier)`, `RoomContent(state: RoomUiState, onAction: (RoomAction) -> Unit, modifier: Modifier = Modifier)`, `RenameRoomContent(state: RenameRoomUiState, onAction: (RenameRoomAction) -> Unit, modifier: Modifier = Modifier)`, each on `AppPage` (lights = `state.lights` for Room);
  components `KeyPlan(plan: KeyPlanUi, roomId: String, modifier: Modifier = Modifier)`, `RoomList(rows: List<RoomRowUi>, plan: KeyPlanUi?, selectedRoomId: String?, onRoomClick: (String) -> Unit)` (LazyListScope extension), `RoomBody(state: RoomUiState, onAction: (RoomAction) -> Unit)` (core:ui `DeviceList`, `RoomPanelBody` parts), `RoomScenes(scenes: List<SceneTileUi>, canManage: Boolean, isOffline: Boolean, onAction: (RoomAction) -> Unit)`,
  `DeviceSheet(control: DeviceControlUi, onAction: (RoomAction) -> Unit)` (AppScrim + AppSheet(peek = 0, handle = false) with core:ui `DeviceControl`), `RenameForm(state: RenameRoomUiState, onAction: (RenameRoomAction) -> Unit)`
Routes: `@Serializable data object RoomsRoute`; `@Serializable data class RoomRoute(val roomId: String)`; `@Serializable data class RenameRoomRoute(val roomId: String)`
Graph: `fun NavGraphBuilder.roomsGraph(onOpenRoom: (roomId: String) -> Unit, onOpenRename: (roomId: String) -> Unit, onShowInHouse: (roomId: String) -> Unit, onAddScene: (roomId: String) -> Unit, onEditScenes: (roomId: String) -> Unit, onOpenDevicesAndModel: () -> Unit, onLogInAgain: () -> Unit, onBack: () -> Unit)`.
  shared: onOpenRoom -> navigate(RoomRoute(id)); onOpenRename -> navigate(RenameRoomRoute(id)); onShowInHouse -> navigate(HouseRoute(roomId = id)) `{ popUpTo<HouseRoute> { inclusive = true } }`; onAddScene, onEditScenes -> scenes' routes (T8; until then `{}`); onOpenDevicesAndModel -> navigate(DevicesAndModelRoute);
  onLogInAgain -> SetupRoute(LOG_IN_AGAIN); onBack -> navigateUp(). Also MenuEntry.ROOMS -> RoomsRoute (foundation menu rules); device-linking onRenameRoom -> navigate(RenameRoomRoute(id)).
house-view (changed, hv-T16): `@Serializable data class HouseRoute(val roomId: String? = null)`; `HouseViewModel` + `savedStateHandle: SavedStateHandle` (start level `HouseLevelUi.Room(roomId)` when set, else Home: R-24.1).
Test tags (`<id>` = `toTagId()`): `rm_list`, `rm_back`, `rm_row_<roomId>`, `rm_keyplan`, `rm_page`, `rm_show_in_house`, `rm_scenes_edit`, `rm_add_scene`, `rm_no_scenes`, `rm_scene_<sceneId>` (T8), `rm_devices_and_model`, `rm_rename`, `rm_rename_reason`, `rm_scrim`, `rm_sheet`, `rm_rename_field`, `rm_rename_message`, `rm_rename_save`, `rm_rename_close` (tablet);
  used from core:ui: `device_tile_<id>`, `device_tile_switch_<id>`, `device_row_<id>`, `room_not_in_model`, `room_empty_devices`, `lamp_switch`, `speaker_play`; foundation: `menu-entry-rooms`; house-view: `house_menu`, `house_head`
Koin: `val roomsModule = module { singleOf(::AreaRemoteDataSource); singleOf(::AreaRepositoryImpl) { bind<AreaRepository>() }; factoryOf(::ObserveRoomsUseCase); factoryOf(::ObserveRoomPageUseCase); factoryOf(::ObserveRoomRenameUseCase); factoryOf(::SaveRoomNameUseCase); viewModelOf(::RoomsViewModel); viewModelOf(::RoomViewModel); viewModelOf(::RenameRoomViewModel) }`

## Class diagram (drawn from the contracts above; foundation, device-control and house-view types used by name are not drawn; composables and mapper functions are not drawn)

```mermaid
classDiagram
  direction LR
  RoomsScreen --> RoomsViewModel : onAction
  RoomScreen --> RoomViewModel : onAction
  RenameRoomScreen --> RenameRoomViewModel : onAction
  RoomsViewModel : +state StateFlow~RoomsUiState~, events Flow~RoomsEvent~, onAction(action)
  RoomViewModel : +state StateFlow~RoomUiState~, events Flow~RoomEvent~, onAction(action)
  RenameRoomViewModel : +state StateFlow~RenameRoomUiState~, events Flow~RenameRoomEvent~, onAction(action)
  RoomsUiState : <<data class>> rooms, plan, isOffline, banner
  RoomUiState : <<data class>> roomId, title, lights, plan, body, rename, control, isOffline, banner, scenes, canManageScenes
  RenameRoomUiState : <<data class>> title, currentName, nameInput, message, canEdit, reason, canSave, isSaving, isOffline, banner
  RoomsAction : <<sealed>> OnRoomClick, OnBackClick, OnBannerRetryClick, OnBannerLogInClick
  RoomAction : <<sealed>> OnBackClick, OnShowInHouseClick, OnAddSceneClick, OnEditScenesClick, OnSceneClick, OnDevicesAndModelClick, OnRenameClick, OnDeviceClick, OnControlClose, OnBannerRetryClick, OnBannerLogInClick, OnDeviceSwitchToggle, OnPlayPauseClick, OnBrightnessChange, OnBrightnessChangeFinished, OnColourModeClick, OnColourChange, OnColourChangeFinished, OnKelvinChange, OnKelvinChangeFinished, OnSwatchClick, OnTargetStepClick, OnSkipClick, OnVolumeChange, OnVolumeChangeFinished, OnStopClick, OnDockClick, OnModeSelect, OnSuctionSelect, OnWaterSelect, OnPickRoomsClick
  RenameRoomAction : <<sealed>> OnNameChange, OnSaveClick, OnBackClick, OnBannerRetryClick, OnBannerLogInClick
  RoomsEvent : <<sealed>> OpenRoom, Back, OpenLogInAgain
  RoomEvent : <<sealed>> Back, ShowInHouse, AddScene, EditScenes, OpenDevicesAndModel, OpenRename, OpenLogInAgain, ShowMessage
  RenameRoomEvent : <<sealed>> Back, OpenLogInAgain
  RoomRowUi : <<data class>> id, name, summary, light, isStale
  KeyPlanUi : <<data class>> rooms List~KeyPlanRoomUi~
  KeyPlanRoomUi : <<data class>> roomId, points
  RenameRowUi : <<data class>> enabled, reason
  RenameMessageUi : <<sealed>> Help, Empty, Taken(areaName), Shared(roomNames), Failed(oldName)
  RoomsViewModel ..> RoomRowUi : toUi()
  RoomsViewModel ..> KeyPlanUi : toUi()
  RoomViewModel ..> RenameRowUi : toUi()
  RenameRoomViewModel ..> RenameMessageUi : toMessageUi()
  ObserveRoomsUseCase : +invoke() Flow~RoomsOverview~
  ObserveRoomPageUseCase : +invoke(roomId) Flow~RoomPage?~
  ObserveRoomRenameUseCase : +invoke(roomId) Flow~RoomRename?~
  SaveRoomNameUseCase : +invoke(roomId, name) AppResult~RoomNameOutcome~
  RoomsViewModel --> ObserveRoomsUseCase
  RoomViewModel --> ObserveRoomPageUseCase
  RenameRoomViewModel --> ObserveRoomRenameUseCase
  RenameRoomViewModel --> SaveRoomNameUseCase
  RoomsOverview : <<data class>> rooms List~RoomSummary~, plan PlanOutline?, unit
  RoomSummary : <<data class>> roomId, name, lights List~RoomLight~, deviceCount, temperatureCelsius, speakersPlaying, isStale
  RoomLight : <<data class>> rgb, kelvin, brightnessPct
  PlanOutline : <<data class>> rooms List~RoomOutline~, view
  RoomOutline : <<data class>> roomId, polygon
  RoomPage : <<data class>> room, devices, plan, access, userName
  RoomRename : <<data class>> room, sharedWith, access, userName
  RenameAccess : <<enum>> ALLOWED, NO_AREA, NOT_ADMIN, NOT_CONNECTED
  RoomNameOutcome : <<sealed>> Renamed, Empty, Unchanged, Taken(areaName)
  Area : <<data class>> id, name
  AreaRepository : <<interface>> +loadAreas() AppResult~List~Area~~
  AreaRepositoryImpl : <<internal>>
  AreaRemoteDataSource : <<internal>> +list() AppResult~List~AreaDto~~
  AreaDto : <<internal>> area_id, name
  ObserveRoomsUseCase ..> RoomsOverview
  ObserveRoomPageUseCase ..> RoomPage
  ObserveRoomRenameUseCase ..> RoomRename
  SaveRoomNameUseCase ..> RoomNameOutcome
  SaveRoomNameUseCase --> AreaRepository
  AreaRepositoryImpl ..|> AreaRepository
  AreaRepositoryImpl --> AreaRemoteDataSource
  AreaRemoteDataSource ..> AreaDto
  AreaRepositoryImpl ..> Area : toDomain()
  RoomsRoute : <<Serializable object>>
  RoomRoute : <<Serializable>> roomId
  RenameRoomRoute : <<Serializable>> roomId
```

## New-screen checklist (per screen, architecture section 07)
| Screen | 1 route | 2 composable<Route> in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|
| Rooms | RoomsRoute | roomsGraph | onOpenRoom, onLogInAgain, onBack | T7 | RoomsViewModel |
| Room | RoomRoute(roomId) | roomsGraph | onShowInHouse, onAddScene, onEditScenes, onOpenDevicesAndModel, onOpenRename, onLogInAgain, onBack | T7 (scene lambdas T8) | RoomViewModel |
| RenameRoom | RenameRoomRoute(roomId) | roomsGraph | onLogInAgain, onBack | T7 | RenameRoomViewModel |

## Tasks
T0 Module and wiring (blocking, run first)   Create `:feature:rooms`, scripts/new-screen.sh for Rooms, Room, RenameRoom; RoomsNavigation.kt (routes, roomsGraph with all lambdas), the AppNavHost call (lambdas `{}` until T7), di/RoomsModule.kt and its initKoin entry, every contract type as an empty shell.
   Done when: scripts/verify.sh quick passes and the app starts with the three empty screens.
T1 Domain   depends: T0   parallel: T2   Files: domain/model/*, domain/repository/AreaRepository.kt, domain/usecase/* (4)
   Covers: R-1.1, R-2.1, R-5.1, R-9.1, R-11.1, R-11.2, R-12.3, R-13.1..R-13.3, R-14.1, R-21.1, R-21.2, R-22.1, R-10.1   Tests (tier 1): ObserveRoomsUseCaseTest (model rooms only, A to Z ignoring case, room without area keeps its model name, roomless devices left out, counts and lights, stale), ObserveRoomPageUseCaseTest (each RenameAccess),
   ObserveRoomRenameUseCaseTest (sharedWith empty and two rooms), SaveRoomNameUseCaseTest (blank, Unchanged, Taken with other case and spaces, own area not Taken, Renamed, Home Assistant failure; no rename call for the refusals)
T2 Data   depends: T0   parallel: T1   Files: data/remote/AreaRemoteDataSource.kt, dto/AreaDto.kt, data/mapper/AreaMapper.kt, data/repository/AreaRepositoryImpl.kt; core:network fake/FakeHomeAssistantSocket.kt
   Covers: R-21.2, R-8.1 (mock)   Tests (tier 2): AreaRepositoryImplTest (list parsed and mapped, socket failure kept as its AppError; Mokkery on HomeAssistantSocket), FakeHomeAssistantSocketTest (update renames and emits the event; "Rejected room" fails). No DAO: no tier 3.
T3 UI models and mappers   depends: T1   Files: presentation/model/* (but SceneTileUiMapper.kt)
   Covers: R-2.2, R-11.2, R-15.1, R-15.2, R-20.1, R-23.1, R-26.1, R-26.2, R-9.2, R-12.1   Tests (tier 4 helpers, commonTest): RoomsUiMapperTest (summary words and units, brightest dot, "No devices yet", head lights in lamp order and empty offline or with none on, reasons, key-plan projection, grey stale rows)
T4 ViewModels   depends: T3   Files: presentation/rooms/RoomsViewModel.kt, RoomsUiState.kt, RoomsAction.kt, RoomsEvent.kt; presentation/room/RoomViewModel.kt, RoomUiState.kt, RoomAction.kt, RoomEvent.kt; presentation/rename/RenameRoomViewModel.kt, RenameRoomUiState.kt, RenameRoomAction.kt, RenameRoomEvent.kt
   Covers: R-2.3, R-3.1..R-3.3, R-4.1, R-4.2, R-5.2, R-8.2, R-10.2, R-12.2, R-12.4, R-16.1, R-16.2, R-22.2, R-23.2, R-24.1, R-25.1   Tests (tier 4): RoomsViewModelTest, RoomViewModelTest, RenameRoomViewModelTest: one per Action branch (each control action calls its use case with the right phase),
   a state report updates the row, optimistic then confirmed then reverted with ShowMessage, offline then reconnected, sheet open and close keeps the rest of the state, Renamed sends Back, a shared area's rename shows both rooms' new name, every Event
T5 Screens and Content   depends: T4   Files: Rooms/Room/RenameRoom Screen.kt and Content.kt, components/KeyPlan.kt, RoomList.kt, RoomBody.kt, RoomScenes.kt (empty list until T8), DeviceSheet.kt, RenameForm.kt, composeResources/values/strings.xml, RoomsFixtures
   Design: "Page frame", "Rooms (list)", "A room", "Device controls on top", "Rename a room"   Covers: R-20.1, R-20.2 (layout), R-12.1, R-12.2, R-25.1, R-16.2, R-21.1, R-22.1
   Tests (tier 5): RoomsContentTest (row click, banner buttons), RoomContentTest (every Action of the page and of each panel kind, disabled controls offline and Unreachable, Reason in place of Rename, empty texts, sheet close by button, scrim and back), RenameRoomContentTest (typing, Save enabled only when changed, each message)
   Tests (tier 6): one ScreenshotTest per phone entry of rooms.visual.json, light and dark, plus font scale 1.5 for list-content, room-content and rename-content
T6 Tablet panes   depends: T5, AQ-1 (blocking for this task only)   Files: presentation/panes/RoomPanes.kt and the Screens of T5 as the answer to AQ-1 says   Design: "Tablet"   Covers: layout only (R-1.1, R-2.1, R-8.1, R-16.1 on a tablet)
   Tests (tier 6): room-tablet, device-tablet, rename-tablet (light, dark); (tier 5) list row changes the right pane
T7 Integration   depends: T2, T5   Files: shared/.../navigation/AppNavHost.kt (lambdas above, MenuEntry.ROOMS, device-linking onRenameRoom), shared/.../di/KoinInit.kt; hv-T16 (house-view files listed above, HouseViewModelTest start level); strings; checklist
   Covers: R-17.1, R-24.1   Tests (tier 7): RoomsNavigationTest (menu entry reaches RoomsRoute, each lambda reaches its route, ShowInHouse leaves one HouseRoute(roomId) on the stack, onRenameRoom of device-linking reaches RenameRoomRoute)
T8 Scenes (late: run in scenes' unit, right after scenes' core tasks)   depends: T7, scenes core   Files: presentation/model/SceneTileUiMapper.kt, RoomViewModel.kt (+ observeScenes, applyScene), RoomUiState.kt, RoomContent.kt, components/RoomScenes.kt, AppNavHost.kt (onAddScene, onEditScenes to scenes' routes)
   Covers: R-6.1, R-6.2, R-7.1, R-7.2, R-18.1, R-19.1..R-19.3, R-20.2   Tests: tier 4 (scenes of this room only, OnSceneClick applies, applied last active, offline disabled, a renamed or deleted scene in the flow updates the grid), tier 5 (tiles, Add scene, Edit), tier 6 (room-content and room-noarea again), tier 7 (AddScene, EditScenes routes)

## End-to-end check (run on a device in build step B2, mock variant, `example-token` unless named)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1, R-13.1, R-13.2, R-14.1, R-11.1 | example home, five rooms | launch; tap id=house_menu; tap id=menu-entry-rooms --wait=1500 | id=rm_list; id=rm_row_bathroom, rm_row_bedroom, rm_row_hall, rm_row_living_room, rm_row_office, texts in A to Z order |
| E2 | R-2.1, R-2.2, R-15.1, R-15.2, R-26.1 | floor lamp on | after E1: tap id=rm_row_living_room --wait=1500 | id=rm_page; id=device_tile_living_floor_lamp with text=/%/ |
| E3 | R-3.1, R-3.2, R-3.3 | dining pendant off | tap id=device_tile_switch_dining_pendant --wait=1000 | id=device_tile_dining_pendant text=/%/ (no "Off") |
| E4 | R-16.1, R-16.2 | same | tap id=device_tile_living_floor_lamp --wait=1000; tap id=rm_scrim --wait=1000 | first id=rm_sheet with id=lamp_switch; then no id=rm_sheet, id=rm_show_in_house |
| E5 | R-24.1, R-17.1 | after E3 | tap id=rm_show_in_house --wait=2500 | id=house_head with text=/Living/; the dining pendant glows (look) |
| E6 | R-5.1, R-5.2 | hall strip not in the model | menu, Rooms, tap id=rm_row_hall; scroll id=rm_page up; tap id=device_row_ha_example_hall_strip; tap id=lamp_switch --wait=1000 | id=room_not_in_model; id=lamp_switch toggled |
| E7 | R-23.1, R-23.2 | office speaker unavailable | menu, Rooms, tap id=rm_row_office | id=device_row_office_speaker with text=Unreachable |
| E8 | R-8.1, R-8.2 | office linked to "Office" | in Office: scroll up; tap id=rm_rename; set id=rm_rename_field "Study"; tap id=rm_rename_save --wait=1500 | id=rm_page with text=Study; back: id=rm_list with text=Study |
| E9 | R-21.2 | hall linked to "Hall" | tap id=rm_rename; set id=rm_rename_field "hall"; tap id=rm_rename_save | id=rm_rename_message text=/already called/ |
| E10 | R-10.1, R-10.2 | "Rejected room" refused | set id=rm_rename_field "Rejected room"; tap id=rm_rename_save --wait=1500 | id=rm_rename_message text=/stays/ |
| E11 | R-9.1, R-9.2 | `example-limited-token` | log in limited; menu, Rooms, tap id=rm_row_office; scroll up | id=rm_rename_reason text=/not an administrator/; no id=rm_rename |

## Coverage matrix
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-13.1, R-13.2, R-13.3, R-14.1, R-11.1 | T1, T3, T5 | 1, 5, 6 | E1 |
| R-2.1, R-2.2, R-15.1, R-15.2 | T1, T3, T5 | 1, 4, 6 | E2 |
| R-2.3 | T4 | 4 | none (state report in tests) |
| R-3.1, R-3.2, R-3.3 | T4, T5 | 4, 5 | E3 |
| R-4.1, R-4.2 | T4, T5 | 4, 5, 6 (room-failed) | none (mock never fails a command) |
| R-5.1, R-5.2 | T1, T4 | 1, 4, 5 | E6 |
| R-6.1, R-6.2, R-7.1, R-7.2, R-18.1, R-19.1, R-19.2, R-19.3 | T8 | 4, 5, 7 | none until scenes (added to scenes' E2E) |
| R-8.1, R-8.2 | T1, T2, T4 | 1, 2, 4 | E8 |
| R-9.1, R-9.2 | T1, T3, T5 | 1, 5, 6 (room-limited) | E11 |
| R-10.1, R-10.2 | T1, T4, T5 | 1, 4, 6 (rename-failed) | E10 |
| R-11.2 | T3 | 4, 6 | E2 |
| R-12.1, R-12.2, R-12.3, R-12.4 | T3, T4, T5 | 4, 5, 6 (offline boards) | none (connection loss not scripted) |
| R-16.1, R-16.2 | T4, T5 | 4, 5, 6 (room-device) | E4 |
| R-17.1 | T7 | 7 (shared DeviceStateRepository: foundation F8b test) | E5 (look) |
| R-20.1 | T3, T5 | 5, 6 (room-empty) | none (every example room has devices) |
| R-20.2 | T5, T8 | 5, 6 (room-noarea) | none |
| R-21.1, R-21.2 | T1, T4, T5 | 1, 4, 6 (rename-empty, rename-taken) | E9 |
| R-22.1, R-22.2 | T1, T4, T5 | 1, 4, 6 (rename-shared) | none (no shared area in the example home) |
| R-23.1, R-23.2 | T3, T4, T5 | 4, 5 | E7 |
| R-24.1 | T4, T7 (hv-T16) | 4, 7 | E5 |
| R-25.1 | T4, T5 | 4, 6 (list-offline, room-offline) | none |
| R-26.1, R-26.2 | T3, T5 | 4, 6 (room-content, room-empty) | E2 |

## Architecture questions (tag in brackets; the human changes it to resolved)
- AQ-1 [blocking] (T6 only): the tablet shows the list beside the room and the rename form in the room's pane (design "Tablet"). Section 07 has one ViewModel per destination and no list-detail; the adaptive skill's way is Navigation 3 scenes, which section 07 replaces.
  Recommendation: on Tablet, `RoomRoute` draws `RoomPanes`; RoomUiState gains `rooms: List<RoomRowUi>` and RoomAction `OnListRoomClick(roomId)`, which changes `roomId` in state (no navigation); RoomsScreen on Tablet sends `OnRoomClick(first)` once; rename keeps its own route and pane. Or an ADR for a list-detail library.
- AQ-2 [non-blocking]: R-24.1 needs a room for `HouseRoute`, so house-view's contract changes (hv-T16, run here as device-linking does with hv-T15). The overview reconciles house-view's plan.
- AQ-3 [non-blocking]: the room summary shows one temperature ("19.5°"); spec and design do not say which with two radiators. Plan: the first radiator in device order with a measured temperature.
- AQ-4 [non-blocking]: which rename reason shows when several apply: planned NO_AREA, then NOT_ADMIN, then NOT_CONNECTED.
- AQ-5 [non-blocking]: scenes is planned later; T8 uses house-view's provisional names (`Scene`, `ObserveScenesUseCase(ownerId)`, `ApplySceneUseCase(sceneId)`, core:ui `SceneTileUi`, `SceneTile`, scenes' add and edit routes taking a room id). Scenes' Contracts section wins.
- AQ-6 [non-blocking]: a robot listed in a room shows VacuumPanel with "Pick rooms", but Rooms has no house to pick rooms in. Recommendation: OnPickRoomsClick sends ShowInHouse(roomId), so the pick happens in the house; hiding it through `canPickRooms` false would show device-control's "no rooms" note, which is wrong here. Until answered, T4 sends ShowInHouse.
- AQ-7 [non-blocking]: the area list (`config/area_registry/list`) is read by device-linking's RegistryRepository and by rooms' AreaRepository; kept in each feature (section 05, each feature owns its models). The overview may move it to core:domain.
- AQ-8 [non-blocking]: the key-plan projection repeats house-view's HousePlanUiMapper (and zones' ZonePlan); a shared pure projection could go to core:ui with three users.

## Review checklist (for the human)
- Contracts express the spec, diagram matches them? Every layer, a mapper per model pair, use cases between ViewModel and repository? Routing only through lambdas? No new core type; house-view's HouseRoute changes (AQ-2).
