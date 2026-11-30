# Plan: device-linking
Spec: delivery/Phase_1_Spec/openspec/specs/device-linking/spec.md (R-2 to R-28, 112 scenarios)   Design: delivery/Phase_2_Design/device-linking_Approved.md (`device-linking.visual.json`). Depends on: _foundation, ha-connection (`ConnectionStatus`, onConnected), house-view (`HouseRoute`, `houseViewGraph`), settings (`onOpenDevicesAndModel`; settings T14 runs in T14 here) (Contracts sections). Built 4th.
Module: `feature/device-linking/` = `:feature:device-linking` (`kmp.feature`), package `com.twinhaus.feature.devicelinking`   Screens: 7 (LinkingGate, LinkingSetup, PlaceMarker, DevicesAndModel, DevicePage, ModelRoom, Pick)   Core modules used: core:common, core:domain, core:network, core:ui, core:designsystem, core:houseviewer   Reload: `WhileSubscribed(5_000)`; LinkingSetup, PlaceMarker, DevicePage `Lazily` (a setup in progress, a name being edited); LinkingGate only routes
Checked 2026-11-30 (home-assistant/core `dev`): WebSocket `config/label_registry/list|create|update|delete` (`name` unique, `description`; writes `require_admin`, list not), `config/entity_registry/list` (`id`, `entity_id`, `name`, `original_name`, `area_id`, `device_id`, `labels`) and `/update` (`labels`, `name`; admin), `config/area_registry/list|update` (`labels`, `name`; admin), `config/device_registry/list|update` (`name_by_user`; admin); events `label_registry_updated`, `entity_registry_updated`, `area_registry_updated`, `device_registry_updated` (in `SUBSCRIBE_ALLOWLIST`: non-admins get them); `light.turn_on` `flash: short` (`FLASH = 8`), `media_player.play_media` `announce` (`MEDIA_ANNOUNCE = 1048576`), `vacuum.locate` (`LOCATE = 512`); Room 2.8.5 `Migration(1, 2)` over `SQLiteConnection`, room-testing `MigrationTestHelper` (developer.android.com).
## Files
Feature `feature/device-linking/src/commonMain/kotlin/com/twinhaus/feature/devicelinking/`: domain/model/HaRegistry.kt (HaArea, HaDevice, HaEntity, HaRegistry), LinkingSetup.kt (SetupScope, RoomChoice, LinkingSetup), Choices.kt (GuessSource, Choice, ChoiceList, PickTarget, LinkOutcome, `nameScore`, `GOOD_NAME_MATCH`),
  LinkOverview.kt (LinkOverview, LinkingAccess); domain/repository/RegistryRepository.kt; domain/usecase/ one file per use case (18); data/remote/RegistryRemoteDataSource.kt, dto/RegistryDtos.kt; data/mapper/AreaMapper.kt, HaDeviceMapper.kt, HaEntityMapper.kt, RegistryMapper.kt; data/repository/RegistryRepositoryImpl.kt
- presentation/model/ChoiceRowUi.kt + ChoiceRowUiMapper.kt, DeviceStepUi.kt + DeviceStepUiMapper.kt, DeviceGroupUi.kt + DeviceGroupUiMapper.kt, PickGroupUi.kt + PickGroupUiMapper.kt, DeviceRowUiMapper.kt, ViewerStateMapper.kt; presentation/<screen>/ `X{Screen,Content,ViewModel,UiState,Action,Event}.kt` for setup/
  (+ components/RoomsStep, AreaStep, DeviceStep, PickStep, EmptyStep, DoneStep, NotLinkedStep, SetupActions), place/ (+ components/PlaceStep), devices/, device/, room/, pick/; gate/ (Screen, ViewModel, UiState, Event); navigation/DeviceLinkingNavigation.kt, di/DeviceLinkingModule.kt, composeResources/values/strings.xml. Tests: commonTest: one `<UseCase>Test` each, RegistryRepositoryImplTest, one `<X>ViewModelTest` each, DeviceLinkingFixtures (one UiState per visual.json entry but `banner-*`); androidHostTest: `<X>ContentTest`, `<X>ScreenshotTest` per screen with Content.
Core modules (only what this feature adds; rule of two: AQ-4): core:domain `Links.kt` (RoomLink, DeviceLink, ModelSpot, PlacedMarker, HomeLinks, `entityDeviceId`, `String.entityRegistryIdOrNull`), `LinkRepository.kt`, `ObserveNewModelDevicesUseCase.kt`, `Home.kt`;
  core:data `LinkRepositoryImpl.kt`, `dto/LabelDto.kt`, `mapper/LinkLabelMapper.kt`, `mapper/LinkEntityMapper.kt`, `ManifestMapper.kt`, `HomeRepositoryImpl.kt`, `DeviceStateRepositoryImpl.kt`, `LocalDataRepositoryImpl.kt`, `di/DataModule.kt`; core:database `DeviceLinkEntity.kt`, `MarkerEntity.kt`, `LinkDao.kt`,
  `AppDatabase.kt`, `Migrations.kt`, `schemas/`; core:datastore `LinkingPreferences.kt`, `LinkingPreferencesImpl.kt`, `di/DatastoreModule.kt`; core:network `fake/FakeHomeAssistantSocket.kt`; core:ui `device/DeviceRowUi.kt`, `device/DeviceRow.kt` (foundation OQ-1, first user); each with its tests. Changes outside the
  feature module: settings.gradle.kts, shared/build.gradle.kts, shared/.../navigation/AppNavHost.kt, shared/.../di/KoinInit.kt; house-view hv-T15 (AQ-5). Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/DeviceLinkingNavigationTest.kt
## Contracts (signatures only; this section is the source of truth)
core:domain (new): `RoomLink(roomId: String, areaId: String?)`; `DeviceLink(modelDeviceId: String, entityRegistryIds: List<String>, groupName: String?)`; `ModelSpot(roomId: String, x: Double, y: Double, z: Double)` (glTF metres); `PlacedMarker(entityRegistryId: String, spot: ModelSpot)`; `HomeLinks(rooms: List<RoomLink>,
  devices: List<DeviceLink>, markers: List<PlacedMarker>)`; `fun entityDeviceId(entityRegistryId: String): String` ("ha:<id>"), `fun String.entityRegistryIdOrNull(): String?`; `interface LinkRepository { fun observeLinks(): Flow<HomeLinks>` (the phone's copy, R-28.3)`; suspend fun refresh(): AppResult<HomeLinks>; suspend fun
  saveRoomLinks(links: List<RoomLink>): AppResult<Unit>; suspend fun saveDeviceLink(link: DeviceLink): AppResult<Unit>; suspend fun removeDeviceLink(modelDeviceId: String): AppResult<Unit>; suspend fun saveMarker(marker: PlacedMarker): AppResult<Unit>; suspend fun removeMarker(entityRegistryId: String): AppResult<Unit>;
  fun observeKnownModelDeviceIds(): Flow<Set<String>?>; suspend fun markModelDevicesKnown(ids: Set<String>): AppResult<Unit> }`; `ObserveNewModelDevicesUseCase(observeHome, observeHomeConnection, repository: LinkRepository) { operator fun invoke(): Flow<List<String>> }` (ids not in the known set; empty if never written or not admin).
core:domain (changed): `Device` gains `modelName: String?` (null: not in the model), `manifestEntityId: String?`, `marker: ModelSpot?`; `Room` gains `modelName: String`. `Room.name` = linked area's name, else the model's (R-21.1, R-21.3); `Device.name` = group name, else Home Assistant name, else the model's (R-21.2, R-19.8); a linkable entity linked to no model device is `Device(id = entityDeviceId(registryId), inModel = false, roomId = the first room in manifest order its area is linked to)` (R-13, R-16.6).
core:data (internal): `LinkRepositoryImpl(socket: HomeAssistantSocket, linkDao: LinkDao, preferences: LinkingPreferences, dispatchers: DispatcherProvider)` (labels `twinhaus-device-<id>`, `twinhaus-room-<id>` on entities and areas, `twinhaus-marker-<registry id>`: AQ-2; refreshes the copy on start and on the four
  registry events, last write wins: R-27); `@Serializable LabelDto(label_id: String, name: String, description: String?)`, `@Serializable LinkLabelDescriptionDto(v: Int = 1, groupName: String? = null, roomId: String? = null, x: Double? = null, y: Double? = null, z: Double? = null)`; mappers `List<LabelDto>.toDomain(
  entityLabels: Map<String, List<String>>, areaLabels: Map<String, List<String>>): HomeLinks` (LinkLabelMapper.kt), `RoomLink.toEntity()`, `DeviceLink.toEntities()`, `PlacedMarker.toEntity()`, each entity's `toDomain()` (LinkEntityMapper.kt). HomeRepositoryImpl adds names, not-in-model devices, markers and the rebuild rules
  (R-15.1, R-16.5; R-17.6, R-17.7: a manifest device naming a marker's entity takes its link); DeviceStateRepositoryImpl: a command reaches every bulb, a lamp is on if any bulb is, at the bulbs that are on (R-11.3..R-11.5), `ha:` ids accepted (R-13.2); LocalDataRepositoryImpl clears LinkingPreferences.
core:datastore: `interface LinkingPreferences { val knownModelDeviceIds: Flow<Set<String>?>; suspend fun setKnownModelDeviceIds(ids: Set<String>) }`, internal `LinkingPreferencesImpl`. core:database: `DeviceLinkEntity(@PrimaryKey entityRegistryId: String, modelDeviceId: String, groupName: String?)` (was entityId: R-14.1);
  `MarkerEntity(@PrimaryKey entityRegistryId: String, roomId: String, x: Double, y: Double, z: Double)`; `LinkDao` gains `fun observeMarkers(): Flow<List<MarkerEntity>>; @Transaction suspend fun replaceAll(rooms: List<RoomLinkEntity>, devices: List<DeviceLinkEntity>, markers: List<MarkerEntity>)`; `AppDatabase`
  version 2, `MIGRATION_1_2` (recreates the link copy, refilled at the next sync). core:ui: `DeviceRowUi(id: String, name: String, summary: String?, icon: AppIcons, light: Color? = null, isStale: Boolean = false)`; `@Composable fun DeviceRow(row: DeviceRowUi, trailing: AppRowTrailing, onClick: (() -> Unit)?, modifier: Modifier = Modifier)`.
DTO (internal): `AreaDto(area_id: String, name: String)`, `HaDeviceDto(id: String, name: String?, name_by_user: String?, area_id: String?)`, `EntityRegistryDto(id: String, entity_id: String, name: String?, original_name: String?, area_id: String?, device_id: String?, labels: List<String>)`, `EntityStateDto(entity_id: String, state: String, attributes: JsonObject)`, `RegistrySnapshotDto(areas, devices, entities, states)`   Entity: core:database above   Errors: none (ha-connection AQ-2); refusals are `LinkOutcome`
Domain: `HaArea(id: String, name: String)`; `HaDevice(id: String, name: String, areaId: String?)`; `HaEntity(registryId: String, entityId: String, name: String, kind: DeviceKind, areaId: String?, deviceId: String?, canFlash: Boolean, canAnnounce: Boolean, isPlaying: Boolean)` (registry entry with its state;
  `friendly_name`; area its own, else its device's); `HaRegistry(areas: List<HaArea>, devices: List<HaDevice>, entities: List<HaEntity>)` (four kinds only: R-2); `enum SetupScope { ALL, NEW_DEVICES, ONE_DEVICE }`; `RoomChoice(room: Room, suggestedAreaId: String?, isLinkedBefore: Boolean)`; `LinkingSetup(registry:
  HaRegistry, rooms: List<RoomChoice>, devices: List<Device>, links: HomeLinks)` (room by room: R-7.1); `enum GuessSource { LINKED_BEFORE, HOUSE_FILE, NAME_MATCH, LIST }`; `Choice(id: String, name: String, areaName: String?, inMatchedArea: Boolean, takenBy: String?, isCurrent: Boolean)`; `ChoiceList(title: String,
  source: GuessSource, guess: List<String>, choices: List<Choice>)` (matched area first, then the rest, best score first; empty: R-8.5); `enum PickTarget { DEVICE_ENTITY, DEVICE_BULB, ROOM_AREA, ENTITY_DEVICE }`; `enum LinkOutcome { LINKED, ENTITY_TAKEN, ONE_ENTITY_ONLY }`; `fun nameScore(a: String, b: String): Double`,
  `const val GOOD_NAME_MATCH = 0.5` (Dice coefficient of character bigrams, lower-cased, accent-folded: OQ-6); `LinkingAccess(isAdmin: Boolean, isConnected: Boolean) { val canChange: Boolean }`; `LinkOverview(linked: Int, total: Int, notLinked: List<Device>, rooms: List<Pair<Room, List<Device>>>, otherDevices: List<Device>, notInModel: List<Device>)`.
Repository: `interface RegistryRepository { suspend fun loadRegistry(): AppResult<HaRegistry>; fun observeRegistry(): Flow<HaRegistry>; suspend fun renameDevice(deviceId: String, name: String): AppResult<Unit>; suspend fun renameEntity(entityId: String, name: String): AppResult<Unit>; suspend fun flash(entityIds: List<String>): AppResult<Unit>; suspend fun blink(entityIds: List<String>): AppResult<Unit>; suspend fun playSound(entity: HaEntity): AppResult<Unit>; suspend fun locate(entityId: String): AppResult<Unit> }`
Data (internal): `RegistryRemoteDataSource(socket: HomeAssistantSocket) { suspend fun snapshot(): AppResult<RegistrySnapshotDto>; fun changes(): Flow<Unit>; suspend fun updateDevice(deviceId: String, nameByUser: String): AppResult<Unit>; suspend fun updateEntityName(entityId: String, name: String): AppResult<Unit>;
  suspend fun callService(domain: String, service: String, entityIds: List<String>, data: JsonObject): AppResult<Unit> }`; `RegistryRepositoryImpl(remote, dispatchers)` (flash: `light.turn_on` `flash: short` to all bulbs; blink: `light.toggle` 4 times 1 s apart, ending as it was; playSound: `announce: true` when
  supported, else `media_pause` if playing, `play_media`, `media_play` after it, sound: AQ-3; locate: `vacuum.locate`); mappers `AreaDto.toDomain()`, `HaDeviceDto.toDomain()`, `EntityRegistryDto.toDomain(state: EntityStateDto, devices: List<HaDevice>): HaEntity?`, `RegistrySnapshotDto.toDomain(): HaRegistry`.
Use cases (`operator fun invoke`; `links` = LinkRepository, `registry` = RegistryRepository): `LoadLinkingSetupUseCase(registry, links, observeHome)(scope: SetupScope, deviceId: String?): AppResult<LinkingSetup>` (reads the registries: R-4.1, R-20; NEW_DEVICES and ONE_DEVICE skip the rooms);
  `RankCandidatesUseCase()(device: Device, areaId: String?, setup: LinkingSetup, chosen: Map<String, List<String>>): AppResult<ChoiceList>`; `SaveRoomLinksUseCase(links)(rooms: List<RoomLink>): AppResult<Unit>`; `LinkDeviceUseCase(links, observeHome)(modelDeviceId: String, entityRegistryIds: List<String>):
  AppResult<LinkOutcome>` (R-11.6, R-11.7); `UnlinkDeviceUseCase(links)(modelDeviceId: String): AppResult<Unit>`; `IdentifyCandidateUseCase(registry)(kind: DeviceKind, entities: List<HaEntity>): AppResult<Unit>` (flash or blink, sound, locate; radiator: Success); `FinishLinkingUseCase(links, observeHome)(): AppResult<Unit>`
  (every model device known); `ShouldStartLinkingUseCase(links, observeHomeConnection, finishLinking)(): AppResult<Boolean>` (true for an administrator without links; links there: marked known, false); `ReconcileLinksUseCase(links, observeHome)(): AppResult<Unit>` (writes the rebuild rules back, administrator only);
  `ObserveLinkOverviewUseCase(observeHome)(): Flow<LinkOverview>`; `ObserveLinkingAccessUseCase(observeHomeConnection, observeConnectionStatus)(): Flow<LinkingAccess>`; `ObserveRegistryUseCase(registry)(): Flow<HaRegistry>`; `ObservePickChoicesUseCase(observeHome, registry, rankCandidates)(target: PickTarget, id: String):
  Flow<ChoiceList>`; `ApplyPickUseCase(linkDevice, saveRoomLinks, observeHome)(target: PickTarget, id: String, choiceId: String?): AppResult<LinkOutcome>`; `RenameHaDeviceUseCase(registry)(entityId: String, name: String): AppResult<Unit>` (its device, else the entity: AQ-6); `RenameGroupUseCase(links)(modelDeviceId:
  String, name: String): AppResult<Unit>`; `PlaceMarkerUseCase(links)(marker: PlacedMarker): AppResult<Unit>`; `RemoveMarkerUseCase(links)(entityRegistryId: String): AppResult<Unit>`. Foundation: ObserveHomeUseCase, ObserveHomeConnectionUseCase, ObserveConnectionStatusUseCase, ObserveDeviceStatesUseCase.
UI models: `ChoiceRowUi(id: String, title: String, subtitle: UiText?, value: UiText?, icon: AppIcons?, takenBy: String?, isChosen: Boolean)` (rooms, areas, facts, choices); `PickGroupUi(title: UiText, rows: List<ChoiceRowUi>)`; `DeviceGroupUi(title: UiText, rows: List<DeviceRowUi>, note: UiText?)`;
  `DeviceStepUi(title: String, summary: UiText, section: UiText, candidates: List<DeviceRowUi>, canAddBulb: Boolean, radiatorNote: Boolean, confirmLabel: UiText?, linkLabel: UiText, isConfirming: Boolean)` (confirm: "Flash it", "Flash all", "Play a sound", "Play its sound", none for a radiator).
  Mappers: `RoomChoice.toUi(areas)`, `HaArea.toUi(sharedWith, isChosen)`, `Choice.toUi()`, `ChoiceList.toGroupsUi()`, `HaEntity.toRowUi(areaName)`, `Device.toRowUi(summary)`, `DeviceKind.toIcon()`, `LinkOverview.toGroupsUi()`, `Room.toRowUi()`, `DeviceStatus.toViewerState(): ViewerDeviceState?`. Gate: `sealed interface LinkingGateUiState { data object Checking }`; Event `StartSetup`, `OpenHome`; `LinkingGateViewModel(shouldStartLinking, reconcileLinks)`; `LinkingGateScreen(onSetupNeeded, onOpenHome)` (a failure opens home).
Setup: `LinkingSetupUiState(step: SetupStepUi = Loading, canChange: Boolean = true, focusRoomId: String? = null, viewerStates: Map<String, ViewerDeviceState> = emptyMap(), freeArea: ViewerPadding? = null, isSaving: Boolean = false)`; `sealed interface SetupStepUi { Loading; Unreadable; Rooms(rows: List<ChoiceRowUi>);
  Area(title: String, rows: List<ChoiceRowUi>, noneChosen: Boolean); Device(device: DeviceStepUi); Pick(title: String, summary: UiText, groups: List<PickGroupUi>); Nothing(title: String, body: UiText); Done(title: UiText, notLinked: List<DeviceRowUi>, notInModel: List<DeviceRowUi>); NotLinked(title: String, summary: UiText) }`;
  Action `OnRoomClick(roomId)`, `OnRoomsContinueClick`, `OnSkipSetupClick`, `OnRetryClick`, `OnAreaClick(areaId: String?)`, `OnAreaBackClick`, `OnConfirmClick`, `OnLinkClick`, `OnCandidateClick(index: Int)`, `OnAddBulbClick`, `OnPickClick(id)`, `OnSkipDeviceClick`, `OnNothingContinueClick`, `OnCloseClick`, `OnDoneClick`,
  `OnLinkThisDeviceClick`, `OnBack`, `OnFreeAreaChange(padding: ViewerPadding)`; Event `LeaveToHome`, `Back`, `ShowMessage(text: UiText)`; `LinkingSetupViewModel(loadLinkingSetup, rankCandidates, saveRoomLinks, linkDevice, identifyCandidate, finishLinking, observeLinkOverview, observeLinkingAccess, observeDeviceStates, savedStateHandle)` (ALL, NEW_DEVICES: finishLinking, then LeaveToHome; ONE_DEVICE: Back); `LinkingSetupScreen(onOpenHome, onBack)`; `LinkingSetupContent(state, onAction, house: @Composable () -> Unit)`.
Place: `PlaceMarkerUiState(title: String = "", roomName: String = "", spot: ModelSpot? = null, canChange: Boolean = false, isSaving: Boolean = false)` (spot goes to the viewer, nothing formatted); Action `OnSpotTap(roomId: String, x: Double, y: Double, z: Double)`, `OnMarkerDrag(roomId: String, x: Double,
  y: Double, z: Double)`, `OnRemoveClick`, `OnDoneClick`, `OnCancelClick`, `OnFreeAreaChange(padding)`; Event `Back`, `ShowMessage(text)`; `PlaceMarkerViewModel(observeHome, observeRegistry, observeLinkingAccess, placeMarker, removeMarker, savedStateHandle)`; `PlaceMarkerScreen(onBack)`; `PlaceMarkerContent(state, onAction, house)`.
DevicesAndModel: `DevicesAndModelUiState(showRooms: Boolean = false, setupLine: UiText? = null, canStartSetup: Boolean = false, setupNote: UiText? = null, groups: List<DeviceGroupUi> = emptyList(), rooms: List<ChoiceRowUi> = emptyList(), isOffline: Boolean = false)`; Action `OnSetupClick`, `OnTabClick(index: Int)`,
  `OnDeviceClick(deviceId)`, `OnRoomClick(roomId)`, `OnBackClick`; Event `OpenSetup`, `OpenDevice(deviceId)`, `OpenModelRoom(roomId)`, `Back`; `DevicesAndModelViewModel(observeLinkOverview, observeLinkingAccess, reconcileLinks)`; `DevicesAndModelScreen(onOpenSetup, onOpenDevice, onOpenModelRoom, onBack)`.
DevicePage (a model device, a not-in-model entity or one bulb; id = Device.id or `entityDeviceId`): `DevicePageUiState(title: String = "", nameInput: String = "", fieldLabel: UiText? = null, reason: UiText? = null, section: UiText? = null, facts: List<ChoiceRowUi> = emptyList(), bulbs: List<DeviceRowUi> =
  emptyList(), isMulti: Boolean = false, isInModel: Boolean = true, placeLine: UiText? = null, canRename: Boolean = false, canChange: Boolean = false, isOffline: Boolean = false, isSaving: Boolean = false, renameFailed: Boolean = false, confirmUnlink: Boolean = false)`; Action `OnNameChange(value)`, `OnNameSubmit`,
  `OnChangeLinkClick`, `OnAddBulbClick`, `OnBulbClick(id)`, `OnRemoveClick`, `OnUnlinkConfirm`, `OnUnlinkDismiss`, `OnPlaceClick`, `OnLinkToModelClick`, `OnBackClick`; Event `OpenPick(target: PickTarget, id: String)`, `OpenDevice(id)`, `OpenPlaceMarker(id)`, `Back`; `DevicePageViewModel(observeHome, observeRegistry, observeLinkingAccess, renameHaDevice, renameGroup, unlinkDevice, savedStateHandle)`; `DevicePageScreen(onOpenPick, onOpenDevice, onPlaceMarker, onBack)`.
ModelRoom: `ModelRoomUiState(title: String = "", areaName: UiText? = null, modelName: String = "", canRename: Boolean = false, renameReason: UiText? = null, canChange: Boolean = false)`; Action `OnAreaClick`, `OnRenameClick`, `OnBackClick`; Event `OpenPick(target, id)`, `OpenRename(roomId)`, `Back`;
  `ModelRoomViewModel(observeHome, observeLinkingAccess, savedStateHandle)`; `ModelRoomScreen(onOpenPick, onRenameRoom, onBack)`. Pick: `PickUiState(title: String = "", groups: List<PickGroupUi> = emptyList(), canChange: Boolean = false, isSaving: Boolean = false)`; Action `OnChoiceClick(id)`, `OnNoneClick`,
  `OnBackClick`; Event `Back`, `ShowMessage(text)`; `PickViewModel(observePickChoices, applyPick, observeLinkingAccess, savedStateHandle)`; `PickScreen(onBack)`. Pages: `XContent(state, onAction)`; failures to an `AppSnackbarHost`; a failed rename keeps the old name with the Note (R-19.6, R-19.7).
Routes: `@Serializable data object LinkingGateRoute`, `DevicesAndModelRoute`; `data class LinkingSetupRoute(val scope: SetupScope, val deviceId: String? = null)`, `PlaceMarkerRoute(val deviceId: String)`, `DevicePageRoute(val deviceId: String)`, `ModelRoomRoute(val roomId: String)`, `PickRoute(val target: PickTarget, val id: String)`.
Graph: `fun NavGraphBuilder.deviceLinkingGraph(onSetupNeeded: () -> Unit, onOpenHome: () -> Unit, onOpenSetup: (scope: SetupScope, deviceId: String?) -> Unit, onOpenDevice: (deviceId: String) -> Unit, onOpenModelRoom: (roomId: String) -> Unit, onOpenPick: (target: PickTarget, id: String) -> Unit,
  onPlaceMarker: (deviceId: String) -> Unit, onRenameRoom: (roomId: String) -> Unit, onBack: () -> Unit)`. shared: onSetupNeeded -> LinkingSetupRoute(ALL) `popUpTo<LinkingGateRoute> { inclusive = true }`; onOpenHome -> HouseRoute `popUpTo(0) { inclusive = true }`; the open lambdas and onPlaceMarker -> their routes;
  onRenameRoom -> the rooms plan's rename route (T17; until then a no-op); onBack -> `navigateUp()`. Also: ha-connection's onConnected -> LinkingGateRoute (popUpTo(0)); settings' onOpenDevicesAndModel -> DevicesAndModelRoute; hv-T15 onLinkNewDevices -> LinkingSetupRoute(NEW_DEVICES), onLinkDevice(id) -> LinkingSetupRoute(ONE_DEVICE, id).
Test tags: `linking_rooms`, `linking_room_<index>`, `linking_continue`, `linking_skip`, `linking_retry`, `linking_area_<index>`, `linking_area_none`, `linking_device`, `linking_candidate_<index>`, `linking_add_bulb`, `linking_confirm`, `linking_link`, `linking_skip_device`, `linking_close`, `linking_pick_<index>`, `linking_nothing`, `linking_done`,
  `linking_done_button`, `linking_offer_link`; `place_panel`, `place_done`, `place_remove`, `place_cancel`; `dlm_setup`, `dlm_tabs`, `dlm_device_<index>`, `dlm_room_<index>`; `device_name`, `device_change`, `device_add_bulb`, `device_bulb_<index>`, `device_remove`, `device_remove_confirm`, `device_reason`, `device_place`, `device_link_model`;
  `room_area`, `room_rename`; `pick_item_<index>`, `pick_none`; hv-T15 `house_new_devices`. Koin: `deviceLinkingModule`: `singleOf(::RegistryRemoteDataSource)`, `singleOf(::RegistryRepositoryImpl) { bind<RegistryRepository>() }`, `factoryOf` x18 use cases, `viewModelOf` x7; core: `dataModule` binds LinkRepositoryImpl and `factoryOf(::ObserveNewModelDevicesUseCase)`, `datastoreModule` binds LinkingPreferencesImpl.
## Class diagram (drawn from the contracts above; foundation types used by name, functions and composables are not drawn)
```mermaid
classDiagram
  RoomLink : +roomId, areaId
  DeviceLink : +modelDeviceId, entityRegistryIds, groupName
  ModelSpot : +roomId, x, y, z
  PlacedMarker : +entityRegistryId, spot
  HomeLinks : +rooms, devices, markers
  LinkRepository : <<interface>> +observeLinks(), refresh(), saveRoomLinks(links), saveDeviceLink(link), removeDeviceLink(id), saveMarker(marker), removeMarker(id), observeKnownModelDeviceIds(), markModelDevicesKnown(ids)
  ObserveNewModelDevicesUseCase : +invoke() Flow~List~String~~
  LinkRepositoryImpl ..|> LinkRepository
  LabelDto : +label_id, name, description
  LinkLabelDescriptionDto : +v, groupName, roomId, x, y, z
  DeviceLinkEntity : +entityRegistryId, modelDeviceId, groupName
  MarkerEntity : +entityRegistryId, roomId, x, y, z
  LinkDao : +observeMarkers(), replaceAll(rooms, devices, markers)
  LinkingPreferences : <<interface>> +knownModelDeviceIds, setKnownModelDeviceIds(ids)
  LinkingPreferencesImpl ..|> LinkingPreferences
  DeviceRowUi : <<core:ui>> id, name, summary, icon, light, isStale
  HaArea : +id, name
  HaDevice : +id, name, areaId
  HaEntity : +registryId, entityId, name, kind, areaId, deviceId, canFlash, canAnnounce, isPlaying
  HaRegistry : +areas, devices, entities
  SetupScope : <<enum>> ALL, NEW_DEVICES, ONE_DEVICE
  RoomChoice : +room, suggestedAreaId, isLinkedBefore
  LinkingSetup : +registry, rooms, devices, links
  GuessSource : <<enum>> LINKED_BEFORE, HOUSE_FILE, NAME_MATCH, LIST
  Choice : +id, name, areaName, inMatchedArea, takenBy, isCurrent
  ChoiceList : +title, source, guess, choices
  PickTarget : <<enum>> DEVICE_ENTITY, DEVICE_BULB, ROOM_AREA, ENTITY_DEVICE
  LinkOutcome : <<enum>> LINKED, ENTITY_TAKEN, ONE_ENTITY_ONLY
  LinkingAccess : +isAdmin, isConnected, canChange
  LinkOverview : +linked, total, notLinked, rooms, otherDevices, notInModel
  RegistryRepository : <<interface>> +loadRegistry(), observeRegistry(), renameDevice(deviceId, name), renameEntity(entityId, name), flash(entityIds), blink(entityIds), playSound(entity), locate(entityId)
  RegistryRepositoryImpl ..|> RegistryRepository
  RegistryRemoteDataSource : +snapshot(), changes(), updateDevice(deviceId, nameByUser), updateEntityName(entityId, name), callService(domain, service, entityIds, data)
  RegistrySnapshotDto : +areas, devices, entities, states
  AreaDto : +area_id, name
  HaDeviceDto : +id, name, name_by_user, area_id
  EntityRegistryDto : +id, entity_id, name, original_name, area_id, device_id, labels
  EntityStateDto : +entity_id, state, attributes
  LoadLinkingSetupUseCase : +invoke(scope, deviceId) AppResult~LinkingSetup~
  RankCandidatesUseCase : +invoke(device, areaId, setup, chosen) AppResult~ChoiceList~
  SaveRoomLinksUseCase : +invoke(rooms) AppResult~Unit~
  LinkDeviceUseCase : +invoke(modelDeviceId, entityRegistryIds) AppResult~LinkOutcome~
  UnlinkDeviceUseCase : +invoke(modelDeviceId) AppResult~Unit~
  IdentifyCandidateUseCase : +invoke(kind, entities) AppResult~Unit~
  FinishLinkingUseCase : +invoke() AppResult~Unit~
  ShouldStartLinkingUseCase : +invoke() AppResult~Boolean~
  ReconcileLinksUseCase : +invoke() AppResult~Unit~
  ObserveLinkOverviewUseCase : +invoke() Flow~LinkOverview~
  ObserveLinkingAccessUseCase : +invoke() Flow~LinkingAccess~
  ObserveRegistryUseCase : +invoke() Flow~HaRegistry~
  ObservePickChoicesUseCase : +invoke(target, id) Flow~ChoiceList~
  ApplyPickUseCase : +invoke(target, id, choiceId) AppResult~LinkOutcome~
  RenameHaDeviceUseCase : +invoke(entityId, name) AppResult~Unit~
  RenameGroupUseCase : +invoke(modelDeviceId, name) AppResult~Unit~
  PlaceMarkerUseCase : +invoke(marker) AppResult~Unit~
  RemoveMarkerUseCase : +invoke(entityRegistryId) AppResult~Unit~
  ChoiceRowUi : +id, title, subtitle, value, icon, takenBy, isChosen
  PickGroupUi : +title, rows
  DeviceGroupUi : +title, rows, note
  DeviceStepUi : +title, summary, section, candidates, canAddBulb, radiatorNote, confirmLabel, linkLabel, isConfirming
  LinkingGateUiState : <<sealed>> Checking
  LinkingGateEvent : <<sealed>> StartSetup, OpenHome
  LinkingGateViewModel : +state, events
  LinkingSetupUiState : +step, canChange, focusRoomId, viewerStates, freeArea, isSaving
  SetupStepUi : <<sealed>> Loading, Unreadable, Rooms, Area, Device, Pick, Nothing, Done, NotLinked
  LinkingSetupAction : <<sealed>> OnRoomClick, OnRoomsContinueClick, OnSkipSetupClick, OnRetryClick, OnAreaClick, OnAreaBackClick, OnConfirmClick, OnLinkClick, OnCandidateClick, OnAddBulbClick, OnPickClick, OnSkipDeviceClick, OnNothingContinueClick, OnCloseClick, OnDoneClick, OnLinkThisDeviceClick, OnBack, OnFreeAreaChange
  LinkingSetupEvent : <<sealed>> LeaveToHome, Back, ShowMessage
  LinkingSetupViewModel : +state, events, onAction(action)
  PlaceMarkerUiState : +title, roomName, spot, canChange, isSaving
  PlaceMarkerAction : <<sealed>> OnSpotTap, OnMarkerDrag, OnRemoveClick, OnDoneClick, OnCancelClick, OnFreeAreaChange
  PlaceMarkerEvent : <<sealed>> Back, ShowMessage
  PlaceMarkerViewModel : +state, events, onAction(action)
  DevicesAndModelUiState : +showRooms, setupLine, canStartSetup, setupNote, groups, rooms, isOffline
  DevicesAndModelAction : <<sealed>> OnSetupClick, OnTabClick, OnDeviceClick, OnRoomClick, OnBackClick
  DevicesAndModelEvent : <<sealed>> OpenSetup, OpenDevice, OpenModelRoom, Back
  DevicesAndModelViewModel : +state, events, onAction(action)
  DevicePageUiState : +title, nameInput, fieldLabel, reason, section, facts, bulbs, isMulti, isInModel, placeLine, canRename, canChange, isOffline, isSaving, renameFailed, confirmUnlink
  DevicePageAction : <<sealed>> OnNameChange, OnNameSubmit, OnChangeLinkClick, OnAddBulbClick, OnBulbClick, OnRemoveClick, OnUnlinkConfirm, OnUnlinkDismiss, OnPlaceClick, OnLinkToModelClick, OnBackClick
  DevicePageEvent : <<sealed>> OpenPick, OpenDevice, OpenPlaceMarker, Back
  DevicePageViewModel : +state, events, onAction(action)
  ModelRoomUiState : +title, areaName, modelName, canRename, renameReason, canChange
  ModelRoomAction : <<sealed>> OnAreaClick, OnRenameClick, OnBackClick
  ModelRoomEvent : <<sealed>> OpenPick, OpenRename, Back
  ModelRoomViewModel : +state, events, onAction(action)
  PickUiState : +title, groups, canChange, isSaving
  PickAction : <<sealed>> OnChoiceClick, OnNoneClick, OnBackClick
  PickEvent : <<sealed>> Back, ShowMessage
  PickViewModel : +state, events, onAction(action)
  LinkingGateRoute : <<Serializable object>>
  DevicesAndModelRoute : <<Serializable object>>
  LinkingSetupRoute : <<Serializable>> +scope, deviceId
  PlaceMarkerRoute : <<Serializable>> +deviceId
  DevicePageRoute : <<Serializable>> +deviceId
  ModelRoomRoute : <<Serializable>> +roomId
  PickRoute : <<Serializable>> +target, id
```
## New-screen checklist (architecture section 07; every AppNavHost call in T14)
| Screen | 1 route | 2 composable | 3 lambdas | 4 AppNavHost | 5 viewModelOf |
|---|---|---|---|---|---|
| LinkingGate, LinkingSetup, PlaceMarker, DevicesAndModel, DevicePage, ModelRoom, Pick | the route of each (Routes) | one `composable<>` each | gate: onSetupNeeded, onOpenHome; setup: onOpenHome, onBack; devices: onOpenSetup, onOpenDevice, onOpenModelRoom, onBack; page: onOpenPick, onOpenDevice, onPlaceMarker, onBack; room: onOpenPick, onRenameRoom (T17), onBack; place, pick: onBack | T14 | one each |
## Tasks
T0 Module and wiring (blocking, run first): module, scripts/new-screen.sh x7, DeviceLinkingNavigation.kt, DeviceLinkingModule.kt + initKoin entry, the AppNavHost call, all contract types as shells. Done when: scripts/verify.sh quick passes and the app starts.
T1 core:database, core:datastore   depends: T0   files: the core:database and core:datastore lists above   Covers: R-14.1, R-28.3   Tests (tier 3): LinkDaoTest (replaceAll, each table observed), LinkMigrationTest (1 to 2, MigrationTestHelper on Robolectric); LinkingPreferencesTest
T2 core links   depends: T1   parallel: T4, T5   files: Links.kt, LinkRepository.kt, ObserveNewModelDevicesUseCase.kt, LinkRepositoryImpl.kt, LabelDto.kt, LinkLabelMapper.kt, LinkEntityMapper.kt, DataModule.kt   Covers: R-14.1, R-19.11, R-23.1..R-23.3, R-24.1..R-24.3, R-26.1, R-27.1, R-28.3   Tests (tier 2): LinkRepositoryImplTest (Mokkery socket: read as non-admin, each write's commands, a registry event refreshes the copy, the last of two writes counts, offline keeps the copy); (tier 1) ObserveNewModelDevicesUseCaseTest (never written, known, new, not admin)
T3 core home and states   depends: T2   files: Home.kt, ManifestMapper.kt, HomeRepositoryImpl.kt, DeviceStateRepositoryImpl.kt, LocalDataRepositoryImpl.kt + tests   Covers: R-11.2..R-11.5, R-13.1..R-13.5, R-15.1, R-16.1, R-16.5, R-16.6, R-17.5..R-17.8, R-21.1..R-21.3   Tests (tier 2): HomeRepositoryImplTest (names, `ha:` devices by area and room, other devices, removed entity, gone model device, marker taken over), DeviceStateRepositoryImplTest (every bulb, on if any, colour of the bulbs on, `ha:` id)
T4 core:network fake   depends: T0   files: fake/FakeHomeAssistantSocket.kt (example home: one area per room, same names; one entity per manifest device; "Example desk lamp" in Office, not in the model; "Example speaker", no area; no labels; records `call_service`)   Tests: one answer per command
T5 core:ui DeviceRow   depends: T0   files: device/DeviceRowUi.kt, DeviceRow.kt   Tests (tier 6): DeviceRowScreenshotTest (chevron, choice, none, stale, font scale 1.5)
T6 Domain   depends: T2   files: domain/**   Covers: R-2.1, R-2.2, R-5.1, R-5.2, R-6.2, R-6.7, R-6.8, R-7.2, R-7.3, R-8.1, R-8.4, R-8.5, R-10.4, R-11.6, R-11.7, R-12.1, R-12.2, R-16.2, R-25.1, R-25.6, R-25.8, R-26.5   Tests (tier 1): every use case and failure path (house-file guess, name match at GOOD_NAME_MATCH, area then rest, taken entity, second entity on a non-lamp, no choice, gate cases)
T7 Data   depends: T6   files: data/**   Covers: R-4.1, R-10.1..R-10.3, R-10.5..R-10.9, R-19.1, R-19.5   Tests (tier 2): RegistryRepositoryImplTest (four kinds, names, area from the device; test dispatcher: flash all, four toggles, announce, pause and resume, locate, rename commands)
T8 Gate   depends: T6   files: presentation/gate/**   Covers: R-25.1, R-25.8, R-26.5   Tests (tier 4): StartSetup, OpenHome, failure opens home
T9 Setup ViewModel   depends: T6   files: presentation/setup/LinkingSetup{ViewModel,UiState,Action,Event}.kt, presentation/model/**   Covers: R-6.1, R-6.3..R-6.6, R-7.1, R-7.4, R-8.2, R-8.3, R-8.6, R-9.1 (room framing), R-10 (actions), R-11.1, R-12.3, R-20.1..R-20.3, R-22.1, R-25.2, R-25.4, R-25.5, R-25.7   Tests (tier 4): every Action branch, scopes ALL, NEW_DEVICES, ONE_DEVICE, Unreadable and retry, a failed save keeps the step and sends ShowMessage
T10 Setup Content and Screen   depends: T9, T5   files: LinkingSetupScreen.kt, LinkingSetupContent.kt, components/**   Design: rooms, area, one device, pick, end, not linked   Tests (tier 5): LinkingSetupContentTest (each step, each tap); (tier 6) entries `rooms-*`, `area-pick`, `device-*`, `pick-*`, `done-*`, `notlinked-offer`, font scale 1.5
T11 DevicesAndModel   depends: T6, T5   files: presentation/devices/**   Covers: R-12.4, R-13.4, R-13.5, R-18.1, R-18.2, R-25.3, R-25.9, R-26.2   Design: "Devices and model"   Tests: ViewModelTest (tier 4), ContentTest (tier 5), ScreenshotTest `model-*` (tier 6), font scale 1.5
T12 DevicePage, ModelRoom, Pick   depends: T6, T5   files: presentation/device/**, room/**, pick/**   Covers: R-11.1, R-17.4, R-18.3, R-18.4, R-19.1..R-19.10, R-26.3, R-26.4, R-28.1   Design: "One device, room or entity"   Tests: ViewModelTests (tier 4), ContentTests (tier 5), ScreenshotTests `linked-*`, `entity-*`, `room-*` (tier 6)
T13 PlaceMarker   depends: T6   files: presentation/place/**   Covers: R-17.1..R-17.3 (state), R-24.1, R-28.2   Design: "Placing a marker"   Tests: ViewModelTest (tier 4: spot, drag, remove, done saves, offline disabled), ContentTest (tier 5), ScreenshotTest `place-*` (tier 6)
T14 Integration   depends: T3, T7, T8, T10..T13   files: shared/.../AppNavHost.kt (also settings T14), KoinInit.kt, strings   Covers: R-25.1, R-25.7   Tests (tier 7): DeviceLinkingNavigationTest (onConnected reaches the gate, each lambda its route, onOpenHome empties the stack, onOpenDevicesAndModel)
T15 house-view hv-T15   depends: T2, T14   files: house-view HouseViewModel.kt, HouseUiState.kt (`newDevicesBanner: Boolean`), HouseAction.kt (`OnNewDevicesBannerClick`), HouseEvent.kt (`OpenLinkNewDevices`, `OpenLinkDevice(deviceId)`), HouseContent.kt, HouseScreen.kt, HouseViewNavigation.kt (`onLinkNewDevices`, `onLinkDevice`), AppNavHost.kt   Covers: R-16.3, R-16.4, R-22.1 (a tap on a model device without entities)   Tests (tier 4, 5, 7); (tier 6) HouseScreenshotTest `banner-shown`, `banner-shown-night`
T16 Viewer bridge additions   depends: AQ-1, core:houseviewer functions for the new calls   files: LinkingSetupScreen.kt, PlaceMarkerScreen.kt, house-view HouseScreen.kt   Covers: R-9.1, R-17.1..R-17.3, R-17.9   Tests (tier 4); viewer checks in the renderer
T17 Late, rooms unit   depends: the rooms plan's rename route   files: shared/.../AppNavHost.kt (onRenameRoom)   Covers: R-19.2   Tests (tier 7): onRenameRoom reaches it
## End-to-end check (device, build step B2, mock variant, example home; fresh install, connected with `example-token` as in ha-connection E7 unless said)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-25.1, R-6.1, R-4.1 | fake, no labels | connect; wait id=linking_rooms --wait=4000 | id=linking_room_0 to _4, id=linking_continue |
| E2 | R-6.4, R-6.3, R-7.1, R-7.4 | as E1 | tap id=linking_room_0; tap id=linking_area_1; tap id=linking_continue --wait=1500; tap id=linking_link --wait=1500 | room 0 shows the second area; id=linking_device text=/1 of/, then text=/2 of/ |
| E3 | R-8.3, R-12.3 | as E2 | tap id=linking_skip_device until id=linking_done | id=linking_done, text=Example desk lamp |
| E4 | R-25.4, R-25.5, R-25.3 | E2, then tap id=linking_close | tap id=house_menu; tap text=Settings; tap id=settings_devices; tap id=dlm_setup | id=linking_rooms; room 0 shows the area chosen in E2 |
| E5 | R-25.2, R-25.7 | fresh install | connect; tap id=linking_skip --wait=2000 | id=house_panel |
| E6 | R-18.2, R-13.4, R-18.4 | after E3 | open id=settings_devices; tap id=dlm_device_0; tap id=device_remove; tap id=device_remove_confirm | text=Other devices, text=Example speaker; then text=/not linked/ |
| E7 | R-25.8 | after E3 | Settings > Connection > switch home, `example-token` | id=house_panel, no id=linking_rooms |
| E8 | R-26.5, R-26.2 | `example-limited-token` | connect; open id=settings_devices | first id=house_panel; then text=/administrator/, id=dlm_setup disabled |
## Coverage matrix (displays of R-13.1..R-13.3 are device-control's and rooms' over T3's data)
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-2.1, R-2.2, R-4.1, R-5.1, R-5.2, R-6.2, R-6.7, R-6.8, R-7.2, R-7.3, R-8.1, R-8.4, R-8.5, R-10.4; R-6.1, R-6.3, R-6.4, R-6.5, R-6.6, R-7.1, R-7.4, R-8.2, R-8.3, R-8.6, R-12.3, R-20.1, R-20.2, R-20.3 | T6, T7 (R-4.1), T10 (R-8.5, R-10.4 look); T9, T10 | 1, 2, 6; 4, 5, 6 | E1, E2, E3 |
| R-9.1, R-17.1, R-17.2, R-17.3, R-17.9; R-10.1, R-10.2, R-10.3, R-10.5, R-10.6, R-10.7, R-10.8, R-10.9 | T9, T13 (state), T16; T7, T9 | 4, viewer check; 2, 4 | - (bridge: AQ-1; real devices) |
| R-11.1, R-11.6, R-11.7, R-11.2, R-11.3, R-11.4, R-11.5; R-12.1, R-12.2, R-12.4, R-13.1, R-13.2, R-13.3, R-13.4, R-13.5 | T6, T9, T12, T3 (R-11.2..R-11.5, R-13); T11 (R-12.4, R-13.4, R-13.5) | 1, 2, 4, 5 | E6 |
| R-14.1, R-15.1, R-16.1, R-16.2, R-16.5, R-16.6, R-17.5, R-17.6, R-17.7, R-17.8, R-21.1, R-21.2, R-21.3; R-16.3, R-16.4, R-22.1 | T1, T2, T3, T6 (R-16.2); T2, T9, T15 (banner, not-linked tap) | 1, 2, 3; 4, 6, 7 | - (needs a rebuilt model) |
| R-17.4, R-18.1, R-18.2, R-18.3, R-18.4; R-19.1, R-19.3, R-19.4, R-19.5, R-19.6, R-19.7, R-19.8, R-19.9, R-19.10, R-19.2 | T11, T12; T7 (R-19.1, R-19.5), T17 (R-19.2) | 2, 4, 5, 6, 7 | E6 |
| R-19.11, R-23.1, R-23.2, R-23.3, R-24.1, R-24.2, R-24.3, R-27.1; R-25.1, R-25.2, R-25.3, R-25.4, R-25.5, R-25.6, R-25.7, R-25.8, R-25.9 | T2, T13 (R-24.1); T6, T8, T9, T11, T14 | 2, 4; 1, 4, 7 | two phones: -; E1, E4, E5, E7 |
| R-26.1, R-26.2, R-26.3, R-26.4, R-26.5, R-28.1, R-28.2, R-28.3 | T1, T2, T6, T8, T11, T12, T13 | 1, 2, 3, 4, 5 | E8 |
## Architecture questions
- AQ-1 [blocking, T16 only]: bridge gaps, as house-view AQ-2 (BRIDGE.md 1.6 has none): zoom to a device, its ring, a tap on a spot of the open room, a marker shown, dragged, removed and tapped. Until then the device step keeps the room's framing (`focusRoom`), no ring, PlaceMarker shows its start step (spot and drag Actions exist and are tested), markers are stored and shared but not drawn; nothing is drawn natively over the model.
- AQ-2 [non-blocking]: label names are unique in Home Assistant, so labels are `twinhaus-device-<id>`, `twinhaus-room-<id>`, `twinhaus-marker-<registry id>` (the hand-over says the bare model device id, which can clash with a room or a user's label); room links are labels on areas (R-23.2 needs them on a second phone). Zones: the overview checks.
- AQ-3 [blocking, T7 `playSound` only]: which short sound a speaker plays (R-10.2): Home Assistant has no built-in chime; a TTS media source needs a TTS engine, a file needs the owner to put it into Home Assistant.
- AQ-4 [non-blocking]: core growth: `LinkRepository` with its writes (one source for links, the copy and the label format, read by HomeRepositoryImpl for house-view, device-control, rooms), Device and Room fields, `LinkingPreferences` (house-view banner and this feature), DeviceRow (foundation OQ-1). Foundation changed: DeviceLinkEntity keyed by the entity registry id (R-14.1), LinkDao, database version 2. No new module, no ADR.
- AQ-5 [non-blocking]: house-view's contract grows in hv-T15 (run here): `onLinkNewDevices`, `onLinkDevice`, `newDevicesBanner`, the not-linked tap rule; ha-connection's onConnected leads to LinkingGateRoute in `shared`. The overview checks.
- AQ-6 [non-blocking, set here]: good match `nameScore >= 0.5` (OQ-6); the rebuilt model "has" a marker's device when a manifest device names its entity; known model devices kept per phone, banner for administrators only; an entity without a Home Assistant device is renamed by its entity name; the blink is four toggles 1 s apart.
- AQ-7 [non-blocking, design gaps]: not drawn: NotLinked for a non-administrator (Reason instead of the button), marker moves disabled offline (Row disabled), pick and area lists as a page (PickStep rows in AppPage), a room spanning two areas (one area per room). Daylight: setup and place show day until the daylight plan's consumer task.
## Review checklist (for the human)
- Contracts express the spec, diagram matches them? Every layer, a mapper per model pair, use cases between ViewModel and repository, routing only through lambdas? Core growth (AQ-4) and the house-view change (AQ-5) justified?
