# Plan: quick-actions
Spec: delivery/Phase_1_Spec/openspec/specs/quick-actions/spec.md (R-1 to R-27, 52 scenarios)   Design: delivery/Phase_2_Design/quick-actions_Approved.md (`quick-actions.visual.json`, 21 entries)
Depends on: _foundation (Contracts, ADR-1), ha-connection (ConnectionStatus), house-view (HouseUiState, HomePanelUi, QuickActionTileUi, HouseAction.OnQuickActionClick/OnRoomSwitchToggle, HouseEvent.ShowMessage, tags), device-control (DeviceState and DeviceCommand
  additions, `DeviceCommand.applyTo`, `toDto`, DeviceControlRules, RoomPanelBody, `toTagId`, FakeHomeStates), device-linking (Device `inModel`, `ha:` devices with a roomId), settings (LocalDataRepository use) (Contracts sections). Built 10th; house-view T8 runs in this unit as HV-T8a/b after Q0 to Q6.
Module: none of its own (AQ-1). Both screens of the design are house-view's home panel and room panel; the rules, the saved states and the commands are core (house-view shows them, assistant R-2.1 and R-12.2 run and undo them: rule of two, foundation AQ-1 decided 2026-11-30).
Core modules used: core:domain, core:data, core:database, core:network (fake), core:ui, core:designsystem (ADR-1 amendment, AQ-3)   Reload: no screen of its own; HouseScreen keeps `WhileSubscribed(5_000)`
Checked 2026-11-30 (home-assistant/core `dev`): climate state = hvac mode, attribute `preset_mode`; `climate.set_temperature` (`temperature`, optional `hvac_mode`), `set_hvac_mode` (`hvac_mode`), `set_preset_mode` (`preset_mode`, feature PRESET_MODE); `light.turn_on` `brightness_pct`,
  `rgb_color`, `color_temp_kelvin`; `media_player.media_play`/`media_pause`; `vacuum.start`/`return_to_base`; vacuum state attributes are only `fan_speed` (+ `fan_speed_list`): Home Assistant reports no room the robot is cleaning (AQ-2). Compose: `LineBreak.Heading` (commonMain,
  balanced lines); `org.jetbrains.compose.resources.PluralStringResource`, `pluralStringResource(resource, quantity, vararg formatArgs)`.

## Files
core:domain `core/domain/src/commonMain/kotlin/com/twinhaus/core/domain/`: model/QuickAction.kt (QuickActionKey, QuickAction, RadiatorWording, QuickActionOutcome), model/QuickActionSnapshot.kt (QuickActionSnapshot, SavedDevice, SavedDeviceState, SavedDeviceStatus, QuickActionTarget),
  model/QuickActionRules.kt, model/DeviceState.kt and model/DeviceCommand.kt (changed), repository/QuickActionRepository.kt, usecase/ObserveQuickActionsUseCase.kt, RunQuickActionUseCase.kt, UndoQuickActionUseCase.kt;
  tests commonTest QuickActionRulesTest, ObserveQuickActionsUseCaseTest, RunQuickActionUseCaseTest, UndoQuickActionUseCaseTest
core:database `core/database/src/commonMain/kotlin/com/twinhaus/core/database/`: QuickActionSnapshotEntity.kt, QuickActionDeviceEntity.kt, QuickActionSnapshotWithDevices.kt, QuickActionDao.kt, AppDatabase.kt (changed), Migrations.kt (changed), di/DatabaseModule.kt; test androidHostTest QuickActionDaoTest
core:data `core/data/src/commonMain/kotlin/com/twinhaus/core/data/`: local/dto/SavedDeviceStateDto.kt, mapper/QuickActionSnapshotMapper.kt, repository/QuickActionRepositoryImpl.kt, mapper/HaStateMapper.kt, mapper/DeviceCommandMapper.kt, repository/LocalDataRepositoryImpl.kt (changed), di/DataModule.kt;
  tests commonTest QuickActionRepositoryImplTest, QuickActionSnapshotMapperTest, HaStateMapperTest, DeviceCommandMapperTest, LocalDataRepositoryImplTest (extended)
core:network `core/network/src/commonMain/kotlin/com/twinhaus/core/network/fake/`: FakeHomeAssistantSocket.kt, FakeHomeStates.kt (changed); test FakeHomeAssistantSocketTest (extended)
core:ui `core/ui/src/commonMain/kotlin/com/twinhaus/core/ui/`: UiText.kt (changed); test androidHostTest UiTextTest
core:designsystem (ADR-1 amendment, AQ-3): component/AppActionTile.kt, AppActionTileScreenshotTest
house-view (HV-T8, its files, package `com.twinhaus.feature.houseview`): presentation/model/QuickActionTileUi.kt, QuickActionTileUiMapper.kt; presentation/house/HouseViewModel.kt, HouseUiState.kt, HouseContent.kt, components/HomePanel.kt, components/QuickActionGrid.kt (new);
  composeResources/values/strings.xml; tests HouseViewModelTest, HouseUiMapperTest, HouseFixtures (one HouseUiState per entry of quick-actions.visual.json), HouseContentTest, HouseScreenshotTest
Changes outside: none in `shared` (no route, graph, lambda or Koin module of its own). No navigation test (no graph function: section 10, tier 7 has nothing to reach).

## Contracts (signatures only; this section is the source of truth)
core:domain (changed; device-control's types gain members, AQ-7): `DeviceState.Radiator` + `hvacMode: String, presetMode: String?` (the entity state and `preset_mode`: R-27.1); `DeviceCommand` + `TurnOnLamp(brightnessPct: Int?, rgb: Int?, kelvin: Int?)` (one `light.turn_on`, R-11.1),
  `SetClimateMode(hvacMode: String, targetCelsius: Double?)` (`set_temperature` with `hvac_mode`, or `set_hvac_mode` when targetCelsius is null), `SetPresetMode(preset: String)` (`set_preset_mode`). `applyTo` gives their optimistic states (R-12.1).
Domain (core:domain, new): `QuickActionKey(roomId: String?, kind: DeviceKind) { val id: String }` (null = whole house; id `house_<kind>` or `room_<roomId>_<kind>`, kind in lower case); `enum RadiatorWording { OFF, LOWEST, MIXED }` (R-23);
  `QuickAction(key: QuickActionKey, isSwitched: Boolean, radiatorWording: RadiatorWording?)` (wording only for RADIATOR); `QuickActionOutcome(key: QuickActionKey, isUndo: Boolean, changedCount: Int, failedCount: Int)`;
  `enum QuickActionTarget { LAMP_OFF, RADIATOR_OFF, RADIATOR_LOWEST, SPEAKER_PAUSED, VACUUM_DOCKED }`; `sealed interface SavedDeviceState { Lamp(isOn: Boolean, brightnessPct: Int?, rgb: Int?, kelvin: Int?); Radiator(hvacMode: String, presetMode: String?, targetCelsius: Double?);
  Speaker(playback: Playback); Vacuum(activity: VacuumActivity) }`; `enum SavedDeviceStatus { PENDING, HELD, RELEASED }`; `SavedDevice(deviceId: String, before: SavedDeviceState, target: QuickActionTarget, status: SavedDeviceStatus)`;
  `QuickActionSnapshot(key: QuickActionKey, takenAt: Instant, devices: List<SavedDevice>)` (`kotlin.time.Instant`)   Errors: none (a save that fails is `AppError.Local`)
Rules: `object QuickActionRules { val KIND_ORDER: List<DeviceKind>; fun scope(home: Home, key: QuickActionKey): List<Device>; fun targetFor(state: DeviceState): QuickActionTarget?; fun isAt(target: QuickActionTarget, state: DeviceState): Boolean; fun save(state: DeviceState): SavedDeviceState?;
  fun actCommand(target: QuickActionTarget, state: DeviceState): DeviceCommand?; fun restoreCommands(before: SavedDeviceState, target: QuickActionTarget): List<DeviceCommand>; fun radiatorWording(states: List<DeviceState>): RadiatorWording }`:
  - scope: house = every device of the kind, also not in the model (R-1.2, R-25.1); room = `roomId == key.roomId && inModel` (R-2.2, R-25.2); VACUUM in a room: the robot placed there (R-17.1, R-17.3; R-17.2 waits for AQ-2). KIND_ORDER lamp, radiator, speaker, vacuum.
  - targetFor: Lamp LAMP_OFF; Radiator `hasOffMode` RADIATOR_OFF else RADIATOR_LOWEST (R-5); Speaker SPEAKER_PAUSED; Vacuum VACUUM_DOCKED; Unavailable null (not saved, no command, not in the wording: AQ-4).
  - isAt: LAMP_OFF `!isOn`; RADIATOR_OFF `isOff`; RADIATOR_LOWEST `!isOff && targetCelsius == minCelsius`; SPEAKER_PAUSED playback not PLAYING; VACUUM_DOCKED activity RETURNING or DOCKED.
  - actCommand (null when `isAt` already, R-19): SetOn(false) (lamp R-4.1; radiator off mode R-5.1), SetTargetTemperature(minCelsius) (R-5.2), SetPlaying(false) (R-6.1), ReturnToDock (R-7.1).
  - restoreCommands (empty when `before` already is at the target: R-11.2, R-11.5, R-16.2): TurnOnLamp(before's brightness, rgb, kelvin) (R-11.1); SetClimateMode(hvacMode, targetCelsius) then SetPresetMode(presetMode) when set (R-11.3, R-27.1); SetPlaying(true) (R-11.4); StartCleaning only when
    `before.activity == CLEANING` (R-16.1). radiatorWording: all with off mode OFF, none LOWEST, else MIXED; no radiator with a state: OFF (R-23.1..R-23.3).
Repository: `interface QuickActionRepository { fun observeSnapshots(): Flow<List<QuickActionSnapshot>>; suspend fun save(snapshot: QuickActionSnapshot): AppResult<Unit>` (replaces the one with the same key)`; suspend fun setStatus(actionId: String, deviceIds: List<String>, status: SavedDeviceStatus):
  AppResult<Unit>; suspend fun delete(actionId: String): AppResult<Unit> }` (stored in the database: R-21.2)
Use cases (core:domain `usecase/`, `operator fun invoke`): `ObserveQuickActionsUseCase(observeHome: ObserveHomeUseCase, observeDeviceStates: ObserveDeviceStatesUseCase, repository: QuickActionRepository, clock: Clock) { operator fun invoke(roomId: String?): Flow<List<QuickAction>> }`
  (one per kind of KIND_ORDER with a device in scope, R-1.1, R-2.1, R-18.1; `isSwitched` = the key's snapshot has a HELD or PENDING device, R-9.1, R-19.1, R-22; side effect: a HELD device no longer `isAt` its target is set RELEASED, for good (R-20.1, R-21.1); a snapshot without HELD or PENDING
  devices is deleted; a PENDING device older than `DeviceControlRules.CONFIRM_TIMEOUT` counts as HELD (a run cut by a restart));
  `RunQuickActionUseCase(observeHome: ObserveHomeUseCase, observeDeviceStates: ObserveDeviceStatesUseCase, sendDeviceCommand: SendDeviceCommandUseCase, repository: QuickActionRepository, clock: Clock) { suspend operator fun invoke(actionId: String): AppResult<QuickActionOutcome> }`:
  reads home and states once (`first()`), saves the snapshot of every device in scope (PENDING when `actCommand` is not null, else HELD) and only then sends (R-10.1, R-3.1: no question); a failed save returns its Failure and sends nothing; commands go out in parallel (`async` in `coroutineScope`,
  R-12.1 through DeviceStateRepository); after them: succeeded HELD, failed RELEASED (their model reverts: R-13.1, R-24.1, R-24.3); Success(outcome with the counts, R-24.2) even when some failed (AQ-6);
  `UndoQuickActionUseCase(observeDeviceStates: ObserveDeviceStatesUseCase, sendDeviceCommand: SendDeviceCommandUseCase, repository: QuickActionRepository, clock: Clock) { suspend operator fun invoke(actionId: String): AppResult<QuickActionOutcome> }`: each HELD device (PENDING as above) still `isAt` its
  target gets its `restoreCommands` (R-9.2, R-11, R-20.2, R-22.2, R-27.1; one device's commands in order, devices in parallel); RELEASED ones nothing (R-20.1, R-24.3); then the snapshot is deleted; no snapshot: Success(0, 0) and nothing sent (R-19.2).
core:database: `@Entity QuickActionSnapshotEntity(@PrimaryKey actionId: String, roomId: String?, kind: String, takenAtMillis: Long)`; `@Entity(primaryKeys = ["actionId", "deviceId"], foreignKeys = [snapshot, onDelete CASCADE]) QuickActionDeviceEntity(actionId: String, deviceId: String, beforeJson: String,
  target: String, status: String)`; `QuickActionSnapshotWithDevices(@Embedded snapshot: QuickActionSnapshotEntity, @Relation(parentColumn = "actionId", entityColumn = "actionId") devices: List<QuickActionDeviceEntity>)`;
  `@Dao interface QuickActionDao { @Transaction fun observeAll(): Flow<List<QuickActionSnapshotWithDevices>>; @Transaction suspend fun replace(snapshot: QuickActionSnapshotEntity, devices: List<QuickActionDeviceEntity>); suspend fun setStatus(actionId: String, deviceIds: List<String>, status: String);
  suspend fun delete(actionId: String); suspend fun deleteAll() }`; `AppDatabase` + `abstract fun quickActionDao(): QuickActionDao`, version + 1 with a migration that creates both tables (number from the overview, AQ-7).
core:data (internal): `@Serializable sealed interface SavedDeviceStateDto { @SerialName("lamp") Lamp(isOn: Boolean, brightnessPct: Int? = null, rgb: Int? = null, kelvin: Int? = null); @SerialName("radiator") Radiator(hvacMode: String, presetMode: String? = null, targetCelsius: Double? = null);
  @SerialName("speaker") Speaker(playback: String); @SerialName("vacuum") Vacuum(activity: String) }` (the `beforeJson` column); QuickActionSnapshotMapper.kt: `QuickActionSnapshot.toEntity(): QuickActionSnapshotEntity`, `SavedDevice.toEntity(actionId: String): QuickActionDeviceEntity`,
  `QuickActionSnapshotWithDevices.toDomain(): QuickActionSnapshot?` (null for an unreadable row; `beforeJson` written and read with the file's private `Json`), `SavedDeviceState.toDto(): SavedDeviceStateDto`, `SavedDeviceStateDto.toDomain(): SavedDeviceState`; `QuickActionRepositoryImpl(quickActionDao: QuickActionDao, dispatchers: DispatcherProvider)
  : QuickActionRepository` (`safeDbCall`); HaStateMapper reads `hvacMode` (state) and `presetMode`; DeviceCommandMapper maps the three new commands; LocalDataRepositoryImpl: `deleteHomeCopy` and `deleteEverything` also call `quickActionDao.deleteAll()`.
core:network fake (mock, invented): FakeHomeAssistantSocket answers `set_preset_mode` and `set_temperature` with `hvac_mode`; FakeHomeStates: `light.example_hall_strip` on at start (R-25.1 row), office radiator in mode `auto` with preset `comfort` (R-27.1), the rest as device-control's.
core:ui (changed): `UiText` + `class PluralResource(val res: PluralStringResource, val quantity: Int, vararg val args: Any)` (messages with a count; `asString()` uses `pluralStringResource`).
core:designsystem (ADR-1 amendment, AQ-3): `AppActionTile` label up to two lines (`maxLines = 2`, `LineBreak.Heading`, inside `size-tile`); Switched sets `Modifier.semantics { selected = true }` (E2E selector). Signature unchanged.
House-view additions (HV-T8, house-view's names; replaces its provisional `ObserveHomeQuickActionsUseCase`, `RunQuickActionUseCase(): AppResult<Unit>`, `SwitchRoomLightsUseCase`, AQ-7): `QuickActionTileUi(id: String, label: UiText, icon: AppIcons, state: AppActionTileState)` (unchanged);
  `HouseUiState` + `roomActions: List<QuickActionTileUi> = emptyList()` (Room level; Home uses `homePanel.actions`; Zone and Device levels none: R-26.1); `HouseViewModel` + `observeQuickActions: ObserveQuickActionsUseCase, runQuickAction: RunQuickActionUseCase, undoQuickAction: UndoQuickActionUseCase`.
  Mappers (QuickActionTileUiMapper.kt): `QuickAction.toTileUi(isOffline: Boolean): QuickActionTileUi` (label per the design's word table: house "All lights off", "All radiators off" / "All radiators to lowest" / "Turn radiators down", "Pause speakers", "Robot to dock"; room without "All": R-8.1, R-8.2, R-23;
  icon of the kind, `Undo` when switched; state Disabled when offline (R-14.1, R-14.2; AQ-3), else Switched or Default); `QuickActionOutcome.toMessageOrNull(): UiText?` (null when failedCount is 0; plural "Couldn't switch off 2 lights", "Couldn't turn down 2 radiators", "Couldn't pause 1 speaker",
  "Couldn't send the robot to its dock"; undo "Couldn't bring back 2 lights", "Couldn't start the robot again": R-13.2, R-24.2). Rules: `OnQuickActionClick(actionId)`: the tile Switched -> undo, else run, at once (R-3.1, R-9.2); a tap on an id still running is ignored;
  the outcome's message -> `ShowMessage`; a Failure -> `ShowMessage(error.toUiText())`. `OnRoomSwitchToggle(roomId, on)`: off -> run `QuickActionKey(roomId, LAMP).id`, on -> undo it (house-view R-19.3, AQ-5). Tiles disabled send nothing.
  Composable (house-view components): `QuickActionGrid(tiles: List<QuickActionTileUi>, onTileClick: (String) -> Unit, modifier: Modifier = Modifier)` (2 columns `minmax(0, 1fr)`, gap `space-2`, gutter `space-6`, odd last tile keeps its column: R-18); HomePanel shows it under the head; HouseContent at Room level
  between LevelPanelHead and RoomPanelBody, `space-4` above the devices; phone sheet at rest: head and the first tile row (design "Changed in draw mode").
Test tags: `house_action_<actionId.toTagId()>` (house-view's pattern, e.g. `house_action_house_lamp`, `house_action_room_hall_vacuum`); switched tiles expose `selected`.
Koin: core:data `dataModule`: `singleOf(::QuickActionRepositoryImpl) { bind<QuickActionRepository>() }`, `factoryOf(::ObserveQuickActionsUseCase)`, `factoryOf(::RunQuickActionUseCase)`, `factoryOf(::UndoQuickActionUseCase)`; core:database `databaseModule`: `single { get<AppDatabase>().quickActionDao() }`.
DTO: SavedDeviceStateDto (column JSON, not remote)   Entity: QuickActionSnapshotEntity, QuickActionDeviceEntity   Route, Graph, Screen of its own: none

## Class diagram (drawn from the contracts above; foundation and device-control types used by name, composables and mapper functions are not drawn; changed types show their added members only)
```mermaid
classDiagram
  direction LR
  DeviceState : <<sealed, changed>> Radiator+hvacMode, presetMode
  DeviceCommand : <<sealed, changed>> +TurnOnLamp(brightnessPct, rgb, kelvin), SetClimateMode(hvacMode, targetCelsius), SetPresetMode(preset)
  UiText : <<core:ui, changed>> +PluralResource(res, quantity, args)
  QuickActionKey : <<data class>> roomId, kind, id
  RadiatorWording : <<enum>> OFF, LOWEST, MIXED
  QuickAction : <<data class>> key, isSwitched, radiatorWording
  QuickActionOutcome : <<data class>> key, isUndo, changedCount, failedCount
  QuickActionTarget : <<enum>> LAMP_OFF, RADIATOR_OFF, RADIATOR_LOWEST, SPEAKER_PAUSED, VACUUM_DOCKED
  SavedDeviceState : <<sealed>> Lamp(isOn, brightnessPct, rgb, kelvin), Radiator(hvacMode, presetMode, targetCelsius), Speaker(playback), Vacuum(activity)
  SavedDeviceStatus : <<enum>> PENDING, HELD, RELEASED
  SavedDevice : <<data class>> deviceId, before, target, status
  QuickActionSnapshot : <<data class>> key, takenAt, devices
  QuickActionRules : <<object>> KIND_ORDER, scope(), targetFor(), isAt(), save(), actCommand(), restoreCommands(), radiatorWording()
  QuickActionRepository : <<interface>> observeSnapshots() Flow, save(snapshot) AppResult, setStatus(actionId, deviceIds, status) AppResult, delete(actionId) AppResult
  ObserveQuickActionsUseCase : +invoke(roomId) Flow~List~QuickAction~~
  RunQuickActionUseCase : +invoke(actionId) AppResult~QuickActionOutcome~
  UndoQuickActionUseCase : +invoke(actionId) AppResult~QuickActionOutcome~
  QuickActionRepositoryImpl : <<internal>> quickActionDao, dispatchers
  SavedDeviceStateDto : <<internal sealed>> Lamp, Radiator, Speaker, Vacuum
  QuickActionDao : <<Dao>> observeAll(), replace(), setStatus(), delete(), deleteAll()
  QuickActionSnapshotEntity : <<Entity>> actionId, roomId, kind, takenAtMillis
  QuickActionDeviceEntity : <<Entity>> actionId, deviceId, beforeJson, target, status
  QuickActionSnapshotWithDevices : <<relation>> snapshot, devices
  QuickActionTileUi : <<house-view>> id, label, icon, state
  HouseUiState : <<house-view, changed>> +roomActions
  HouseViewModel : <<house-view, changed>> +observeQuickActions, runQuickAction, undoQuickAction
  QuickAction --> QuickActionKey
  QuickAction --> RadiatorWording
  QuickActionOutcome --> QuickActionKey
  QuickActionSnapshot --> QuickActionKey
  QuickActionSnapshot --> SavedDevice
  SavedDevice --> SavedDeviceState
  SavedDevice --> QuickActionTarget
  SavedDevice --> SavedDeviceStatus
  ObserveQuickActionsUseCase --> QuickActionRepository
  ObserveQuickActionsUseCase ..> QuickActionRules
  ObserveQuickActionsUseCase ..> QuickAction
  RunQuickActionUseCase --> QuickActionRepository
  RunQuickActionUseCase ..> QuickActionRules
  RunQuickActionUseCase ..> DeviceCommand
  UndoQuickActionUseCase --> QuickActionRepository
  UndoQuickActionUseCase ..> QuickActionRules
  RunQuickActionUseCase ..> QuickActionOutcome
  UndoQuickActionUseCase ..> QuickActionOutcome
  QuickActionRepository ..> QuickActionSnapshot
  QuickActionRepositoryImpl ..|> QuickActionRepository
  QuickActionRepositoryImpl --> QuickActionDao
  QuickActionRepositoryImpl ..> SavedDeviceStateDto : toDto()
  QuickActionRepositoryImpl ..> QuickActionSnapshot : toDomain()
  QuickActionDao ..> QuickActionSnapshotWithDevices
  QuickActionSnapshotWithDevices --> QuickActionSnapshotEntity
  QuickActionSnapshotWithDevices --> QuickActionDeviceEntity
  HouseViewModel --> ObserveQuickActionsUseCase
  HouseViewModel --> RunQuickActionUseCase
  HouseViewModel --> UndoQuickActionUseCase
  HouseViewModel ..> QuickActionTileUi : toTileUi()
  HouseUiState --> QuickActionTileUi
  QuickActionTileUi ..> UiText
```

## New-screen checklist (architecture section 07): no new screen, route, lambda or ViewModel. HouseScreen (house-view) is unchanged in navigation.
| Screen | 1 route | 2 composable<Route> in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|
| HouseScreen | HouseRoute (unchanged) | houseViewGraph (unchanged) | unchanged | unchanged | houseViewModule (unchanged) |

## Tasks (quick-actions unit, 10th; Q tasks touch core modules only)
Q0 Shells (blocking, run first)   Files: every contract type above as an empty shell in its file, the DataModule and DatabaseModule entries. Done when: scripts/verify.sh quick passes.
Q1 Domain models and rules   depends: Q0   Files: model/QuickAction.kt, model/QuickActionSnapshot.kt, model/QuickActionRules.kt, model/DeviceState.kt, model/DeviceCommand.kt   Covers: R-1.2, R-2.2, R-4.1, R-5.1, R-5.2, R-6.1, R-7.1, R-11.1..R-11.5, R-16.1, R-16.2, R-17.1, R-17.3, R-23.1..R-23.3,
   R-25.1, R-25.2, R-27.1   Tests (tier 1): QuickActionRulesTest (scope house and room, not in the model, robot placed; each target, isAt, actCommand null when already there; each restore list; wording all, none, mixed, unavailable left out)
Q2 Use cases   depends: Q1   parallel: Q3, Q4   Files: repository/QuickActionRepository.kt, usecase/ObserveQuickActionsUseCase.kt, RunQuickActionUseCase.kt, UndoQuickActionUseCase.kt   Covers: R-1.1, R-2.1, R-3.1, R-9.1, R-9.2, R-10.1, R-12.1, R-13.1, R-18.1, R-19.1, R-19.2, R-20.1, R-20.2,
   R-21.1, R-22.1, R-22.2, R-24.1, R-24.3   Tests (tier 1, Mokkery): saved before the first send (verifySuspend order), save failure sends nothing, partial failure counts and statuses, released for good, deleted when nothing held, PENDING aged by a test clock, undo of an unknown id,
   room and house snapshots apart (R-22), order of a radiator's two commands
Q3 Database   depends: Q0   parallel: Q2, Q4   Files: QuickActionSnapshotEntity.kt, QuickActionDeviceEntity.kt, QuickActionSnapshotWithDevices.kt, QuickActionDao.kt, AppDatabase.kt, Migrations.kt, di/DatabaseModule.kt   Covers: R-21.2 (storage)
   Tests (tier 3): QuickActionDaoTest (in-memory, BundledSQLiteDriver: replace keeps one per actionId, cascade delete, setStatus on some devices, observeAll emits after each write, deleteAll)
Q4 Data   depends: Q1, Q3   Files: local/dto/SavedDeviceStateDto.kt, mapper/QuickActionSnapshotMapper.kt, repository/QuickActionRepositoryImpl.kt, mapper/HaStateMapper.kt, mapper/DeviceCommandMapper.kt, repository/LocalDataRepositoryImpl.kt, di/DataModule.kt   Covers: R-11.1, R-11.3, R-21.2, R-27.1
   Tests (tier 2): QuickActionRepositoryImplTest (DAO mocked: mapping both ways, unreadable row skipped, errors wrapped), QuickActionSnapshotMapperTest (each SavedDeviceState round trip), HaStateMapperTest (hvacMode, presetMode), DeviceCommandMapperTest (the three services and their applyTo), LocalDataRepositoryImplTest
Q5 Fake Home Assistant   depends: Q4   Files: fake/FakeHomeAssistantSocket.kt, fake/FakeHomeStates.kt   Covers: mock data of E1 to E7   Tests: FakeHomeAssistantSocketTest (set_preset_mode, set_temperature with hvac_mode give their state_changed)
Q6 Shared UI pieces   depends: Q0, AQ-3   parallel: Q1..Q5   Files: core:ui UiText.kt; core:designsystem component/AppActionTile.kt   Covers: R-8.2 (two lines), R-23.2 (look)   Tests: UiTextTest (PluralResource one and other); (tier 6) AppActionTileScreenshotTest (two balanced lines, switched, font scale 1.5)
HV-T8a ViewModel (house-view task)   depends: Q2, Q6, house-view AQ-6 (OnRoomSwitchToggle only)   Files: house-view QuickActionTileUi.kt, QuickActionTileUiMapper.kt, HouseViewModel.kt, HouseUiState.kt, strings.xml (words and plurals)   Covers: R-3.1, R-8.1, R-8.2, R-9.1, R-9.2, R-13.2, R-14.1, R-14.2, R-23.1..R-23.4, R-24.2, R-26.1
   Tests (tier 4): HouseViewModelTest (OnQuickActionClick runs or undoes by tile state, no dialog; running id ignored; message with the count, none without failures; Failure -> ShowMessage; OnRoomSwitchToggle off and on; Home, Room, Zone and Device levels; offline disables and reconnect enables); HouseUiMapperTest (every word, icon, state, message)
HV-T8b Content (house-view task)   depends: HV-T8a   Files: components/QuickActionGrid.kt, components/HomePanel.kt, HouseContent.kt, HouseFixtures   Design: "Home level (whole-house actions)", "Room panel (room actions)"   Covers: R-1.1, R-2.1, R-15.1, R-18.1, R-21.2 (look)
   Tests (tier 5): HouseContentTest (each tile sends OnQuickActionClick with its id, disabled tiles send nothing, three tiles keep the grid, room tiles above the devices); (tier 6): HouseScreenshotTest one per entry of quick-actions.visual.json (21, house slot empty), plus font scale 1.5 for home-lowest and room-rest
Q7 Device checks   depends: HV-T8b, Q5   Files: none (evidence only)   Covers: E1 to E7
Q8 Robot cleaning a room   depends: AQ-2 (and the vacuum plan's answer)   Files: model/QuickActionRules.kt, QuickActionRulesTest, ObserveQuickActionsUseCaseTest   Covers: R-17.2   Tests (tier 1): the tile appears while the robot cleans the room and goes when it stops

## End-to-end check (device, build step B2, mockDebug, example home, fake HA connected, rooms linked to areas; launch --wait=8000 first)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1, R-23.3, R-8.1 | 7 lamps, 4 radiators (bathroom without off), 3 speakers, robot | none | id=house_action_house_lamp, id=house_action_house_radiator text=Turn radiators down, id=house_action_house_speaker text=Pause speakers, id=house_action_house_vacuum |
| E2 | R-3.1, R-4.1, R-9.1, R-25.1 | floor lamp on, hall strip (not in the model) on | tap id=house_action_house_lamp --wait=2000; tap id=house_place_room_hall --wait=1500; scroll id=house_sheet up | no dialog; id=house_action_house_lamp selected=true before the second tap; id=device_row_ha_example_hall_strip text=/Off/ |
| E3 | R-9.2, R-11.1, R-11.2 | after E2 | tap id=house_head_close --wait=1500; tap id=house_action_house_lamp --wait=2000; tap id=house_place_room_living_room --wait=1500 | id=house_action_house_lamp selected=false; id=device_tile_living_floor_lamp text=/%/; id=device_tile_dining_pendant text=/Off/ |
| E4 | R-17.1, R-18.1, R-25.2, R-2.1 | robot placed in the hall, hall strip not in the model | tap id=house_place_room_hall --wait=1500 | id=house_action_room_hall_vacuum text=Robot to dock; no id=house_action_room_hall_lamp, _radiator, _speaker |
| E5 | R-5.2, R-8.2, R-23.2 | bathroom radiator without off mode | tap id=house_place_room_bathroom --wait=1500; tap id=house_action_room_bathroom_radiator --wait=2000 | text=Radiators to lowest; then selected=true |
| E6 | R-2.2, R-6.1 | soundbar playing | tap id=house_place_room_living_room --wait=1500; tap id=house_action_room_living_room_speaker --wait=2000; scroll id=house_sheet up | id=device_row_play_soundbar content description Play; id=device_row_office_speaker unchanged |
| E7 | R-21.2, R-11.4 | after E6 | force-stop; launch --wait=8000; tap id=house_place_room_living_room --wait=1500; tap id=house_action_room_living_room_speaker --wait=2000 | selected=true after the launch; then id=device_row_play_soundbar content description Pause |

## Coverage matrix (every scenario id)
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-2.1, R-18.1 | Q2, HV-T8b | 1, 5, 6 | E1, E4 |
| R-1.2, R-2.2, R-25.1, R-25.2 | Q1 | 1 | E2, E4, E6 |
| R-3.1 | Q2, HV-T8a | 1, 4 (no confirmation state) | E2 |
| R-4.1, R-5.1, R-5.2, R-6.1, R-7.1 | Q1, Q2 | 1 | E2, E5, E6 |
| R-8.1, R-8.2, R-23.1, R-23.2, R-23.3, R-23.4 | Q1, Q6, HV-T8a, HV-T8b | 1, 4 (mapper), 6 (home-lowest, home-mixed-night, room-lowest) | E1, E5 |
| R-9.1, R-9.2, R-19.1, R-19.2 | Q2, HV-T8a | 1, 4, 6 (home-switched) | E2, E3 |
| R-10.1 | Q2 | 1 (save before the first send) | - |
| R-11.1, R-11.2, R-11.3, R-11.4, R-11.5, R-27.1 | Q1, Q2, Q4 | 1, 2 | E3, E7 |
| R-12.1, R-12.2, R-13.1 | Q2 (through device-control's DeviceStateRepository: optimistic, confirmed, reverted) | 1, 2 (device-control C4) | E2 |
| R-13.2, R-24.2 | HV-T8a | 4, 6 (home-failed-night, room-failed-night) | - |
| R-14.1, R-14.2 | HV-T8a, HV-T8b | 4, 6 (home-offline-night, room-offline-night) | - (the fake cannot drop the connection) |
| R-15.1 | HV-T8b | 6 (home-rest-tablet, home-switched-night-tablet) | - |
| R-16.1, R-16.2 | Q1, Q2 | 1 | - |
| R-17.1, R-17.3 | Q1, HV-T8b | 1, 6 (room-hall-night) | E4 |
| R-17.2 | Q8 (AQ-2) | 1 | - |
| R-20.1, R-20.2, R-21.1, R-22.1, R-22.2 | Q2 | 1 | - |
| R-21.2 | Q3, Q4, HV-T8b | 2, 3 | E7 |
| R-24.1, R-24.3 | Q2 | 1 | - |
| R-26.1 | HV-T8a | 4 (Zone level has no actions) | - |

## Architecture questions
- AQ-1 [non-blocking]: no `:feature:quick-actions` module (as device-control AQ-1 and daylight AQ-2): the home and room panels are house-view's, the rules and saved states are core (house-view and assistant); QuickActionGrid has one user and stays in house-view (the design's "feature-local Actions").
- AQ-2 [blocking] (Q8, R-17.2 only): Home Assistant reports no room a robot is cleaning (checked above). Proposal for the vacuum plan: core:domain `DeviceState.Vacuum` + `cleaningAreaIds: List<String>`, filled by core:data from the areas of the last `clean_area` the app sent while the robot stays CLEANING
  (a schedule run by Home Assistant is not seen). Until answered, a room shows "Robot to dock" only where the robot is placed.
- AQ-3 [non-blocking]: ADR-1 draft amendment: `AppActionTile` label on two balanced lines and `selected` semantics when Switched. Design open point 2 (switched while not connected) is not drawn: proposal a `SwitchedDisabled` state (switched look, `text-tertiary`); until then such a tile shows Disabled.
- AQ-4 [non-blocking]: spec gaps the rules settle: every command fails (design open point 1): the tile goes back only when no device stays held (devices already at the target keep it switched, R-19); the message is the count message of R-24.2, not "Couldn't switch off the lights".
  An unavailable device gets no command, is not saved and does not count for the radiator wording.
- AQ-5 [non-blocking]: house-view R-19.3 switches to on: undo of the room's lights action; when it is not switched nothing is sent and the switch stays as the lamps are.
- AQ-6 [non-blocking]: review rule "use cases stop at the first failure" (section 08): Run and Undo send per device and count the failures, because R-24 asks for it; the result is Success with the counts, a Failure only when the snapshot cannot be saved or read.
- AQ-7 [non-blocking]: names for the overview: `DeviceState.Radiator.hvacMode/presetMode`, `DeviceCommand.TurnOnLamp/SetClimateMode/SetPresetMode` (heating may add the same), `UiText.PluralResource`, the AppDatabase version and migration number (device-linking takes 2; rooms, heating, speakers, vacuum may take more);
  house-view's provisional quick-actions names are replaced as listed under "House-view additions".

## Review checklist (for the human)
- Contracts express the spec, the diagram matches them? Every layer present (entity, column DTO, domain, repository, use cases, UI model, house-view state), a mapper per model pair, no route of its own?
- Core growth: every new type has two users (house-view, assistant) or is core:data/core:database internal; no new module, no ADR (only ADR-1 amendments, AQ-3). The saved-state rules (PENDING, HELD, RELEASED) acceptable?
