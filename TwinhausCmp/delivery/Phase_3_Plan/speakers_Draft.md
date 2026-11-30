# Plan: speakers
Spec: delivery/Phase_1_Spec/openspec/specs/speakers/spec.md (R-1 to R-17, 48 scenarios)   Design: delivery/Phase_2_Design/speakers_Approved.md (`speakers.visual.json`, 30 entries)
Depends on: _foundation, ha-connection (banner mapping), settings (offline rule, AQ-5 there), device-linking (`Device.inModel`, `ha:` ids, `DevicesAndModelRoute`), device-control (DeviceState.Speaker `canPrevious`, `canNext`; `SkipDirection`, `AdjustPhase`; SetSpeakerPlaying-, SkipSpeakerTrack-, SetSpeakerVolumeUseCase; `DeviceStateRepository` rules; core:ui `SpeakerPanel`, `toTagId`) (Contracts sections). Built 8th.
Module: `feature/speakers/` = `:feature:speakers` (`kmp.feature`), package `com.twinhaus.feature.speakers`   Screens: 2 (Speakers with the All speakers sheet in its state, NowPlaying)
Core modules used: core:common, core:domain, core:network, core:ui, core:designsystem (no core:houseviewer: no house on these pages)   Reload: `WhileSubscribed(5_000)` for both (all data are flows; the open sheet lives in `_state`)
Checked 2026-11-30 (home-assistant/core `dev`, media_player `const.py`, `services.yaml`): attributes `media_title`, `media_artist`, `media_duration`, `media_position`, `media_position_updated_at`, `shuffle`, `repeat` (`off`, `all`, `one`), `group_members`, `volume_level`,
  `entity_picture` (`/api/media_player_proxy/<entity_id>?token=...` or an absolute URL); features PREVIOUS_TRACK 16, NEXT_TRACK 32, SHUFFLE_SET 32768, REPEAT_SET 262144, GROUPING 524288; services `join` (`group_members`: entity ids, called on the leader), `unjoin`, `shuffle_set` (`shuffle`),
  `repeat_set` (`repeat`). Ktor 3 `HttpResponse.bodyAsBytes()`; Compose Multiplatform 1.12.2 components-resources `ByteArray.decodeToImageBitmap()` (`org.jetbrains.compose.resources`, already in the stack: no new library).

## Files
Feature module `feature/speakers/src/commonMain/kotlin/com/twinhaus/feature/speakers/`:
- domain/model/Speaker.kt (Speaker, SpeakerCard, SpeakersOverview), TrackProgress.kt (TrackProgress, NowPlaying), Cover.kt, GroupVolume.kt; domain/repository/SpeakerCoverRepository.kt; domain/usecase/ObserveSpeakersUseCase.kt, ObserveNowPlayingUseCase.kt, SetCardVolumeUseCase.kt, ApplyGroupingUseCase.kt, SetShuffleUseCase.kt, SetRepeatUseCase.kt, GetSpeakerCoverUseCase.kt
- data/remote/SpeakerCoverRemoteDataSource.kt, data/remote/dto/CoverDto.kt, data/mapper/CoverMapper.kt, data/repository/SpeakerCoverRepositoryImpl.kt; presentation/model/SpeakerCardUi.kt, SpeakerCardUiMapper.kt, GroupSheetUi.kt, GroupSheetUiMapper.kt, NowPlayingUi.kt, NowPlayingUiMapper.kt, CoverUiMapper.kt, ConnectionUiMapper.kt, VolumeDragUi.kt
- presentation/speakers/SpeakersScreen.kt, SpeakersContent.kt, SpeakersViewModel.kt, SpeakersUiState.kt, SpeakersAction.kt, SpeakersEvent.kt, components/SpeakerCard.kt, SpeakerCover.kt, GroupCheck.kt, GroupSheet.kt; presentation/nowplaying/NowPlayingScreen.kt, NowPlayingContent.kt, NowPlayingViewModel.kt, NowPlayingUiState.kt, NowPlayingAction.kt, NowPlayingEvent.kt, components/NowPlayingBody.kt
- navigation/SpeakersNavigation.kt, di/SpeakersModule.kt, `src/commonMain/composeResources/values/strings.xml`, build.gradle.kts (`packageOfResClass = "com.twinhaus.feature.speakers.resources"`)
Tests `feature/speakers/src/`: commonTest: one `<UseCase>Test` per use case (7), SpeakerCoverRepositoryTest, SpeakersViewModelTest, NowPlayingViewModelTest, SpeakersUiMapperTest, SpeakersFixtures, NowPlayingFixtures; androidHostTest: SpeakersContentTest, NowPlayingContentTest, SpeakersScreenshotTest, NowPlayingScreenshotTest
Core modules (only what this feature adds; rule of two: AQ-1; no DAO, entity, migration, new core module or new `core:designsystem` component, ADR-1 amendment in AQ-4):
- core:domain `core/domain/src/commonMain/kotlin/com/twinhaus/core/domain/model/`: DeviceState.kt, DeviceCommand.kt (changed), SpeakerPlayback.kt (new, `RepeatMode`); core:data `core/data/src/commonMain/kotlin/com/twinhaus/core/data/`: mapper/HaStateMapper.kt, mapper/DeviceCommandMapper.kt, repository/DeviceStateRepositoryImpl.kt (changed); tests HaStateMapperTest, DeviceCommandMapperTest, DeviceStateRepositoryImplTest (extended)
- core:network `core/network/src/commonMain/kotlin/com/twinhaus/core/network/fake/`: FakeHomeAssistantSocket.kt, FakeHomeStates.kt (changed); test FakeHomeAssistantSocketTest (extended); core:ui `core/ui/src/commonMain/kotlin/com/twinhaus/core/ui/device/`: SpeakerTransport.kt (new), SpeakerPanel.kt (changed: uses it); androidHostTest SpeakerTransportScreenshotTest, SpeakerPanelScreenshotTest (unchanged images)
Changes outside the feature module: settings.gradle.kts (include ":feature:speakers"), shared/build.gradle.kts, shared/.../navigation/AppNavHost.kt (speakersGraph call; MenuEntry.SPEAKERS -> SpeakersRoute), shared/.../di/KoinInit.kt (speakersModule); Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/SpeakersNavigationTest.kt
## Contracts (signatures only; this section is the source of truth)
core:domain (changed, names for the overview): `DeviceState.Speaker` + `coverPath: String?` (raw `entity_picture`), `durationSeconds: Double?`, `positionSeconds: Double?`, `positionUpdatedAt: Instant?` (`kotlin.time.Instant`), `shuffle: Boolean?`, `repeat: RepeatMode?`, `canShuffle: Boolean`, `canRepeat: Boolean`,
  `canGroup: Boolean`; `groupMemberIds` (foundation) = device ids of every member, self included, leader first, in `group_members` order, empty when not grouped (AQ-2). New `enum class RepeatMode { OFF, ALL, ONE }`. `DeviceCommand` + `JoinSpeakers(memberIds: List<String>)` (device ids, sent to the leader),
  `data object LeaveSpeakerGroup`, `SetShuffle(on: Boolean)`, `SetRepeat(mode: RepeatMode)`.
core:data (internal, changed): HaStateMapper reads the attributes and features above (no duration, no position: null; `group_members` entity ids to device ids, an entity of no device keeps its id); DeviceCommandMapper `toDto`: JoinSpeakers -> `media_player.join` `group_members` (the members' entity ids),
  LeaveSpeakerGroup -> `unjoin`, SetShuffle -> `shuffle_set` `shuffle`, SetRepeat -> `repeat_set` `repeat`; `applyTo` sets `shuffle`, `repeat`. DeviceStateRepositoryImpl: JoinSpeakers and LeaveSpeakerGroup are applied at once to every speaker whose group changes (leader, joiners, the old group's rest), `isPending` on each,
  confirmed by the commanded device's next report, reverted on all of them on failure or timeout (R-7, R-8.2); otherwise device-control's rules unchanged.
core:network fake (mock, invented; no `entity_picture`, no picture is committed): soundbar (Living room) leads kitchen_speaker (Kitchen), playing "Example Song" by "Example Band", 210 s, every feature, volumes 0.30 and 0.20; office_speaker `unavailable`;
  device-linking's "Example speaker" (no area, not in the model) gets registry id `example_speaker`: paused, title "Example Radio", no artist, no duration, GROUPING only, volume 0.25. `join`, `unjoin`, `shuffle_set`, `repeat_set` answer with a `state_changed` for every affected speaker after 300 ms.
core:ui (new; users: device-control's SpeakerPanel and speakers, AQ-1): `@Composable fun SpeakerTransport(isPlaying: Boolean, canPrevious: Boolean, canNext: Boolean, enabled: Boolean, wide: Boolean, tagPrefix: String, onPreviousClick: () -> Unit, onPlayPauseClick: () -> Unit, onNextClick: () -> Unit,
  modifier: Modifier = Modifier)` (gap `space-1`, wide `space-6`; previous and next only when allowed; play/pause IconButton fill, content description core:ui "Play" / "Pause": R-4.3; tags `<tagPrefix>_previous`, `_play`, `_next`). SpeakerPanel passes `tagPrefix = "speaker"` (its tags unchanged).
DTO: `internal data class CoverDto(val path: String, val bytes: ByteArray)` (an HTTP image body, not JSON, so not `@Serializable`)   Entity: none   Errors: none of its own: unknown card or unsupported control `AppError.Local.NOT_FOUND`.
Domain: `Speaker(id: String, name: String, roomId: String?, roomName: String?, inModel: Boolean, state: DeviceState.Speaker?, isUnreachable: Boolean, isStale: Boolean, isPending: Boolean)` (state null when Unavailable or not reported; R-16); `SpeakerCard(id: String, members: List<Speaker>)` (id = the leader's;
  leader first, then page order); `SpeakersOverview(cards: List<SpeakerCard>, speakers: List<Speaker>)` (speakers in page order, for the sheet); `TrackProgress(positionSeconds: Double, durationSeconds: Double)`; `NowPlaying(card: SpeakerCard, progress: TrackProgress?)`; `Cover(path: String, bytes: ByteArray)`;
  GroupVolume.kt: `fun SpeakerCard.meanVolume(): Float?`, `fun SpeakerCard.shiftedVolumes(targetMean: Float): Map<String, Float>` (each reachable member's level plus `targetMean - meanVolume()`, each clamped to 0..1: R-13.1).
Repository: `interface SpeakerCoverRepository { suspend fun getCover(path: String): AppResult<Cover> }`.
Data (internal): `SpeakerCoverRemoteDataSource(client: HttpClient, auth: HomeAssistantAuth) { suspend fun fetch(path: String): AppResult<CoverDto> }` (`safeCall`; GET `auth.baseUrl() + path`, `bodyAsBytes()`; an absolute URL or no base URL: `Failure(AppError.Local.NOT_FOUND)`, nothing is sent to another host: AQ-3);
  CoverMapper.kt `CoverDto.toDomain(): Cover`; `SpeakerCoverRepositoryImpl(remote: SpeakerCoverRemoteDataSource, dispatchers: DispatcherProvider)` (the last 16 covers kept in memory by path).
Use cases (`operator fun invoke`; core used by name: ObserveHomeUseCase, ObserveDeviceStatesUseCase, ObserveConnectionStatusUseCase, SendDeviceCommandUseCase, SetSpeakerPlayingUseCase, SkipSpeakerTrackUseCase, SetSpeakerVolumeUseCase):
  `ObserveSpeakersUseCase(observeHome, observeDeviceStates)(): Flow<SpeakersOverview>`: every `DeviceKind.SPEAKER` device, linked or not (R-10.1), room name from Home.rooms (R-10.2); M is on L's card when M's `groupMemberIds` starts with L and L's contains M, else on its own (R-2.5, R-2.6, R-11.1, R-11.2);
  order by room name A to Z, no room last, then speaker name; a card stands where its earliest member stands (R-11.3).
  `ObserveNowPlayingUseCase(observeSpeakers: ObserveSpeakersUseCase, clock: Clock)(speakerId: String): Flow<NowPlaying?>`: the card holding speakerId, null when gone; progress from the leader: position plus the time since `positionUpdatedAt` while PLAYING, capped at duration, null without both; again every second while playing (R-14.4).
  `SetCardVolumeUseCase(observeSpeakers, setSpeakerVolume: SetSpeakerVolumeUseCase)(cardId: String, level: Float): AppResult<Unit>`: one member that level, a group `shiftedVolumes(level)`; each with `AdjustPhase.RELEASED` in parallel (`async` in `coroutineScope`), first failure (R-5.1, R-13.1, R-17.2).
  `ApplyGroupingUseCase(observeSpeakers, sendDeviceCommand: SendDeviceCommandUseCase)(cardId: String, checkedIds: Set<String>): AppResult<Unit>`: empty: NOT_FOUND; leader = the card's leader if checked, else its first checked member, else the first checked speaker in page order; first `LeaveSpeakerGroup` to each
  member not checked, then one `JoinSpeakers(checked not yet in the leader's group)` to the leader if any; stops at the first failure (R-6.1, R-6.2, R-12.2, R-12.3; AQ-7).
  `SetShuffleUseCase(observeDeviceStates, sendDeviceCommand)(deviceId: String, on: Boolean): AppResult<Unit>` and `SetRepeatUseCase(observeDeviceStates, sendDeviceCommand)(deviceId: String, mode: RepeatMode): AppResult<Unit>` (NOT_FOUND unless `canShuffle` / `canRepeat`: R-14.5, R-14.6, R-14.7);
  `GetSpeakerCoverUseCase(repository: SpeakerCoverRepository)(path: String): AppResult<Cover>`.
UI models: `SpeakerCardUi(id: String, rows: List<SpeakerRowUi>, track: TrackUi?, isPlaying: Boolean, volume: VolumeUi, canGroup: Boolean, enabled: Boolean, isStale: Boolean)` (track null: no track row); `SpeakerRowUi(id: String, name: String, subtitle: UiText, isPlaying: Boolean, isStale: Boolean)` (state "Playing" /
  "Paused" / "Nothing playing" / "Unreachable", room, in a group its own volume, "not in the model yet" last: R-2.2, R-2.3, R-10.2, R-15.1, R-16.1); `TrackUi(title: String, artist: String?, cover: ImageBitmap?, canPrevious: Boolean, canNext: Boolean)` (R-2.1, R-14.3, R-14.7);
  `VolumeUi(label: UiText, value: Float, valueText: String?, enabled: Boolean)` ("Volume" or "Group volume" with the mean; unreachable 0 and no text: R-2.4); `GroupSheetUi(cardId: String, rows: List<GroupRowUi>, canApply: Boolean)` (canApply: checks differ from the card);
  `GroupRowUi(id: String, name: String, subtitle: UiText, checked: Boolean, checkEnabled: Boolean, volume: Float, volumeText: String?, volumeEnabled: Boolean)` (room, "plays with" and names, or "Unreachable"; the last check not removable); `NowPlayingUi(names: UiText, track: TrackUi?, isPlaying: Boolean,
  progress: ProgressUi?, shuffle: Boolean?, repeat: RepeatMode?, volume: VolumeUi, enabled: Boolean)` (null: hidden, R-14.7; RepeatMode shown directly, its labels are fixed strings); `ProgressUi(fraction: Float, elapsedText: String, durationText: String)`; `VolumeDragUi(id: String, level: Float, inSheet: Boolean)`.
  Mappers: `SpeakersOverview.toUi(isOffline: Boolean, covers: Map<String, ImageBitmap>, drag: VolumeDragUi?): List<SpeakerCardUi>`, `SpeakersOverview.toSheetUi(cardId: String, checkedIds: Set<String>, isOffline: Boolean, drag: VolumeDragUi?): GroupSheetUi`, `NowPlaying.toUi(isOffline: Boolean, cover: ImageBitmap?,
  drag: Float?): NowPlayingUi` (names: one; two with a comma; from three "%1$s and %2$d more"), `Cover.toUi(): ImageBitmap?` (null when it does not decode), `ConnectionStatus.toBannerUi(): ConnectionBannerUi` (CONNECTED, CONNECTING: NONE; else NOT_CONNECTED; offline = not NONE: AQ-6).
Speakers: `SpeakersUiState(cards: List<SpeakerCardUi> = emptyList(), isLoaded: Boolean = false, isOffline: Boolean = false, banner: ConnectionBannerUi = ConnectionBannerUi.NONE, sheet: GroupSheetUi? = null, drag: VolumeDragUi? = null)` (data class; loaded and no card: "No speakers yet", R-15.2);
  Action `OnPlayPauseClick(cardId: String)`, `OnSkipClick(cardId: String, direction: SkipDirection)`, `OnVolumeChange(cardId: String, level: Float)`, `OnVolumeChangeFinished(cardId: String, level: Float)`, `OnGroupClick(cardId: String)`, `OnTrackClick(cardId: String)`, `data object OnDevicesAndModelClick`,
  `data object OnBackClick`, `OnGroupCheckClick(speakerId: String)`, `OnSheetVolumeChange(speakerId: String, level: Float)`, `OnSheetVolumeChangeFinished(speakerId: String, level: Float)`, `data object OnApplyClick`, `data object OnSheetDismiss`;
  Event `OpenNowPlaying(speakerId: String)`, `data object OpenDevicesAndModel`, `data object Back`, `ShowMessage(text: UiText)`;
  `SpeakersViewModel(observeSpeakers, observeConnectionStatus, setSpeakerPlaying, skipSpeakerTrack, setSpeakerVolume, setCardVolume, applyGrouping, getSpeakerCover)`.
NowPlaying: `NowPlayingUiState(playing: NowPlayingUi? = null, isOffline: Boolean = false, banner: ConnectionBannerUi = ConnectionBannerUi.NONE, drag: Float? = null)`; Action `data object OnPlayPauseClick`, `OnSkipClick(direction: SkipDirection)`, `OnShuffleToggle(on: Boolean)`, `OnRepeatSelect(mode: RepeatMode)`,
  `OnVolumeChange(level: Float)`, `OnVolumeChangeFinished(level: Float)`, `data object OnBackClick`; Event `data object Back`, `ShowMessage(text: UiText)`; `NowPlayingViewModel(observeNowPlaying, observeConnectionStatus, setSpeakerPlaying, skipSpeakerTrack, setCardVolume, setShuffle, setRepeat,
  getSpeakerCover, savedStateHandle)` (speakerId from `toRoute<NowPlayingRoute>()`; card gone: Back).
ViewModel rules (both): play/pause and skip go to the card's leader (R-4.1, R-4.2, R-14.1, R-14.2); a drag only sets `drag`, the release clears it and calls the use case once (R-17.1, R-17.2; no `sendLive`); controls disabled while offline or unreachable (R-9.2, R-9.3, R-16.2, R-16.3);
  shown state is the repository's optimistic, then confirmed state (R-3, R-6.3, R-7); a failure sends `ShowMessage` ("Couldn't pause %1$s", "Couldn't set the volume of %1$s", "Couldn't group %1$s", AQ-5), the revert is the repository's (R-8); each new `coverPath` is fetched once, a failure leaves the stand-in.
  Sheet: OnGroupClick opens it with the card's members checked; OnApplyClick closes it, then ApplyGrouping; OnSheetDismiss closes without regrouping (sheet volumes stay, R-12.4).
Screens: `SpeakersScreen(onOpenNowPlaying: (speakerId: String) -> Unit, onOpenDevicesAndModel: () -> Unit, onBack: () -> Unit)`, `SpeakersContent(state: SpeakersUiState, onAction: (SpeakersAction) -> Unit, snackbar: @Composable () -> Unit = {}, modifier: Modifier = Modifier)` (AppPage; the snackbar slot goes over
  the page, or into AppSheet `notice` while the sheet is open); `NowPlayingScreen(onBack: () -> Unit)`, `NowPlayingContent(state: NowPlayingUiState, onAction: (NowPlayingAction) -> Unit, snackbar: @Composable () -> Unit = {}, modifier: Modifier = Modifier)`; Screens hold the `AppSnackbarHostState`.
  Components (feature-local, design "New components"): `SpeakerCard(card: SpeakerCardUi, onAction: (SpeakersAction) -> Unit)`, `SpeakerCover(cover: ImageBitmap?, large: Boolean)`, `GroupCheck(checked: Boolean, enabled: Boolean, onClick: () -> Unit)`, `GroupSheet(sheet: GroupSheetUi, onAction: (SpeakersAction) -> Unit)`,
  `NowPlayingBody(playing: NowPlayingUi, onAction: (NowPlayingAction) -> Unit)`; each `modifier: Modifier = Modifier` last.
Routes: `@Serializable data object SpeakersRoute`, `@Serializable data class NowPlayingRoute(val speakerId: String)`.
Graph: `fun NavGraphBuilder.speakersGraph(onOpenNowPlaying: (speakerId: String) -> Unit, onOpenDevicesAndModel: () -> Unit, onBack: () -> Unit)`. shared: onOpenNowPlaying -> navigate(NowPlayingRoute(id)); onOpenDevicesAndModel -> navigate(DevicesAndModelRoute); onBack -> `navigateUp()`; MenuEntry.SPEAKERS -> SpeakersRoute.
Test tags (`<id>` = `deviceId.toTagId()`): `speakers_list`, `speakers_offline`, `speakers_empty`, `speakers_devices_and_model`, `speakers_card_<id>`, `speakers_row_<id>`, `speakers_track_<id>`, `speakers_card_<id>_previous`, `_play`, `_next`, `speakers_volume_<id>`, `speakers_group_<id>`;
  `group_sheet`, `group_close`, `group_check_<id>`, `group_volume_<id>`, `group_apply`; `playing_names`, `playing_cover`, `playing_title`, `playing_progress`, `playing_previous`, `playing_play`, `playing_next`, `playing_shuffle`, `playing_repeat`, `playing_volume`.
Koin `speakersModule`: `singleOf(::SpeakerCoverRemoteDataSource)`, `singleOf(::SpeakerCoverRepositoryImpl) { bind<SpeakerCoverRepository>() }`, `factoryOf` x7 use cases, `viewModelOf(::SpeakersViewModel)`, `viewModelOf(::NowPlayingViewModel)`.

## Class diagram (drawn from the contracts above; foundation and device-control types used by name are not drawn; changed core types show added members only; functions and composables are not drawn)
```mermaid
classDiagram
  direction LR
  DeviceState : <<sealed, changed>> Speaker+coverPath, durationSeconds, positionSeconds, positionUpdatedAt, shuffle, repeat, canShuffle, canRepeat, canGroup
  DeviceCommand : <<sealed, changed>> +JoinSpeakers(memberIds), LeaveSpeakerGroup, SetShuffle(on), SetRepeat(mode)
  RepeatMode : <<enum>> OFF, ALL, ONE
  Speaker : <<data class>> id, name, roomId, roomName, inModel, state, isUnreachable, isStale, isPending
  SpeakerCard : <<data class>> id, members
  SpeakersOverview : <<data class>> cards, speakers
  TrackProgress : <<data class>> positionSeconds, durationSeconds
  NowPlaying : <<data class>> card, progress
  Cover : <<data class>> path, bytes
  SpeakerCoverRepository : <<interface>> +getCover(path) AppResult~Cover~
  ObserveSpeakersUseCase : +invoke() Flow~SpeakersOverview~
  ObserveNowPlayingUseCase : +invoke(speakerId) Flow~NowPlaying?~
  SetCardVolumeUseCase : +invoke(cardId, level) AppResult~Unit~
  ApplyGroupingUseCase : +invoke(cardId, checkedIds) AppResult~Unit~
  SetShuffleUseCase : +invoke(deviceId, on) AppResult~Unit~
  SetRepeatUseCase : +invoke(deviceId, mode) AppResult~Unit~
  GetSpeakerCoverUseCase : +invoke(path) AppResult~Cover~
  CoverDto : <<internal>> path, bytes
  SpeakerCoverRemoteDataSource : <<internal>> +fetch(path) AppResult~CoverDto~
  SpeakerCoverRepositoryImpl : <<internal>>
  SpeakerCardUi : <<data class>> id, rows, track, isPlaying, volume, canGroup, enabled, isStale
  SpeakerRowUi : <<data class>> id, name, subtitle, isPlaying, isStale
  TrackUi : <<data class>> title, artist, cover, canPrevious, canNext
  VolumeUi : <<data class>> label, value, valueText, enabled
  GroupSheetUi : <<data class>> cardId, rows, canApply
  GroupRowUi : <<data class>> id, name, subtitle, checked, checkEnabled, volume, volumeText, volumeEnabled
  NowPlayingUi : <<data class>> names, track, isPlaying, progress, shuffle, repeat, volume, enabled
  ProgressUi : <<data class>> fraction, elapsedText, durationText
  VolumeDragUi : <<data class>> id, level, inSheet
  SpeakersUiState : <<data class>> cards, isLoaded, isOffline, banner, sheet, drag
  SpeakersAction : <<sealed>> OnPlayPauseClick, OnSkipClick, OnVolumeChange, OnVolumeChangeFinished, OnGroupClick, OnTrackClick, OnDevicesAndModelClick, OnBackClick, OnGroupCheckClick, OnSheetVolumeChange, OnSheetVolumeChangeFinished, OnApplyClick, OnSheetDismiss
  SpeakersEvent : <<sealed>> OpenNowPlaying(speakerId), OpenDevicesAndModel, Back, ShowMessage(text)
  SpeakersViewModel : +state StateFlow~SpeakersUiState~, events Flow~SpeakersEvent~, onAction(action)
  NowPlayingUiState : <<data class>> playing, isOffline, banner, drag
  NowPlayingAction : <<sealed>> OnPlayPauseClick, OnSkipClick, OnShuffleToggle, OnRepeatSelect, OnVolumeChange, OnVolumeChangeFinished, OnBackClick
  NowPlayingEvent : <<sealed>> Back, ShowMessage(text)
  NowPlayingViewModel : +state StateFlow~NowPlayingUiState~, events Flow~NowPlayingEvent~, onAction(action)
  SpeakersRoute : <<Serializable object>>
  NowPlayingRoute : <<Serializable>> speakerId
  Speaker ..> DeviceState
  DeviceCommand ..> RepeatMode
  SpeakersOverview --> SpeakerCard
  SpeakerCard --> Speaker
  NowPlaying --> SpeakerCard
  ObserveNowPlayingUseCase --> ObserveSpeakersUseCase
  ApplyGroupingUseCase ..> DeviceCommand
  GetSpeakerCoverUseCase --> SpeakerCoverRepository
  SpeakerCoverRepositoryImpl ..|> SpeakerCoverRepository
  SpeakerCoverRepositoryImpl --> SpeakerCoverRemoteDataSource
  SpeakerCoverRemoteDataSource ..> CoverDto
  SpeakerCoverRepositoryImpl ..> Cover : toDomain()
  SpeakerCardUi --> SpeakerRowUi
  SpeakerCardUi --> TrackUi
  GroupSheetUi --> GroupRowUi
  NowPlayingUi --> ProgressUi
  SpeakersUiState --> SpeakerCardUi
  SpeakersUiState --> GroupSheetUi
  NowPlayingUiState --> NowPlayingUi
  SpeakersViewModel --> SpeakersUiState : state
  SpeakersViewModel --> ObserveSpeakersUseCase
  SpeakersViewModel --> ApplyGroupingUseCase
  NowPlayingViewModel --> NowPlayingUiState : state
  NowPlayingViewModel --> ObserveNowPlayingUseCase
  NowPlayingViewModel ..> NowPlayingRoute : toRoute()
```

## New-screen checklist (architecture section 07; every AppNavHost call in T11)
| Screen | 1 route | 2 composable in graph | 3 lambdas | 4 AppNavHost | 5 viewModelOf |
|---|---|---|---|---|---|
| Speakers (with the All speakers sheet) | SpeakersRoute | composable<SpeakersRoute> | onOpenNowPlaying, onOpenDevicesAndModel, onBack | T11 | SpeakersViewModel |
| NowPlaying | NowPlayingRoute(speakerId) | composable<NowPlayingRoute> | onBack | T11 | NowPlayingViewModel |

## Tasks (speakers unit, 8th; T1 to T4 touch core modules only)
T0 Module and wiring (blocking, run first): module and build file, scripts/new-screen.sh x2, SpeakersNavigation.kt, SpeakersModule.kt + initKoin entry, the AppNavHost call and MenuEntry.SPEAKERS, every contract type as a shell (core ones too). Done when: scripts/verify.sh quick passes and the app starts with empty screens.
T1 Core domain   depends: T0, device-control C1   Files: core:domain DeviceState.kt, DeviceCommand.kt, SpeakerPlayback.kt   Covers: R-14.7 (flags)   Tests: none of its own (types; T2 and T5 test them)
T2 Core data   depends: T1   Files: HaStateMapper.kt, DeviceCommandMapper.kt, DeviceStateRepositoryImpl.kt   Covers: R-2.5, R-3.1, R-3.2, R-6.1, R-6.2, R-6.3, R-7.1, R-7.2, R-8.1, R-8.2, R-14.5, R-14.6
   Tests (tier 2): HaStateMapperTest (each attribute and feature bit, members to device ids, absent values null), DeviceCommandMapperTest (join with member entity ids, unjoin, shuffle_set, repeat_set), DeviceStateRepositoryImplTest (join and leave optimistic on every affected speaker, confirmed, reverted on all on failure and timeout, unasked report replaces)
T3 Fake Home Assistant   depends: T1   parallel: T2   Files: fake/FakeHomeAssistantSocket.kt, fake/FakeHomeStates.kt   Covers: mock data of E1 to E9   Tests: FakeHomeAssistantSocketTest (join, unjoin, shuffle_set, repeat_set each give their state_changed for every affected speaker)
T4 core:ui transport   depends: T0   parallel: T1..T3   Files: SpeakerTransport.kt, SpeakerPanel.kt   Covers: R-4.3, R-14.7 (look)   Design: "New components" Transport   Tests (tier 6): SpeakerTransportScreenshotTest (playing, paused, no previous and next, disabled, wide); SpeakerPanelScreenshotTest images unchanged
T5 Feature domain   depends: T1   parallel: T6   Files: domain/**   Covers: R-2.5, R-2.6, R-5.1, R-6.1, R-6.2, R-10.1, R-10.2, R-11.1, R-11.2, R-11.3, R-12.2, R-12.3, R-13.1, R-14.4, R-14.5, R-14.6, R-14.7, R-17.2
   Tests (tier 1): one Test per use case (mutual membership, a one-sided list alone, room order with no room last, card at its earliest member; progress on a test clock, capped, paused frozen; shifted volumes clamped, parallel, first failure; leader choice, leaves before join, nothing to join, empty NOT_FOUND, stops at the first failure; unsupported NOT_FOUND)
T6 Feature data   depends: T0   Files: data/**   Covers: R-14.3   Tests (tier 2): SpeakerCoverRepositoryTest (MockEngine: bytes for the HA path, base URL prefixed, absolute URL never requested, no base URL, 404 and timeout as AppError, second call from memory); invented bytes built in the test, no image file
T7 Speakers ViewModel   depends: T5, T6   Files: presentation/model/** (except NowPlaying*), presentation/speakers/SpeakersViewModel.kt, SpeakersUiState.kt, SpeakersAction.kt, SpeakersEvent.kt
   Covers: R-2.1..R-2.6, R-4.1, R-4.2, R-5.1, R-7.1, R-8.1, R-8.2, R-8.3, R-9.1, R-9.2, R-9.3, R-10.2, R-12.1..R-12.4, R-13.1, R-14.1, R-14.2, R-15.1, R-15.2, R-16.1..R-16.3, R-17.1, R-17.2
   Tests (tier 4): SpeakersViewModelTest one per Action branch (drag sends nothing, release once; failure -> ShowMessage with the name; offline and reconnect; sheet checks, last check kept, Apply closes then groups, dismiss), SpeakersUiMapperTest (subtitles, mean, unreachable 0, Group volume, no room)
T8 Speakers Screen and Content   depends: T4, T7, AQ-4   Files: presentation/speakers/SpeakersScreen.kt, SpeakersContent.kt, components/**, strings.xml, SpeakersFixtures   Design: "Page frame", "Speaker card", "Speakers", "All speakers (sheet)"
   Covers: R-1.1, R-4.3, R-9.1, R-12.1, R-14.3, R-14.7, R-15.1, R-15.2, R-16.1   Tests (tier 5): SpeakersContentTest (each control sends its Action, hidden controls absent, disabled offline and unreachable, empty link, Apply disabled until changed);
   (tier 6): SpeakersScreenshotTest one per `list-*` and `group-*` entry of speakers.visual.json (24), plus font scale 1.5 for list-content and group-content
T9 NowPlaying ViewModel   depends: T5, T6   parallel: T7   Files: presentation/model/NowPlayingUi.kt, NowPlayingUiMapper.kt, presentation/nowplaying/NowPlayingViewModel.kt, NowPlayingUiState.kt, NowPlayingAction.kt, NowPlayingEvent.kt
   Covers: R-14.1, R-14.2, R-14.4, R-14.5, R-14.6, R-14.7, R-17.1, R-17.2   Tests (tier 4): NowPlayingViewModelTest one per Action branch (card gone -> Back, names line one/two/three, failure -> ShowMessage)
T10 NowPlaying Screen and Content   depends: T4, T9   Files: NowPlayingScreen.kt, NowPlayingContent.kt, components/NowPlayingBody.kt, NowPlayingFixtures   Design: "Now playing"   Covers: R-14.4, R-14.7
   Tests (tier 5): NowPlayingContentTest (shuffle, repeat, transport, volume send their Actions; plain hides progress, previous, next, shuffle, repeat); (tier 6): NowPlayingScreenshotTest one per `playing-*` entry (6), plus font scale 1.5 for playing-content
T11 Integration   depends: T2, T3, T8, T10   Files: shared/.../AppNavHost.kt, shared/.../KoinInit.kt, settings.gradle.kts, shared/build.gradle.kts   Covers: R-1.1, R-15.2 (link)
   Tests (tier 7): SpeakersNavigationTest (MenuEntry.SPEAKERS -> SpeakersRoute; onOpenNowPlaying(id) -> NowPlayingRoute(id); onOpenDevicesAndModel -> DevicesAndModelRoute; onBack pops)
T12 Device checks   depends: T11   Files: none (evidence only)   Covers: E1 to E9

## End-to-end check (device, build step B2, mockDebug, example home, fake HA connected; launch --wait=8000, then tap id=house_menu; tap text=Speakers --wait=1500; rows in order)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1, R-2.5, R-10.1, R-10.2, R-11.2 | soundbar leads kitchen_speaker; Example speaker not in the model | (open the page) | id=speakers_card_soundbar with text=Soundbar and text=Kitchen speaker; id=speakers_row_ha_example_speaker text=/not in the model yet/ |
| E2 | R-2.1, R-2.2, R-4.3 | playing "Example Song" | none | id=speakers_track_soundbar text=Example Song, text=Example Band; id=speakers_card_soundbar_play content description "Pause" |
| E3 | R-4.2, R-7.1, R-7.2 | as E2 | tap id=speakers_card_soundbar_play --wait=1000 | id=speakers_card_soundbar_play content description "Play"; id=speakers_row_soundbar text=/Paused/ |
| E4 | R-4.1, R-14.7 | Example speaker paused, stream | tap id=speakers_card_ha_example_speaker_play --wait=1000 | content description "Pause"; no id=speakers_card_ha_example_speaker_next |
| E5 | R-16.1, R-16.3 | office_speaker unavailable | none | id=speakers_card_office_speaker text=Unreachable; id=speakers_group_soundbar enabled |
| E6 | R-12.1, R-12.3, R-6.2, R-6.3, R-11.1 | as E1 | tap id=speakers_group_soundbar; tap id=group_check_kitchen_speaker; tap id=group_apply --wait=1500 | id=speakers_card_kitchen_speaker (own card) |
| E7 | R-12.2, R-6.1 | after E6 | tap id=speakers_group_soundbar; tap id=group_check_kitchen_speaker; tap id=group_apply --wait=1500 | no id=speakers_card_kitchen_speaker; text=Group volume |
| E8 | R-5.1, R-17.1, R-17.2 | Example speaker at 25% | swipe id=speakers_volume_ha_example_speaker right --wait=1000 | id=speakers_volume_ha_example_speaker no longer text=25% |
| E9 | R-14.4, R-14.5, R-14.6 | soundbar, 210 s, every feature | tap id=speakers_track_soundbar --wait=1500; tap id=playing_shuffle; tap text=All --wait=1000 | id=playing_progress; id=playing_shuffle checked; id=playing_repeat with text=All selected |

## Coverage matrix
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1 | T8, T11 | 5, 6, 7 | E1 |
| R-2.1, R-2.2, R-2.3, R-2.4 | T2, T7, T8 | 2, 4, 6 | E2, E3 |
| R-2.5, R-2.6, R-11.1, R-11.2, R-11.3 | T2, T5, T7, T8 | 1, 2, 4, 6 | E1, E6 |
| R-3.1, R-3.2 | T2, T7 | 2 (unasked report), 4 | - (needs a change outside the app; tier 2 and 4) |
| R-4.1, R-4.2, R-4.3 | T4, T7, T8 | 4, 5, 6 | E2, E3, E4 |
| R-5.1, R-13.1, R-17.1, R-17.2 | T5, T7, T9 | 1, 4, 5, 6 (list-volume) | E8 |
| R-6.1, R-6.2, R-6.3, R-12.1, R-12.2, R-12.3, R-12.4 | T2, T3, T5, T7, T8 | 1, 2, 4, 5, 6 (group-*) | E6, E7 |
| R-7.1, R-7.2 | T2, T7 | 2, 4 | E3 |
| R-8.1, R-8.2, R-8.3 | T2, T7, T8 | 2, 4, 6 (list-failed, group-failed) | - (the fake does not fail) |
| R-9.1, R-9.2, R-9.3 | T7, T8 | 4, 5, 6 (list-offline) | - (connection not cut on the device) |
| R-10.1, R-10.2 | T5, T7, T8 | 1, 4, 6 | E1 |
| R-14.1, R-14.2, R-14.3 | T4, T6, T7, T8, T9 | 2 (cover), 4, 5 | E2 (no cover in mock: stand-in) |
| R-14.4, R-14.5, R-14.6, R-14.7 | T2, T5, T9, T10 | 1, 2, 4, 5, 6 (playing-*) | E4, E9 |
| R-15.1, R-15.2 | T7, T8, T11 | 4, 5, 6 (list-empty), 7 | - (the mock has speakers) |
| R-16.1, R-16.2, R-16.3 | T7, T8 | 4, 5, 6 (list-unreachable) | E5 |

## Architecture questions
- AQ-1 [non-blocking]: core growth, named for the overview: `DeviceState.Speaker` + 9 members, new `RepeatMode`, `DeviceCommand` + JoinSpeakers, LeaveSpeakerGroup, SetShuffle, SetRepeat, mapper and repository rules, fake states, core:ui `SpeakerTransport`. DeviceState and DeviceCommand are sealed in core:domain and only
  DeviceStateRepository carries optimistic, confirmed and reverted states, so a feature cannot add cases (members on an existing shared type, not a new shared type). SpeakerTransport has two users (SpeakerPanel, speakers; design note). quick-actions (restore playback) may read the same members.
- AQ-2 [non-blocking]: the foundation does not say what `groupMemberIds` holds; this plan fixes it as device ids, self included, leader first (Home Assistant's `group_members` order). device-control's `DeviceItem.groupNames` reads the same list; the overview confirms.
- AQ-3 [non-blocking, privacy]: covers come only from the Home Assistant address (`/api/media_player_proxy/...`); an absolute `entity_picture` on another host is not fetched, so the token never leaves for it and those speakers show the stand-in. Decoding uses components-resources, no image library (no ADR).
- AQ-4 [non-blocking, T8 tablet boards]: ADR-1 amendment (as device-control AQ-3): `AppSheet` gains `narrow: Boolean = false` (tablet) and `maxHeight: Dp? = null` with a fixed head and foot (design note "Sheet with a largest height"). Until approved, GroupSheet lays them out in AppSheet's content; `group-tablet` may fail. The other asks (page card part, Row box check, IconButton `size-tile`, panes) stay local.
- AQ-5 [non-blocking, copy gaps]: messages the design does not name: "Couldn't play %1$s", "Couldn't skip on %1$s", "Couldn't change shuffle on %1$s", "Couldn't change repeat on %1$s"; a speaker with no room (the mock's Example speaker) is listed last without the room part; a speaker without GROUPING shows its sheet row disabled and its card no "Group".
- AQ-6 [non-blocking]: as settings AQ-5, the page draws only the quiet offline banner, so every status but CONNECTED and CONNECTING shows it and disables the controls; no Retry or log-in lambda on these pages (the house page has them).
- AQ-7 [non-blocking]: "Apply" may send several commands (leaves, then one join). A failure stops the rest; the commands already confirmed stay, the failed one is reverted by the repository and "Couldn't group %1$s" names the card's leader.
- AQ-8 [non-blocking]: R-13.1 keeps differences until a member reaches 0% or 100%; there it stops while the others move (the design's rule), so differences then shrink.

## Review checklist (for the human)
- Contracts express the spec, the diagram matches them? Every layer present (DTO, domain, repository, use cases, UI models, state, actions, events, routes, graph), a mapper per model pair, routing only through lambdas? Core growth (AQ-1, AQ-2) acceptable; cover privacy rule (AQ-3); ADR-1 sheet amendment (AQ-4); copy gaps (AQ-5)?
