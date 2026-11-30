# Plan: device-control
Spec: delivery/Phase_1_Spec/openspec/specs/device-control/spec.md (R-1 to R-25, 85 scenarios)   Design: delivery/Phase_2_Design/device-control_Approved.md (`device-control.visual.json`, 42 entries)
Depends on: _foundation, ha-connection (ConnectionStatus, banner), house-view (HouseUiState, HouseAction, HouseEvent, HouseViewModel, HouseContent, HouseScreen, houseViewGraph, `LampLight.toColor()`, `Room.toHeadUi`, `Device.toHeadUi`, tags), settings (`UnitConversion.kt`),
  device-linking (`DeviceRowUi`, `DeviceRow`, `entityDeviceId`, Device names and `inModel`, bulbs as one in DeviceStateRepositoryImpl, `DevicesAndModelRoute`) (Contracts sections). Built 5th; house-view T7 runs in this unit after C0 to C7 (house-view AQ-1, decided 2026-11-30).
Module: none of its own (AQ-1). Every screen of the spec is house-view's room or device level (design "Screens"), so device-control adds core types (core:domain, core:data, core:ui, core:network fake) and house-view's T7 shows them.
Core modules used: core:domain, core:data, core:network (fake), core:ui, core:designsystem (AQ-3)   Reload: no screen of its own; HouseScreen keeps `WhileSubscribed(5_000)`
Checked 2026-11-30 (home-assistant/core `dev`): `light.turn_on` `brightness_pct`, `rgb_color`, `color_temp_kelvin`; attributes `color_mode`, `supported_color_modes` (onoff, brightness, color_temp, hs, xy, rgb, rgbw, rgbww, white), `min_color_temp_kelvin`, `max_color_temp_kelvin`;
  climate `set_temperature` (`temperature`), `set_hvac_mode` (`hvac_mode`), attributes `min_temp`, `max_temp` (defaults 7, 35), `target_temp_step` (absent when the device sets none), `hvac_modes`, `hvac_action`; media_player `media_play`, `media_pause`, `media_next_track`, `media_previous_track`,
  `volume_set` (`volume_level`), features PREVIOUS_TRACK 16, NEXT_TRACK 32, attribute `group_members`; vacuum `start`, `stop`, `return_to_base`, `set_fan_speed`, `clean_area` (`cleaning_area_id`: area ids; feature CLEAN_AREA 16384; HA raises `area_mapping_not_configured` or `areas_not_mapped`),
  activities cleaning, docked, idle, paused, returning, error; `select.select_option` (`option`); `config/entity_registry/list` gives `platform`, `translation_key`, `device_id`; select keys: roborock `cleaning_mode` (vacuum, mop, vac_and_mop, ...), `mop_intensity`, `water_flow`; ecovacs `work_mode` (vacuum, mop, vacuum_and_mop, ...), `water_amount`.

## Files
core:domain `core/domain/src/commonMain/kotlin/com/twinhaus/core/domain/`: model/DeviceState.kt, model/DeviceCommand.kt (foundation files, changed), model/DeviceControl.kt (VacuumMode, StepDirection, SkipDirection, AdjustPhase, DeviceControlRules, EntityRef), model/RoomDevices.kt (DeviceItem, RoomDevices, DeviceDetail), repository/DeviceStateRepository.kt (changed), usecase/ one file per use case below (18); tests commonTest `<UseCase>Test` each (18)
core:data `core/data/src/commonMain/kotlin/com/twinhaus/core/data/`: remote/dto/EntityRegistryEntryDto.kt, remote/dto/ServiceCallDto.kt, remote/VacuumExtrasDataSource.kt, vacuum/VacuumSelectCatalog.kt, mapper/HaStateMapper.kt (changed), mapper/EntityRefMapper.kt, mapper/DeviceCommandMapper.kt, repository/DeviceStateRepositoryImpl.kt (changed), di/DataModule.kt; tests commonTest HaStateMapperTest, DeviceCommandMapperTest, DeviceStateRepositoryImplTest (extended)
core:network `core/network/src/commonMain/kotlin/com/twinhaus/core/network/fake/`: FakeHomeAssistantSocket.kt, FakeHomeStates.kt; test FakeHomeAssistantSocketTest
core:ui `core/ui/src/commonMain/kotlin/com/twinhaus/core/ui/device/`: LampTileUi.kt, LampTile.kt, DeviceRowUi.kt and DeviceRow.kt (device-linking's, changed), DeviceList.kt, RoomPanelBodyUi.kt, RoomPanelBody.kt, DeviceControlUi.kt, LampPanel.kt, RadiatorPanel.kt, SpeakerPanel.kt, VacuumPanel.kt, DeviceControl.kt, PickPanelUi.kt, PickPanel.kt, LampSwatches.kt, TagId.kt; core/ui/src/commonMain/composeResources/values/strings.xml (added); androidHostTest one `<Component>ScreenshotTest` per composable (font scale 1.5 for LampTile, RoomPanelBody, VacuumPanel)
core:designsystem (ADR-1 amendment, AQ-3): component/AppColorPicker.kt, component/AppIconButton.kt and their ScreenshotTests
house-view (HV-T7, its files): presentation/model/RoomPanelBodyUiMapper.kt, DeviceControlUiMapper.kt, PickPanelUiMapper.kt; presentation/house/HouseViewModel.kt, HouseUiState.kt, HouseAction.kt, HouseEvent.kt, HouseContent.kt, HouseScreen.kt; navigation/HouseViewNavigation.kt; composeResources/values/strings.xml; tests HouseViewModelTest, HouseUiMapperTest, HouseFixtures (one HouseUiState per entry of device-control.visual.json), HouseContentTest, HouseScreenshotTest
Changes outside: shared/.../navigation/AppNavHost.kt (onOpenDevicesAndModel), shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/HouseViewNavigationTest.kt. No DAO, entity, migration, route or new module.

## Contracts (signatures only; this section is the source of truth)
core:domain (changed; foundation types gain members): `DeviceState.Lamp` + `supportsBrightness: Boolean, supportsKelvin: Boolean, minKelvin: Int?, maxKelvin: Int?` (`rgb` set only in a colour mode, `kelvin` only in `color_temp`: R-23); `DeviceState.Radiator` + `minCelsius: Double, maxCelsius: Double, stepCelsius: Double, hasOffMode: Boolean, isOff: Boolean`; `DeviceState.Speaker` + `canPrevious: Boolean, canNext: Boolean`;
  `DeviceState.Vacuum` + `canCleanAreas: Boolean, mode: VacuumMode?, modes: List<VacuumMode>, waterLevel: String?, waterLevels: List<String>`; `VacuumActivity` + `PAUSED`;
  `DeviceCommand` + `SkipTrack(direction: SkipDirection)`, `data object Stop`, `CleanAreas(areaIds: List<String>)`, `SetVacuumMode(mode: VacuumMode)`, `SetWaterLevel(level: String)` (`SetOn` on a radiator: its off mode or heating). `DeviceStateRepository` + `suspend fun sendLive(deviceId: String, command: DeviceCommand): AppResult<Unit>`. Rules of both: the optimistic state is shown at once, `isPending` true (R-13.1);
  `sendLive` makes at most one call per `LIVE_INTERVAL` per device, the first at once, the latest value wins, no timer (R-14.2); `send` drops a waiting live value, calls Home Assistant and returns when the next state report of the device's entities arrives, which replaces the optimistic state (R-13.2, R-14.3); no report within `CONFIRM_TIMEOUT`: revert, `Failure(AppError.Network.TIMEOUT)`; a failed call: revert, its error (R-13.3);
  a command whose optimistic state equals the shown one is confirmed by the successful call (AQ-5). Every report, asked for or not, replaces the shown state (R-15.4).
core:domain (new): `enum VacuumMode { VACUUM, MOP, BOTH }`, `enum StepDirection { DOWN, UP }`, `enum SkipDirection { PREVIOUS, NEXT }`, `enum AdjustPhase { DRAGGING, RELEASED }`; `object DeviceControlRules { val LIVE_INTERVAL: Duration /* 250 ms */; val CONFIRM_TIMEOUT: Duration /* 10 s */; const val DEFAULT_MIN_CELSIUS = 7.0; const val DEFAULT_MAX_CELSIUS = 35.0; const val DEFAULT_STEP_CELSIUS = 0.5; const val WARM_WHITE_KELVIN = 2700; const val DEFAULT_RGB = 0xFFD9A8 }`;
  `DeviceItem(device: Device, status: DeviceStatus?, groupNames: List<String>)` (names of the other speakers of its group); `RoomDevices(roomId: String, lamps: List<DeviceItem>, others: List<DeviceItem>, notInModel: List<DeviceItem>, unit: TemperatureUnit, isStale: Boolean)`; `DeviceDetail(item: DeviceItem, roomName: String?, unit: TemperatureUnit)`;
  `EntityRef(entityId: String, haDeviceId: String?, translationKey: String?)` (domain model of the registry entry, read by core:data only)   Errors: none (ha-connection AQ-2): an unknown device or a control it does not offer is `AppError.Local.NOT_FOUND`
Use cases (core:domain `usecase/`, `operator fun invoke`; `states` = DeviceStateRepository; each command reads the current status with `states.observeStates().first()`; every command returns `AppResult<Unit>`): `ObserveRoomDevicesUseCase(observeHome, observeDeviceStates, observeAppSettings)(roomId: String): Flow<RoomDevices>` (linked and not-in-model devices: R-1.1, R-1.2; lamps, radiators, speakers, robot, manifest order within a kind; not-in-model last, same order);
  `ObserveDeviceDetailUseCase(observeHome, observeDeviceStates, observeAppSettings)(deviceId: String): Flow<DeviceDetail?>`; `SwitchLampUseCase(states)(deviceId: String, on: Boolean)`; `SetLampBrightnessUseCase(states)(deviceId: String, pct: Int, phase: AdjustPhase)` (1..100; DRAGGING `sendLive`, RELEASED `send`, as all `phase` use cases); `SetLampColourUseCase(states)(deviceId: String, rgb: Int, phase: AdjustPhase)`;
  `SetLampKelvinUseCase(states)(deviceId: String, kelvin: Int, phase: AdjustPhase)` (clamped to minKelvin..maxKelvin); `SetLampColourModeUseCase(states)(deviceId: String, white: Boolean)` (white: SetKelvin(kelvin ?: WARM_WHITE_KELVIN), colour: SetRgb(rgb ?: DEFAULT_RGB)); `StepRadiatorTargetUseCase(states)(deviceId: String, direction: StepDirection)` (target plus or minus `stepCelsius`, on the step grid, clamped to min..max: R-9.4, R-9.5);
  `SwitchRadiatorUseCase(states)(deviceId: String, on: Boolean)` (NOT_FOUND without an off mode); `SetSpeakerPlayingUseCase(states)(deviceId: String, playing: Boolean)`; `SetSpeakerVolumeUseCase(states)(deviceId: String, level: Float, phase: AdjustPhase)` (0..1); `SkipSpeakerTrackUseCase(states)(deviceId: String, direction: SkipDirection)`; `CleanRoomsUseCase(states, observeHome)(deviceId: String, roomIds: List<String>)` (area ids in pick order, rooms without an area left out;
  none, or not `canCleanAreas`: NOT_FOUND); `StopVacuumUseCase(states)(deviceId: String)`; `DockVacuumUseCase(states)(deviceId: String)`; `SetVacuumModeUseCase(states)(deviceId: String, mode: VacuumMode)`; `SetVacuumSuctionUseCase(states)(deviceId: String, level: String)`; `SetVacuumWaterUseCase(states)(deviceId: String, level: String)` (a value not listed: NOT_FOUND).
core:data (internal): `@Serializable EntityRegistryEntryDto(entity_id: String, device_id: String? = null, platform: String, translation_key: String? = null)`; `ServiceCallDto(domain: String, service: String, entityIds: List<String>, data: JsonObject)` (sent as `call_service` with `target.entity_id`); `VacuumExtrasDataSource(socket: HomeAssistantSocket) { suspend fun registry(): AppResult<List<EntityRegistryEntryDto>> }` (read again on `entity_registry_updated`);
  `object VacuumSelectCatalog { val MODE_KEYS: Set<String>; val WATER_KEYS: Set<String>; val MODE_OPTIONS: Map<String, VacuumMode> }` (the checked keys above; a `select` on the robot's HA device whose translation key is listed: AQ-4); mappers `HaStateMapper.kt` (reads the checked attributes; defaults from DeviceControlRules;
  select `options` in their order: R-12.6), `EntityRefMapper.kt` `EntityRegistryEntryDto.toDomain(): EntityRef`, `DeviceCommandMapper.kt` `DeviceCommand.toDto(device: Device, state: DeviceState, refs: List<EntityRef>): ServiceCallDto` (lamp commands to every entity of the device: R-8.1; radiator off `set_hvac_mode off`, on `heat` if listed, else the first other mode;
  mode and water `select_option` with the option the catalog maps back) and `DeviceCommand.applyTo(state: DeviceState): DeviceState` (the optimistic state). `DeviceStateRepositoryImpl` gains `vacuumExtras: VacuumExtrasDataSource` and the rules above; a Vacuum state merges its two selects.
core:network fake (mock, invented): FakeHomeAssistantSocket answers `call_service` with a `state_changed` after 300 ms, and `config/entity_registry/list`; FakeHomeStates: the example home's 17 devices plus `light.example_hall_strip` (registry id `example_hall_strip`, Hall area, not in the model: R-1.2), `select.example_robot_cleaning_mode`, `select.example_robot_mop_intensity`; office_pendant colour temperature only, plant_uplight brightness only, soundbar grouped with kitchen_speaker, office_speaker `unavailable`, bathroom radiator without `off`, robot docked with CLEAN_AREA and four fan speeds; at start the floor lamp on, the dining pendant off, the soundbar playing, the bedroom radiator at 20.0 with step 0.5 (the E2E rows).
core:ui (new, package `com.twinhaus.core.ui.device`; users house-view, rooms, heating, speakers, vacuum: house-view AQ-1 decision): `LampTileUi(id: String, name: String, level: UiText, light: Color?, isOn: Boolean, switchEnabled: Boolean, isStale: Boolean)` (light null: grey, R-23.3); `DeviceRowUi` + `status: UiText? = null, detail: UiText? = null, dotTone: AppTone? = null, dotOff: Boolean = false, value: UiText? = null, playing: Boolean? = null` (null: no play button);
  `DeviceRow` + `onPlayPauseClick: (() -> Unit)? = null`; `RoomPanelBodyUi(lamps: List<LampTileUi>, devices: List<DeviceRowUi>, notInModel: List<DeviceRowUi>)` (all empty: the empty state, R-1.3); `sealed interface DeviceControlUi { val id: String; val enabled: Boolean }` with `LampControlUi(id, enabled, isOn: Boolean, switchText: UiText, brightness: Int?, brightnessText: String?, light: Color?, colourModes: List<AppColorMode>, colourMode: AppColorMode, colour: Color?, kelvin: Int, kelvinRange: IntRange, kelvinText: String, swatches: List<Color>, selectedSwatch: Int?)` (brightness null: no slider; no colour mode: no picker;
  swatches only with Colour: R-7.6, R-7.7), `RadiatorControlUi(id, enabled, targetText: String, canLower: Boolean, canRaise: Boolean, isHeating: Boolean, caption: UiText, switchOn: Boolean?)` (null: no off row, R-9.7;
  no Boost, R-9.8), `SpeakerControlUi(id, enabled, title: String?, artist: String?, isPlaying: Boolean, canPrevious: Boolean, canNext: Boolean, volume: Float?, volumeText: String?, groupLine: UiText?)` (no group control, R-10.8), `VacuumControlUi(id, enabled, state: UiText, dotTone: AppTone, dotOff: Boolean, battery: UiText?, canPickRooms: Boolean, canStop: Boolean, canDock: Boolean, mode: SegmentsUi?, suction: SegmentsUi?, water: SegmentsUi?)` (canPickRooms false: the note, R-11.7);
  `SegmentsUi(options: List<SegmentUi>, selectedIndex: Int)`, `SegmentUi(id: String, label: String)`; `PickPanelUi(pickedNames: List<String>, rooms: List<PickRoomUi>)`, `PickRoomUi(roomId: String, name: String, picked: Boolean, enabled: Boolean)`; `object LampSwatches { val colours: List<Color> }` (the design's six lights);
  `fun String.toTagId(): String` (other than `[a-z0-9_]` becomes `_`). Composables (each `modifier: Modifier = Modifier` last): `LampTile(tile: LampTileUi, onClick: () -> Unit, onSwitchChange: (Boolean) -> Unit)`; `DeviceList(lamps: List<LampTileUi>, rows: List<DeviceRowUi>, onDeviceClick: (String) -> Unit, onLampSwitchChange: (String, Boolean) -> Unit, onPlayPauseClick: (String) -> Unit)`;
  `RoomPanelBody(body: RoomPanelBodyUi, onDeviceClick: (String) -> Unit, onLampSwitchChange: (String, Boolean) -> Unit, onPlayPauseClick: (String) -> Unit, onDevicesAndModelClick: () -> Unit)`;
  `LampPanel(lamp: LampControlUi, onSwitchChange: (Boolean) -> Unit, onBrightnessChange: (Int) -> Unit, onBrightnessChangeFinished: (Int) -> Unit, onColourModeChange: (AppColorMode) -> Unit, onColourChange: (Int) -> Unit, onColourChangeFinished: (Int) -> Unit, onKelvinChange: (Int) -> Unit, onKelvinChangeFinished: (Int) -> Unit, onSwatchClick: (Int) -> Unit)`; `RadiatorPanel(radiator: RadiatorControlUi, onStepClick: (up: Boolean) -> Unit, onSwitchChange: (Boolean) -> Unit)` (holding repeats);
  `SpeakerPanel(speaker: SpeakerControlUi, onPlayPauseClick: () -> Unit, onSkipClick: (next: Boolean) -> Unit, onVolumeChange: (Float) -> Unit, onVolumeChangeFinished: (Float) -> Unit)`; `VacuumPanel(vacuum: VacuumControlUi, onPickRoomsClick: () -> Unit, onStopClick: () -> Unit, onDockClick: () -> Unit, onModeSelect: (String) -> Unit, onSuctionSelect: (String) -> Unit, onWaterSelect: (String) -> Unit)`; `DeviceControl(control: DeviceControlUi, <the four panels' callbacks>)`;
  `PickPanel(pick: PickPanelUi, onRoomClick: (String) -> Unit, onCleanClick: () -> Unit, onDoneClick: () -> Unit)` ("Clean n rooms" is a core:ui plural, disabled at 0). Fixed labels and status phrases ("Off", "Unreachable", "Heating, now %1$s", ...) are core:ui strings, shared by every mapper (AQ-7).
Test tags (core:ui, `<id>` = `deviceId.toTagId()`): `device_tile_<id>`, `device_tile_switch_<id>`, `device_row_<id>`, `device_row_play_<id>`, `room_not_in_model`, `room_empty_devices`; `lamp_switch`, `lamp_brightness`, `lamp_colour_mode`, `lamp_warmth`, `lamp_swatch_<index>`; `radiator_target`, `radiator_minus`, `radiator_plus`, `radiator_switch`; `speaker_play`, `speaker_previous`, `speaker_next`, `speaker_volume`, `speaker_group`; `vacuum_state`, `vacuum_battery`, `vacuum_pick`, `vacuum_stop`, `vacuum_dock`, `vacuum_no_rooms`, `vacuum_mode`, `vacuum_suction`, `vacuum_water`; `pick_clean`, `pick_done`, `pick_room_<roomId>`
Koin: core:data `dataModule`: `singleOf(::VacuumExtrasDataSource)`, `factoryOf` x18 use cases (beside the foundation's core:domain use cases). DTO: EntityRegistryEntryDto, ServiceCallDto   Entity: none   Route, Graph of its own: none
House-view additions (HV-T7, house-view's contract names; the overview reconciles, AQ-8): `HouseUiState` + `roomBody: RoomPanelBodyUi? = null, control: DeviceControlUi? = null, pick: PickPanelUi? = null` (non-null: "Pick rooms" on), `pickedRoomIds: List<String> = emptyList()`;
  `HouseAction` + `OnDeviceSwitchToggle(deviceId: String, on: Boolean)` (lamp tile and controls, radiator), `OnPlayPauseClick(deviceId: String)`, `data object OnDevicesAndModelClick`, `OnBrightnessChange(deviceId: String, pct: Int)`, `OnBrightnessChangeFinished(deviceId: String, pct: Int)`, `OnColourModeClick(deviceId: String, white: Boolean)`, `OnColourChange(deviceId: String, rgb: Int)`, `OnColourChangeFinished(deviceId: String, rgb: Int)`, `OnKelvinChange(deviceId: String, kelvin: Int)`, `OnKelvinChangeFinished(deviceId: String, kelvin: Int)`, `OnSwatchClick(deviceId: String, rgb: Int)`,
  `OnTargetStepClick(deviceId: String, up: Boolean)`, `OnSkipClick(deviceId: String, next: Boolean)`, `OnVolumeChange(deviceId: String, level: Float)`, `OnVolumeChangeFinished(deviceId: String, level: Float)`, `data object OnPickRoomsClick`, `OnPickRoomClick(roomId: String)`, `data object OnCleanPickedClick`, `data object OnPickDoneClick`,
  `OnStopClick(deviceId: String)`, `OnDockClick(deviceId: String)`, `OnModeSelect(deviceId: String, optionId: String)`, `OnSuctionSelect(deviceId: String, optionId: String)`, `OnWaterSelect(deviceId: String, optionId: String)`;
  `HouseEvent` + `data object OpenDevicesAndModel`; `HouseViewModel` + the 18 use cases above; `houseViewGraph` + `onOpenDevicesAndModel: () -> Unit` (shared: navigate(DevicesAndModelRoute));
  `HouseScreen` + the same parameter. Mappers: `RoomDevices.toUi(isOffline: Boolean): RoomPanelBodyUi`, `DeviceItem.toTileUi(isOffline: Boolean): LampTileUi`, `DeviceItem.toRowUi(unit: TemperatureUnit, isOffline: Boolean): DeviceRowUi`, `DeviceDetail.toUi(isOffline: Boolean): DeviceControlUi`, `List<Room>.toPickUi(pickedRoomIds: List<String>): PickPanelUi`, `RoomDevices.headLights(isOffline: Boolean): List<Color>` (lit tiles in tile order, empty offline: R-24). Rules: Room level collects ObserveRoomDevicesUseCase, Device level ObserveDeviceDetailUseCase;
  a tap on a device (model or panel) never sends a command (R-19.1); controls `enabled` false while offline, stale or Unavailable (R-20.2); a failed command sends `ShowMessage` ("Couldn't switch on Floor lamp"). Pick on (Device level of a robot): a room tap, or a device tap with its roomId, toggles the room in `pickedRoomIds` (R-11.1, R-11.2), rooms without an area are disabled (AQ-6); background tap does nothing; `focusedRoomId` null (whole house, AQ-2); `markedRoomIds` = picked (sent by T13);
  OnPickDoneClick and OnBack end the mode, picks kept until the level leaves the robot (R-11.5); OnCleanPickedClick runs CleanRoomsUseCase, then ends the mode. Pick off: house-view's rules unchanged (R-11.6). A not-in-model device keeps the room's focus, no close-up (R-22.1), and `Device.toHeadUi` adds "not in the model yet" to its caption.

## Class diagram (drawn from the contracts above; foundation types used by name, composables and mapper functions are not drawn; changed types show their added members only)
```mermaid
classDiagram
  direction LR
  DeviceState : <<sealed, changed>> Lamp+supportsBrightness, supportsKelvin, minKelvin, maxKelvin | Radiator+minCelsius, maxCelsius, stepCelsius, hasOffMode, isOff | Speaker+canPrevious, canNext | Vacuum+canCleanAreas, mode, modes, waterLevel, waterLevels
  VacuumActivity : <<enum, changed>> +PAUSED
  DeviceCommand : <<sealed, changed>> +SkipTrack(direction), Stop, CleanAreas(areaIds), SetVacuumMode(mode), SetWaterLevel(level)
  DeviceStateRepository : <<interface, changed>> +sendLive(deviceId, command) AppResult~Unit~
  VacuumMode : <<enum>> VACUUM, MOP, BOTH
  StepDirection : <<enum>> DOWN, UP
  SkipDirection : <<enum>> PREVIOUS, NEXT
  AdjustPhase : <<enum>> DRAGGING, RELEASED
  DeviceControlRules : <<object>> LIVE_INTERVAL, CONFIRM_TIMEOUT, DEFAULT_MIN_CELSIUS, DEFAULT_MAX_CELSIUS, DEFAULT_STEP_CELSIUS, WARM_WHITE_KELVIN, DEFAULT_RGB
  DeviceItem : <<data class>> device, status, groupNames
  RoomDevices : <<data class>> roomId, lamps, others, notInModel, unit, isStale
  DeviceDetail : <<data class>> item, roomName, unit
  EntityRef : <<data class>> entityId, haDeviceId, translationKey
  ObserveRoomDevicesUseCase : +invoke(roomId) Flow~RoomDevices~
  ObserveDeviceDetailUseCase : +invoke(deviceId) Flow~DeviceDetail?~
  SwitchLampUseCase : +invoke(deviceId, on) AppResult~Unit~
  SetLampBrightnessUseCase : +invoke(deviceId, pct, phase) AppResult~Unit~
  SetLampColourUseCase : +invoke(deviceId, rgb, phase) AppResult~Unit~
  SetLampKelvinUseCase : +invoke(deviceId, kelvin, phase) AppResult~Unit~
  SetLampColourModeUseCase : +invoke(deviceId, white) AppResult~Unit~
  StepRadiatorTargetUseCase : +invoke(deviceId, direction) AppResult~Unit~
  SwitchRadiatorUseCase : +invoke(deviceId, on) AppResult~Unit~
  SetSpeakerPlayingUseCase : +invoke(deviceId, playing) AppResult~Unit~
  SetSpeakerVolumeUseCase : +invoke(deviceId, level, phase) AppResult~Unit~
  SkipSpeakerTrackUseCase : +invoke(deviceId, direction) AppResult~Unit~
  CleanRoomsUseCase : +invoke(deviceId, roomIds) AppResult~Unit~
  StopVacuumUseCase : +invoke(deviceId) AppResult~Unit~
  DockVacuumUseCase : +invoke(deviceId) AppResult~Unit~
  SetVacuumModeUseCase : +invoke(deviceId, mode) AppResult~Unit~
  SetVacuumSuctionUseCase : +invoke(deviceId, level) AppResult~Unit~
  SetVacuumWaterUseCase : +invoke(deviceId, level) AppResult~Unit~
  EntityRegistryEntryDto : <<internal>> entity_id, device_id, platform, translation_key
  ServiceCallDto : <<internal>> domain, service, entityIds, data
  VacuumExtrasDataSource : <<internal>> +registry() AppResult~List~
  VacuumSelectCatalog : <<internal object>> MODE_KEYS, WATER_KEYS, MODE_OPTIONS
  DeviceStateRepositoryImpl : <<internal, changed>> +vacuumExtras
  LampTileUi : <<core:ui>> id, name, level, light, isOn, switchEnabled, isStale
  DeviceRowUi : <<core:ui, changed>> +status, detail, dotTone, dotOff, value, playing
  RoomPanelBodyUi : <<core:ui>> lamps, devices, notInModel
  DeviceControlUi : <<core:ui sealed>> id, enabled
  LampControlUi : <<core:ui>> isOn, switchText, brightness, brightnessText, light, colourModes, colourMode, colour, kelvin, kelvinRange, kelvinText, swatches, selectedSwatch
  RadiatorControlUi : <<core:ui>> targetText, canLower, canRaise, isHeating, caption, switchOn
  SpeakerControlUi : <<core:ui>> title, artist, isPlaying, canPrevious, canNext, volume, volumeText, groupLine
  VacuumControlUi : <<core:ui>> state, dotTone, dotOff, battery, canPickRooms, canStop, canDock, mode, suction, water
  SegmentsUi : <<core:ui>> options, selectedIndex
  SegmentUi : <<core:ui>> id, label
  PickPanelUi : <<core:ui>> pickedNames, rooms
  PickRoomUi : <<core:ui>> roomId, name, picked, enabled
  LampSwatches : <<core:ui object>> colours
  HouseUiState : <<house-view, changed>> +roomBody, control, pick, pickedRoomIds
  HouseAction : <<house-view, changed>> +OnDeviceSwitchToggle, OnPlayPauseClick, OnDevicesAndModelClick, OnBrightnessChange, OnBrightnessChangeFinished, OnColourModeClick, OnColourChange, OnColourChangeFinished, OnKelvinChange, OnKelvinChangeFinished, OnSwatchClick, OnTargetStepClick, OnSkipClick, OnVolumeChange, OnVolumeChangeFinished, OnPickRoomsClick, OnPickRoomClick, OnCleanPickedClick, OnPickDoneClick, OnStopClick, OnDockClick, OnModeSelect, OnSuctionSelect, OnWaterSelect
  HouseEvent : <<house-view, changed>> +OpenDevicesAndModel
  HouseViewModel : <<house-view, changed>> +the 18 use cases above
  ObserveRoomDevicesUseCase ..> RoomDevices
  ObserveDeviceDetailUseCase ..> DeviceDetail
  RoomDevices --> DeviceItem
  DeviceDetail --> DeviceItem
  SwitchLampUseCase --> DeviceStateRepository
  CleanRoomsUseCase --> DeviceStateRepository
  DeviceStateRepositoryImpl ..|> DeviceStateRepository
  DeviceStateRepositoryImpl --> VacuumExtrasDataSource
  VacuumExtrasDataSource ..> EntityRegistryEntryDto
  DeviceStateRepositoryImpl ..> ServiceCallDto : toDto()
  DeviceStateRepositoryImpl ..> EntityRef : toDomain()
  DeviceStateRepositoryImpl ..> VacuumSelectCatalog
  LampControlUi ..|> DeviceControlUi
  RadiatorControlUi ..|> DeviceControlUi
  SpeakerControlUi ..|> DeviceControlUi
  VacuumControlUi ..|> DeviceControlUi
  VacuumControlUi --> SegmentsUi
  SegmentsUi --> SegmentUi
  RoomPanelBodyUi --> LampTileUi
  RoomPanelBodyUi --> DeviceRowUi
  PickPanelUi --> PickRoomUi
  HouseUiState --> RoomPanelBodyUi
  HouseUiState --> DeviceControlUi
  HouseUiState --> PickPanelUi
  HouseViewModel --> ObserveRoomDevicesUseCase
  HouseViewModel --> ObserveDeviceDetailUseCase
```

## New-screen checklist (architecture section 07): no new screen. HouseScreen (house-view) gains one outcome.
| Screen | 1 route | 2 composable<Route> in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|
| HouseScreen | HouseRoute (unchanged) | houseViewGraph (unchanged) | + onOpenDevicesAndModel | AppNavHost (HV-T7c) | houseViewModule (unchanged) |

## Tasks (device-control unit, 5th; C tasks touch core modules only)
C0 Shells (blocking, run first)   Files: every contract type above as an empty shell in its file, DataModule entries. Done when: scripts/verify.sh quick passes.
C1 Domain models and repository   depends: C0   Files: model/DeviceState.kt, DeviceCommand.kt, DeviceControl.kt, RoomDevices.kt, repository/DeviceStateRepository.kt   Covers: R-12.4 (absent fields)   Tests: none of its own (types only; C2 and C4 test them)
C2a Use cases: observe and lamp   depends: C1   parallel: C2b, C3   Files: usecase/ObserveRoomDevices, ObserveDeviceDetail, SwitchLamp, SetLampBrightness, SetLampColour, SetLampKelvin, SetLampColourMode (`UseCase.kt` each)   Covers: R-1.1, R-1.2, R-4.4, R-7.1..R-7.5, R-14.2, R-14.3, R-25.1
   Tests (tier 1): one Test each: order, not-in-model last, stale, group names; DRAGGING vs RELEASED; clamps; colour mode defaults; every failure passed on
C2b Use cases: radiator, speaker, robot   depends: C1   Files: usecase/StepRadiatorTarget, SwitchRadiator, SetSpeakerPlaying, SetSpeakerVolume, SkipSpeakerTrack, CleanRooms, StopVacuum, DockVacuum, SetVacuumMode, SetVacuumSuction, SetVacuumWater   Covers: R-9.2, R-9.4, R-9.5, R-9.6,
   R-10.2..R-10.6, R-11.3, R-12.1..R-12.3, R-12.5, R-21.1, R-21.2   Tests (tier 1): step grid and limits in Celsius, off mode missing, area ids in pick order, no area NOT_FOUND, unlisted level NOT_FOUND
C3 Data mapping   depends: C1   Files: EntityRegistryEntryDto.kt, ServiceCallDto.kt, VacuumSelectCatalog.kt, HaStateMapper.kt, EntityRefMapper.kt, DeviceCommandMapper.kt   Covers: R-7.6, R-7.7, R-8.1, R-9.1, R-9.6, R-9.7, R-10.7, R-11.7, R-12.4, R-12.6, R-23.4, R-23.5
   Tests (tier 2): HaStateMapperTest (each attribute, defaults, colour vs white mode, selects by key, option order), DeviceCommandMapperTest (one per service of the table, every bulb, hvac mode back on, option mapped back)
C4 Repository   depends: C3   Files: VacuumExtrasDataSource.kt, DeviceStateRepositoryImpl.kt, di/DataModule.kt   Covers: R-8.1, R-13.1..R-13.3, R-14.2, R-14.3, R-15.4, R-25.2
   Tests (tier 2): DeviceStateRepositoryImplTest on a test dispatcher (optimistic at once, live at most one per 250 ms with the latest value, final send drops the live value, confirmed by a report, 10 s timeout reverts with TIMEOUT, failed call reverts, unasked report shown, selects merged)
C5 Fake Home Assistant   depends: C3   parallel: C4   Files: fake/FakeHomeAssistantSocket.kt, fake/FakeHomeStates.kt   Covers: mock data of the E2E rows   Tests: FakeHomeAssistantSocketTest (a call gives its state_changed, registry list)
C6 core:ui room content   depends: C0   parallel: C1..C5   Files: LampTileUi.kt, LampTile.kt, DeviceRowUi.kt, DeviceRow.kt, DeviceList.kt, RoomPanelBodyUi.kt, RoomPanelBody.kt, LampSwatches.kt, TagId.kt, strings.xml   Design: "Room panel (phone)", "(tablet)"
   Covers: R-1.3, R-2.1, R-2.2, R-23.1, R-23.3, R-25.3 (look)   Tests (tier 6): LampTile (lit, off, stale, unreachable), DeviceRow (each kind, dot tones, play button), DeviceList, RoomPanelBody (content, empty), font scale 1.5
C7 core:ui device controls   depends: C6, AQ-3   Files: DeviceControlUi.kt, LampPanel.kt, RadiatorPanel.kt, SpeakerPanel.kt, VacuumPanel.kt, DeviceControl.kt, PickPanelUi.kt, PickPanel.kt; core:designsystem AppColorPicker.kt, AppIconButton.kt   Design: "Lamp controls" to "Pick rooms (mode)"
   Covers: R-6.1, R-9.8, R-10.8 (look)   Tests (tier 6): one ScreenshotTest per panel state of the design (lamp colour, white, warmth, off; radiator off, max; speaker alone, grouped; vacuum basic, no rooms; pick none, picked); AppColorPicker and AppIconButton screenshots updated
HV-T7a ViewModel (house-view task)   depends: C2a, C2b, C6, C7   Files: house-view RoomPanelBodyUiMapper.kt, DeviceControlUiMapper.kt, PickPanelUiMapper.kt, HouseViewModel.kt, HouseUiState.kt, HouseAction.kt, HouseEvent.kt   Covers: the house-view additions' rules, R-2..R-5, R-11.1, R-11.2,
   R-11.5, R-11.6, R-13.3 (message), R-19.1, R-20, R-22.1, R-23, R-24   Tests (tier 4): HouseViewModelTest one per new Action (failure -> ShowMessage), pick rules; HouseUiMapperTest (°F "67°", lamp colours, header lights, enabled flags, Unreachable)
HV-T7b Content (house-view task)   depends: HV-T7a   Files: HouseContent.kt, house-view strings.xml, HouseFixtures   Design: all screens of device-control_Approved.md   Tests (tier 5): HouseContentTest (each control sends its Action, hidden controls absent);
   (tier 6): HouseScreenshotTest one per entry of device-control.visual.json (42, house slot empty), plus font scale 1.5 for room-rest, lamp-rest, vacuum-rest
HV-T7c Integration (house-view task)   depends: HV-T7b   Files: HouseScreen.kt, navigation/HouseViewNavigation.kt, shared/.../AppNavHost.kt   Covers: R-1.3 (route)   Tests (tier 7): HouseViewNavigationTest (onOpenDevicesAndModel reaches DevicesAndModelRoute)
C8 Device checks   depends: HV-T7c, C5   Files: none (evidence only)   Covers: E1 to E9; R-14.1, R-15.1..R-15.3, R-16, R-17, R-18 (manual on the device, and the renderer's `check_lamps.py`, bridge 1.6 behaviour)

## End-to-end check (device, build step B2, mockDebug, example home, fake HA connected, rooms linked to areas; launch --wait=8000 first)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1, R-2.1, R-23.1 | living room lamps, floor lamp on | tap id=house_place_room_living_room --wait=1500 | id=device_tile_living_floor_lamp with text=/%/; id=device_tile_dining_pendant |
| E2 | R-25.1, R-25.2 | dining pendant off | tap id=device_tile_switch_dining_pendant --wait=1000 | id=device_tile_dining_pendant text=/%/ (no "Off") |
| E3 | R-25.3, R-7.3 | same | tap id=device_tile_living_floor_lamp --wait=1500; swipe id=lamp_brightness left --wait=1000 | id=lamp_switch; id=lamp_brightness value changed |
| E4 | R-1.2, R-22.1 | hall strip not in the model | tap id=house_place_room_hall --wait=1500; scroll id=house_sheet up; tap id=device_row_ha_example_hall_strip | id=room_not_in_model; then id=lamp_switch |
| E5 | R-9.2, R-9.5 | bedroom radiator 20.0, step 0.5 | tap id=house_place_room_bedroom; scroll id=house_sheet up; tap id=device_row_bedroom_radiator; tap id=radiator_plus --wait=1000 | id=radiator_target text=/20[.,]5/ |
| E6 | R-10.2, R-4.1 | soundbar playing | tap id=house_place_room_living_room; scroll id=house_sheet up; tap id=device_row_soundbar; tap id=speaker_play --wait=1000 | id=speaker_play content description "Play" |
| E7 | R-11.4, R-11.1, R-11.3 | robot docked, CLEAN_AREA | tap id=house_place_room_hall; scroll id=house_sheet up; tap id=device_row_robot_vacuum; tap id=vacuum_pick; tap id=pick_room_bedroom; tap id=pick_clean --wait=1500 | text=Clean 1 room before the last tap; then id=vacuum_state text=Cleaning |
| E8 | R-21.2, R-11.5 | robot cleaning (after E7) | tap id=vacuum_dock --wait=1500; tap id=vacuum_pick; tap id=pick_done | id=vacuum_state text=Returning; id=vacuum_pick again |
| E9 | R-20.1 | office speaker unavailable | tap id=house_place_room_office; scroll id=house_sheet up | id=device_row_office_speaker with text=Unreachable |

## Coverage matrix (every scenario id; viewer check = `../3d-house-renderer/tools/check_lamps.py`, section 14)
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-1.2 | C2a, HV-T7a, HV-T7b | 1, 4, 6 | E1, E4 |
| R-1.3 | C6, HV-T7b, HV-T7c | 5 (OnDevicesAndModelClick), 6 (room-empty), 7 | - (no empty room in the example home) |
| R-2.1, R-2.2, R-3.1, R-3.2, R-3.3, R-4.1, R-4.2, R-4.3, R-4.4, R-5.1, R-5.2 | C2a (R-4.4), C6, HV-T7a, HV-T7b | 1, 4 (mapper), 6 (room-*) | E1, E6 |
| R-6.1, R-7.6, R-7.7, R-9.1, R-9.7, R-9.8, R-10.1, R-10.7, R-10.8, R-11.7, R-12.4, R-12.6 | C3, C7, HV-T7a, HV-T7b | 2, 4, 5 (absent controls), 6 | E3 |
| R-7.1, R-7.2, R-7.3, R-7.4, R-7.5, R-25.1 | C2a, HV-T7a, HV-T7b | 1, 4, 5 | E2, E3 |
| R-8.1 | C3, C4 | 2 | - |
| R-9.2, R-9.3, R-9.4, R-9.5, R-9.6 | C2b, C3, HV-T7a (R-9.3 °F text) | 1, 2, 4, 5 | E5 |
| R-10.2, R-10.3, R-10.4, R-10.5, R-10.6 | C2b, HV-T7a, HV-T7b | 1, 4, 5 | E6 |
| R-11.1, R-11.2, R-11.4, R-11.5, R-11.6 | HV-T7a, HV-T7b, C7 | 4, 5, 6 (vacuum-pick-*) | E7, E8 |
| R-11.3, R-12.1, R-12.2, R-12.3, R-12.5, R-21.1, R-21.2 | C2b, C3, HV-T7a, HV-T7b | 1, 2, 4, 5 | E7, E8 |
| R-13.1, R-13.2, R-13.3, R-15.4, R-25.2 | C4, HV-T7a (message) | 2, 4, 6 (lamp-failed) | E2 |
| R-14.2, R-14.3 | C2a, C4 | 1, 2 (virtual time) | E3 |
| R-14.1, R-15.1, R-15.2, R-15.3, R-16.1, R-16.2, R-17.1, R-17.2, R-18.1, R-18.2, R-18.3 | C8 (viewer, bridge 1.6), HV-T7a (states reach `viewerStates`) | 4, viewer check, manual | - |
| R-19.1, R-22.1 | HV-T7a | 4 (no command, focus kept) | E4 |
| R-20.1, R-20.2 | HV-T7a, HV-T7b | 4, 5, 6 (lamp-unreachable) | E9 |
| R-23.1, R-23.2, R-23.3, R-23.4, R-23.5, R-24.1, R-24.2, R-25.3 | C3 (R-23.4, R-23.5), C6, HV-T7a, HV-T7b | 2, 4, 5, 6 (room-on, room-colour-night-b) | E1, E3 |

## Architecture questions
- AQ-1 [non-blocking]: no `:feature:device-control` module (as daylight, its AQ-2): following house-view AQ-1 (decided), the panels and UI models are core:ui, the operations core:domain use cases, the data core:data; house-view's T7 is the only screen work. RoomPanelBody and PickPanel go to core:ui too (house-view and vacuum).
- AQ-2 [blocking] (house-view T13 only; house-view AQ-2): the bridge cannot mark several rooms or frame the whole house with marks. Until it can: "Pick rooms" uses `focusRoom(null)`, the picks show as checks in PickPanel's rows, `markedRoomIds` waits for T13; nothing is drawn over the model.
- AQ-3 [non-blocking]: ADR-1 draft amendments (with house-view AQ-3): `AppColorPicker` gains `onChangeFinished: () -> Unit = {}` (R-14.3 for colour and warmth); `AppIconButton` gains `onRepeat: (() -> Unit)? = null` (radiator hold-to-repeat). No new component.
- AQ-4 [non-blocking]: mop mode and water level are integration-specific `select` entities. The catalog holds the keys checked in roborock and ecovacs; other robots show no Mode or Water until the catalog grows (R-12.4 holds). Level labels are the option keys made readable ("mop_intensity" values), no translation fetch.
- AQ-5 [non-blocking]: the times the spec leaves to the plan: values while dragging every 250 ms (R-14.2), confirmation within 10 s (R-13.3). A command that changes nothing (play while playing) gets no state report, so the successful call confirms it.
- AQ-6 [non-blocking]: spec gap: in "Pick rooms", a room linked to no Home Assistant area cannot be cleaned (`clean_area` takes area ids). Plan: its row is disabled and a tap on it in the model does nothing; an area the robot has not mapped fails as a command.
- AQ-7 [non-blocking]: core:ui cannot see core:domain (section 03), so each consumer maps RoomDevices and DeviceDetail itself (house-view here; rooms, heating, speakers, vacuum later). The phrases they use are core:ui strings to keep the words the same.
- AQ-8 [non-blocking]: house-view grows by 4 state fields, 24 actions, 1 event, 18 use cases and 1 graph lambda (listed above, house-view's names); the overview reconciles them with house-view's plan.

## Review checklist (for the human)
- Contracts express the spec, the diagram matches them? Every layer present (DTO, domain, repository, use cases, UI models, house-view state), a mapper per model pair, routing only through lambdas?
- Core growth: every new type has two or more users (house-view, rooms, heating, speakers, vacuum) or is core:data internal; no new module, no ADR (only ADR-1 amendments, AQ-3). Timings (AQ-5) and the select catalog (AQ-4) acceptable?
