# Architecture overview
Drawn from the Contracts sections and dependency lines of `_foundation` and the 16 feature plans (all `_Draft`), and ADR-1 to ADR-7. Nothing is fixed here; F-n are findings, OP-n decisions. No feature imports another feature in any Contracts section; every cross-feature type is planned in a core module. No new core module, no library replacing the stack.

## Modules and dependencies
```mermaid
flowchart LR
  androidApp -->|only| shared
  iosApp -.->|framework, not built| shared
  shared --> features & data[":core:data"]
  subgraph features[":feature:* (13 modules, kmp.feature)"]
    hc[ha-connection]; hv[house-view]; st[settings]; dl[device-linking]; rm[rooms]; ht[heating]; sp[speakers]
    vc[vacuum]; wt[weather]; zn[zones]; sc[scenes]; au[automations]; asst[assistant]
  end
  subgraph coreonly["units without a module (core tasks + house-view tasks)"]
    dc[device-control]; qa[quick-actions]; dy[daylight]
  end
  features --> domain[":core:domain"] & ui[":core:ui"] & ds[":core:designsystem"] & hvw[":core:houseviewer"] & net[":core:network"] & db[":core:database"] & store[":core:datastore"]
  coreonly -.->|types live in| domain & data & ui
  data --> domain & net & db & store
  ui --> ds
  domain & net & db & store & hvw & ui & data --> common[":core:common"]
```

## Build order
_foundation, then: ha-connection 1 (login, banner) - house-view 2 (needs the banner, `onConnected`) - settings 3 (`ConnectionRoute`) - device-linking 4 (`HouseRoute`, settings entry; runs hv-T15, settings T14) - device-control 5 (core only; `DeviceRowUi` of 4; runs HV-T7) - rooms 6 (device-control content; runs hv-T16) - heating 7 - speakers 8 - vacuum 9 - quick-actions 10 (device-control types; HV-T8) - weather 11 (HV-T9) - daylight 12 (HV-T10, VL1) - zones 13 (rooms' KeyPlan, daylight; HV-T11) - scenes 14 (zones, `TurnOnLamp` of 10; HV-T12, RM-T8, Z12) - automations 15 (vacuum, zones, scenes; L1 heating T8, L2 settings T13, L3 vacuum) - assistant 16 (every owner; HV-T14, ZV, VV). HV-T13, DL-T16, VL2, Z11 wait for the renderer (bridge gaps). See F-20, F-21.

## Routes and navigation (no route name is declared twice; `RoomRoute` has one owner, F-11)
| Route | Feature | Reached from (lambda in AppNavHost) |
|---|---|---|
| `StartRoute`, `MenuRoute` (dialog) | shared | start destination; every `onOpenMenu` |
| `SetupRoute(mode)`, `CertificateChangedRoute` (dialog), `ConnectionRoute`, `ChangeAddressRoute`, `SwitchHomeRoute` | ha-connection | StartDestination.SETUP; `certificateChanged`; settings `onOpenConnection`; every `onLogInAgain`; settings `onAppDataDeleted` |
| `HouseRoute` (object; `HouseRoute(roomId: String? = null)` after hv-T16, F-11) | house-view | StartDestination.HOME; `onConnected` (F-10); MenuEntry.HOME; device-linking `onOpenHome`; rooms and zones `onShowInHouse` |
| `SettingsRoute`, `ThemeModeRoute`, `UnitsRoute`, `AssistantSettingsRoute`, `AboutRoute`, `LicencesRoute`, `LicenceRoute(libraryId)`, `PrivacyRoute`, `AppDataDeletedRoute` | settings | MenuEntry.SETTINGS; assistant `onOpenAssistantSettings` |
| `LinkingGateRoute`, `LinkingSetupRoute(scope, deviceId)`, `PlaceMarkerRoute`, `DevicesAndModelRoute`, `DevicePageRoute`, `ModelRoomRoute`, `PickRoute` | device-linking | `onConnected` (F-10); `onOpenDevicesAndModel` of settings, house-view, rooms, heating, speakers, vacuum; hv-T15 `onLinkNewDevices`, `onLinkDevice` |
| `RoomsRoute`, `RoomRoute(roomId)`, `RenameRoomRoute(roomId)` | rooms | MenuEntry.ROOMS; device-linking `onRenameRoom`; house-view `onOpenPlaceScenes(ROOM, id)` (scenes T12) |
| `HeatingRoute` / `SpeakersRoute`, `NowPlayingRoute(speakerId)` | heating / speakers | MenuEntry.HEATING / MenuEntry.SPEAKERS |
| `VacuumRoute`, `CleaningScheduleRoute(robotDeviceId, scheduleId)` | vacuum | MenuEntry.VACUUM; automations `onOpenCleaningSchedule` |
| `ForecastRoute` (dialog) | weather | house-view `onOpenForecast` (T9) |
| `ZonesRoute`, `ZoneRoute(zoneId)`, `ZoneEditorRoute(zoneId?)` | zones | MenuEntry.ZONES; house-view `onOpenPlaceScenes(ZONE, id)` |
| `SceneListRoute`, `NewSceneRoute`, `SceneEditorRoute` (owner kind and id) | scenes | rooms and zones `onAddScene`, `onEditScenes`; no MenuEntry |
| `AutomationsRoute`, `NewAutomationRoute`, `AutomationEditorRoute(kind, id)`, `HolidayRoute` | automations | MenuEntry.AUTOMATIONS |
| `ChatRoute` | assistant | MenuEntry.CHAT; scenes `onOpenAssistant`. No voice route exists (F-9) |

## Shared types and who uses them
`-->` uses a core:domain repository (through its use cases); `..>` shows a core:ui model. Owners: Home/DeviceState/Connection/Settings foundation, Link device-linking, AssistantSetup settings, RoomDevices device-control, QuickAction quick-actions, CleaningSchedule vacuum, Weather weather, Sun daylight, Zone zones, Scene scenes, Automation automations, Conversation assistant. Every banner screen also uses `ConnectionBannerUi` (not drawn).
```mermaid
classDiagram
  direction LR
  ObserveRoomDevicesUseCase --> HomeRepository
  ObserveRoomDevicesUseCase --> DeviceStateRepository
  SendDeviceCommandUseCase --> DeviceStateRepository
  HouseViewModel --> ObserveRoomDevicesUseCase
  HouseViewModel --> QuickActionRepository
  HouseViewModel --> WeatherRepository
  HouseViewModel --> SunRepository
  HouseViewModel --> ZoneRepository
  HouseViewModel --> SceneRepository
  HouseViewModel --> ConversationRepository
  HouseViewModel ..> RoomPanelBodyUi
  HouseViewModel ..> SceneTileUi
  HouseViewModel ..> NowUi
  HouseViewModel ..> LiveCardUi
  RoomViewModel --> ObserveRoomDevicesUseCase
  RoomViewModel ..> SceneTileUi
  RoomViewModel ..> KeyPlanUi
  ZoneViewModel --> ZoneRepository
  ZoneViewModel --> ObserveRoomDevicesUseCase
  ZoneViewModel ..> ZoneDevicesUi
  ZoneViewModel ..> KeyPlanUi
  HeatingViewModel --> AutomationRepository
  SpeakersViewModel --> SendDeviceCommandUseCase
  VacuumViewModel --> CleaningScheduleRepository
  SceneEditorViewModel --> SceneRepository
  AutomationEditorViewModel --> AutomationRepository
  AutomationEditorViewModel --> CleaningScheduleRepository
  AutomationEditorViewModel --> SceneRepository
  ForecastViewModel --> WeatherRepository
  LinkingSetupViewModel --> LinkRepository
  LinkingSetupViewModel ..> DeviceRowUi
  ChatViewModel --> ConversationRepository
  ChatViewModel --> AssistantSetupRepository
```

## Consistency findings
| # | Kind | Files | Detail |
|---|---|---|---|
| F-1 | conflicting type | _foundation, ha-connection, assistant | `AppError` is sealed in core:common; ha-connection AQ-2 checked that its direct subtypes must live in that module. assistant declares `sealed interface AssistantError : AppError` (Off, NoProvider, NothingHeard) in core:domain: it cannot compile. Section 11 needs a human fix. |
| F-2 | duplicate type | settings, weather | Two core:domain `UnitConversion.kt`: settings `fromCelsius`, `toCelsius`, `WindSpeedUnit.fromMetresPerSecond`, `ClockTime`, `DayPeriod`, `toClockTime`, `toHourOfDay`; weather `fromCelsius`, `toCelsius`, `WindSpeedUnit.fromKmh` with `CurrentWeather.windSpeedKmh`. Same functions twice, wind base unit differs (weather AQ-3). |
| F-3 | conflicting type | _foundation, settings, vacuum, quick-actions, daylight, device-control | Foundation contracts changed elsewhere and not shown there: `SettingsRepository.update(AppSettings)` becomes six setters, `SecretStore.storedKeys`, `LocalDataRepository.deleteConversations`, `BuildInfo` (settings AQ-2); `AppSettings.firstDayOfWeek`, `RegionDefaults.firstDayOfWeek()` (vacuum AQ-4); `UiText.PluralResource` (quick-actions). Its module diagram and build order name `:feature:daylight`, `:feature:device-control`, `:feature:quick-actions`, which their plans do not create (daylight AQ-2, device-control AQ-1, quick-actions AQ-1); OQ-1 keeps RadiatorPanel, SpeakerPanel, VacuumPanel, DeviceControl in device-control, which puts them in core:ui (house-view AQ-1, decided). |
| F-4 | conflicting type | ha-connection, settings, speakers, heating, rooms, zones, scenes, vacuum, automations, assistant, house-view | `ConnectionBanner` gains `onLogIn`; `CERTIFICATE_CHANGED` joins SocketState and ConnectionStatus; ha-connection says every graph with the banner takes `onLogInAgain`. settings and speakers draw the quiet banner without it and map every status but CONNECTED/CONNECTING to NOT_CONNECTED; the others map as ha-connection (settings AQ-5, speakers AQ-6, heating AQ-7). Nine plans write their own `ConnectionStatus.toBannerUi()` with two mappings. |
| F-5 | conflicting type | house-view, device-control, device-linking, rooms, quick-actions, scenes, assistant | house-view's contract grows in other plans and its Contracts section shows none of it: HV-T7 (+4 state fields, +24 actions, +1 event, +18 use cases, `onOpenDevicesAndModel`, device-control AQ-8); hv-T15 (`onLinkNewDevices`, `onLinkDevice`, `newDevicesBanner`) and hv-T16 (`HouseRoute(roomId)`, `savedStateHandle`), both missing from house-view's tasks T0..T14; quick-actions replaces 3 provisional use cases, adds `roomActions`; scenes T12 `roomScenes`, `homeSceneGroups`, `OnAddSceneClick`, `OpenPlaceScenes`, `onOpenPlaceScenes`; assistant T14 `mic`, `live`, 6 actions, `onOpenAppSystemSettings`. |
| F-6 | conflicting type | house-view, weather, daylight, zones, scenes, vacuum | Provisional names differ from the owners': `ObserveCurrentWeatherUseCase(): Flow<CurrentWeather?>` vs `Flow<WeatherReport>` (house-view T9 needs its own `NowUiMapper.kt` and 15 words, weather AQ-1, AQ-2); `ObserveDaylightUseCase(): Flow<Float>` vs `Flow<Daylight>`; house-view T10 still names `AppGround(night)` and `HouseUiState.night` (ADR-2: `AppGround(daylight)`); `daylight: Float = 1f` (house-view, zones, scenes) vs `Float? = null` (vacuum, daylight AQ-3 for R-1.3). |
| F-7 | conflicting type | scenes, house-view, rooms, zones, automations | `ObserveScenesUseCase(ownerId: String)` (house-view, rooms, zones), "every owner giving `SceneChoice`" (automations AQ-4) vs scenes' `ObserveScenesUseCase(owner: SceneOwner): Flow<List<SceneItem>>`; `DeleteOwnerScenesUseCase(ownerId)` vs `(owner)`. Scenes has no all-owners use case and no scene service calls for automations' `PublishContext.sceneActions` (scenes AQ-3: automations run the HA scene via `Scene.haEntityId`). |
| F-8 | conflicting type | scenes, rooms, zones, house-view, vacuum, ADR-6, ADR-1, settings, heating, speakers, device-linking, device-control | Tags renamed by later plans, so earlier E2E rows break: scenes replaces `rm_scene_<id>`, `rm_add_scene`, `rm_no_scenes`, `zn_scene_<id>`, `house_scene_<id>` by core:ui `scene_tile_<id>`, `scene_add`, `scene_none`; zones moves `KeyPlan` to core:ui as `KeyPlan(plan, highlightedRoomIds: Set<String>)`, tag `keyplan` (rooms: `KeyPlan(plan, roomId: String)`, `rm_keyplan`); ADR-6 `day_tile_<mon..sun>` replaces vacuum's `sched_day_<mon..sun>` (L3). Menu: ADR-1 `menu-entry-<key>` used by rooms, zones, scenes, automations, assistant; settings, heating, speakers say the foundation names no tag. Hyphen tags (`app-start`, `menu-entry-*`) differ from `toTagId()` `[a-z0-9_]`. Shared prefixes, no exact duplicate: `pick_` (device-linking `pick_item_<n>`, `pick_none`; core:ui `pick_clean`, `pick_done`, `pick_room_<id>`), `room_` (`room_area`, `room_rename`; core:ui `room_not_in_model`, `room_empty_devices`), `device_` (DevicePage; core:ui `device_tile_`, `device_row_`). |
| F-9 | conflicting type | house-view, zones, vacuum, assistant | `onOpenVoice` goes to "assistant's voice route" in house-view (`(roomId, deviceId)`), zones (`()`), vacuum (`(roomId, deviceId)`, `VacuumEvent.OpenVoice(deviceId)`); assistant defines no such route and replaces the lambdas by `onOpenAppSystemSettings` and live mode in each house ViewModel (assistant AQ-1). |
| F-10 | route claimed twice | ha-connection, device-linking | `onConnected`: ha-connection sends it to house-view's start route with `popUpTo(0)`; device-linking sends it to `LinkingGateRoute` with `popUpTo(0)` (device-linking AQ-5). One lambda, two targets in `AppNavHost`. |
| F-11 | conflicting type | house-view, rooms, zones, heating, device-linking, scenes, _foundation | `HouseRoute` is a `data object` (house-view) and `data class HouseRoute(val roomId: String? = null)` (rooms hv-T16, used by zones); heating `popUpTo(HouseRoute)`, device-linking `onOpenHome -> HouseRoute` and the menu rule "popUpTo the home route" use the object form and are built before rooms. `RoomRoute` has one owner (rooms; device-linking's is `ModelRoomRoute`), but a room now has two destinations, `RoomRoute(roomId)` and `HouseRoute(roomId)`; scenes T12 sends house-view's `onOpenPlaceScenes(ROOM, id)` to `RoomRoute`, so a scene action in the house leaves the house. |
| F-12 | duplicate type | _foundation, device-linking, rooms, zones | The area three times: core:data `HaAreaDto` (+`labels`, zones), device-linking `AreaDto(area_id, name)` + `HaArea(id, name)`, rooms `AreaDto(area_id, name)` + `Area(id, name)` + `AreaRepository`; both read `config/area_registry/list` (rooms AQ-7). Two users: rule of two puts one model in core. |
| F-13 | duplicate type | device-linking, device-control | `config/entity_registry/list` has two wire models: device-linking `EntityRegistryDto` (feature) and device-control `EntityRegistryEntryDto` + `EntityRef` (core:data); service calls twice: device-linking `RegistryRemoteDataSource.callService` and device-control `ServiceCallDto`. |
| F-14 | duplicate type | house-view, rooms, zones, assistant | `LampLight(rgb, kelvin)` (house-view), `RoomLight(rgb, kelvin, brightnessPct)` (rooms), `ActionLight(rgb, kelvin)` (assistant); plan outline three times: `HouseOutline`/`RoomShape`/`HousePlanUi` (house-view), `PlanOutline`/`RoomOutline`/`KeyPlanUi` (rooms), `List<Room>.toKeyPlanUi(view)` (zones) (rooms AQ-8). |
| F-15 | duplicate type | heating, automations, scenes, vacuum, device-linking, quick-actions, _foundation | `TargetRange` + `TargetRules` (heating) and `RadiatorRange` with `snap`/`step` (automations) hold one rule; scenes' `StepSceneRadiatorUseCase` a third use. `DayTileUi` and `TimePickerUi` in vacuum and automations; `ChoiceRowUi` names two different types (device-linking, automations). Boost three ways: foundation `boost` + `SetBoost`, heating `supportsBoost` (`SetBoost` -> `set_preset_mode`), quick-actions `presetMode` + `SetPresetMode` (two commands, one service); heating's `Radiator.supportsBoost` and `DeviceRow.divider` are in its Files and diagram, not its Contracts. |
| F-16 | conflicting type | heating, vacuum, automations | heating T8 proposes `RadiatorSchedule`, `HolidayPause` and their use cases; automations owns them and adds `scheduleId` (heating AQ-8). automations changes vacuum's built types: `CleaningSchedule` + `name`, `changedInHa`; entity + 3 columns; `HaAutomationConfigDto` `trigger`/`action` become `List<JsonObject>` (automations AQ-2, AQ-3). |
| F-17 | conflicting type | vacuum, automations, scenes, settings, device-linking, zones | Ids: vacuum `twinhaus_clean_<hex>`, automations `twinhaus_auto_`, `twinhaus_holiday`, scenes' HA scene config `twinhaus_<ms>`. automations' `appAutomationIds()` takes every state whose `id` starts `twinhaus_` (settings T13 removes them): without an `automation.` domain filter it returns scenes. Labels `twinhaus-device-`, `-room-`, `-marker-`, `-zone-`, `-scene-` are distinct (device-linking AQ-2, zones AQ-2, scenes AQ-1); each reader must skip the others' prefixes. |
| F-18 | build order | assistant, automations, zones, device-linking | assistant moves built feature types into core:domain (AQ-2): automations `AutomationKind`, `AutomationDraft`, `SaveOutcome`, `SaveAutomationUseCase`, `DeleteAutomationUseCase`; zones `ZoneSaveOutcome`, `zoneNameKey`, `SaveZoneUseCase`, `DeleteZoneUseCase`; device-linking `RenameHaDeviceUseCase`, `RenameGroupUseCase`, `RegistryRepository.renameDevice/renameEntity` -> `HomeRepository.renameHaDevice/renameEntity`. Rule of two holds; the owners' contracts still call them feature types. |
| F-19 | core growth without rule of two or ADR | ADR-1, ADR-7, house-view, device-control, speakers, heating, quick-actions, scenes, vacuum, ha-connection | ADR-1 amendments live only in AQs: `AppSheet`/`AppHouseScreen` `expanded`, `onExpandedChange`, `AppMotion` reduced motion (house-view AQ-3); `AppSheet` `narrow`, `maxHeight` (speakers AQ-4) besides ADR-7's AppSheet change; `AppColorPicker` `onChangeFinished` (device-control AQ-3) and `pins`, `onPinClick` (scenes AQ-7); `AppIconButton` `onRepeat`; `AppSizes.dial` (heating AQ-1); `AppActionTile` two lines, `selected`, proposed `SwitchedDisabled` (quick-actions AQ-3). One-user core types, each with a reason: `VacuumPreferences` (core:datastore), `HomeAssistantHandshake` (core:network, ha-connection AQ-3), `Place`/`PlaceUi` (core:ui, foundation OQ-1). |
| F-20 | build order | _foundation, rooms, heating, speakers, ADR-3, weather, daylight, ha-connection, device-linking, vacuum | Foundation: rooms 6th, heating 7th, speakers 8th; rooms says 7th, heating 8th, speakers 8th, none 6th. heating needs kotlinx-datetime (`LocalDate` in `HeatingMode.Holiday`), added by weather (11th) and daylight D0 (12th). ADR-3 says rooms uses `AppPanes` (heating T3), but rooms, built earlier, plans `RoomPanes` (blocking rooms AQ-1). ha-connection Setup and device-linking setup and place show the house without daylight and no task adds it (daylight AQ-5); vacuum VL1 runs "in the daylight unit", absent from daylight's tasks. |
| F-21 | build order | _foundation, device-linking, vacuum, quick-actions, weather, zones, scenes, automations, assistant | Database: foundation version 1, device-linking 2 (`MIGRATION_1_2`, rekeys `DeviceLinkEntity`); all later plans say "version + 1" (quick-actions AQ-7 asks the overview). In build order: vacuum 3, quick-actions 4, weather 5, zones 6, scenes 7, automations 8 (2 tables, 3 ALTER of CleaningSchedule), assistant 9. Names differ (`MIGRATION_1_2` vs `XMigration`). |
| F-22 | conflicting type | _foundation, daylight, weather, device-linking, vacuum, quick-actions, zones, scenes, automations, settings, assistant | `LocalDataRepositoryImpl` gains sources from 10 plans. `deleteHomeCopy()` (switch home) clears sun, weather, link prefs, vacuum picks, quick actions, zones, scenes, but not cleaning schedules (vacuum) or automations (only `deleteEverything()`), which then point at the old home (settings AQ-3, daylight AQ-6 asked for this check). |

Kinds: duplicate type, conflicting type, route claimed twice, feature depends on feature, core growth without rule of two or ADR, build order. Feature depends on feature: none. Identical per-feature mappers (`toViewerState()` x5, `toBannerUi()` x9, device UI mappers x3, `toLiveCardUi()` x3) are allowed by section 05.

## Open points for the human
(each point carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OP-1 [blocking]: F-1. How a module defines its own errors under a sealed `AppError` (section 11; ha-connection AQ-2). Blocks assistant's core tasks.
- OP-2 [blocking]: F-10, F-11. Where `onConnected` leads, and when `HouseRoute` takes `roomId` (before device-linking, or hv-T16 updates every use). Blocks device-linking T14.
- OP-3 [blocking]: F-21. Approve the database version order (vacuum 3 to assistant 9) and one migration naming rule before vacuum's unit.
- OP-4 [non-blocking]: F-19. One ADR draft (or an ADR-1 revision) for all component amendments, before device-control's unit.
- OP-5 [non-blocking]: F-2, F-12 to F-15. Which duplicate becomes the one core type (UnitConversion, area, entity registry, lights and plan outline, radiator range, boost command).
- OP-6 [non-blocking]: F-4, F-11, F-22. Banner policy for settings and speakers; which room destination a house scene action opens; what switch home deletes.
- OP-7 [non-blocking]: F-3, F-5 to F-9, F-16 to F-18, F-20. Owner plans redraw their Contracts with the settled names before the consumer tasks run; the plans' own blocking AQs stay with them.
