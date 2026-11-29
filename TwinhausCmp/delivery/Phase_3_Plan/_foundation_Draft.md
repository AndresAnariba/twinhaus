# Plan: _foundation
Spec: delivery/Phase_1_Spec/_app_Approved.md   Design: delivery/Phase_2_Design/_system_Approved.md   ADRs: ADR-1 (design system)
Maximum 220 lines. Signatures only. Every core package is `com.twinhaus.core.<name>`; `shared` is `com.twinhaus.app`.

## Build order
_foundation, then: ha-connection, house-view, settings, device-linking, device-control, rooms, heating, speakers, vacuum, quick-actions,
weather, daylight, zones, scenes, automations, assistant (feature map; see AQ-1).

## Project
Namespace root: com.twinhaus   Min SDK: 24 (target and compile 37)   iOS targets: iosArm64, iosSimulatorArm64 (thin host, not built)
Modules created here: build-logic (AppConfig, kmp.library, kmp.compose, kmp.feature), `shared`, androidApp (iosApp adapted), core: common, network, database, datastore, designsystem, ui, domain, data, houseviewer (all named in section 01; no new core module)
Features: feature/<name>/ = :feature:<name>, each applying `kmp.feature`, created by its own plan's T0
Database: Room 2.8.5 + KSP 2.3.14 + `androidx.sqlite:sqlite-bundled` 2.6.2 (KMP, one `@Database` for the offline copies; a human records it in PROJECT.md)   Preferences: DataStore 1.3.0 (`datastore-preferences-core`, `PreferenceDataStoreFactory.createWithPath`)
Variants: flavor dimension `home`: `mock` (example home, fake Home Assistant), `real` (owner's home)   Smoke: SMOKE_APK_TASK `:androidApp:assembleMockDebug`, SMOKE_APK_PATH `androidApp/build/outputs/apk/mock/debug/androidApp-mock-debug.apk` in harness/verify.conf
Pinned (Maven Central and Google Maven, checked 2026-11-30): Koin 4.2.2, Ktor 3.6.2 (core, okhttp, darwin, websockets, auth, content-negotiation, logging, mock), kotlinx-serialization 1.13.0, coroutines 1.11.0, navigation-compose (org.jetbrains.androidx) 2.10.0, material3-adaptive 1.3.0, Mokkery
  3.6.0, Turbine 1.2.1, Robolectric 4.18.1, Roborazzi 1.79.0, Kover 0.9.11. Edge to edge: `MainActivity` calls `enableEdgeToEdge()` before `setContent`; `AppHouseScreen` and `AppPage` apply the insets (ADR-1).

## Decisions handed over by phase 2
- OQ-1 (shared domain components): DeviceList, DeviceRow, LampTile, LampPanel, SceneTile, Place, Now, NowHead go to `core:ui` (section 03 "shared UI models") as stateless composables over `core:ui` UI models (`XUi`) with callbacks. `core:ui` cannot see `core:domain`, so each feature maps to them in
  its own `presentation/model/*UiMapper.kt` (section 05). Each is planned with its UI model by the first plan that needs it ("Changes outside the feature module"). RadiatorPanel, SpeakerPanel, VacuumPanel and DeviceControl have one user each and stay in that feature. No new module.
- OQ-5 (menu and navigation): a menu button, no rail or bar (foundation spec 11.1). `AppMenu` is a generic base component (ADR-1). The menu is a `dialog<MenuRoute>` destination of `shared`; every graph whose screen shows the menu button takes `onOpenMenu: () -> Unit`; `shared` builds the entries
  (`MenuEntry`), navigates to each feature's start route (`launchSingleTop`, `popUpTo` the home route) and marks the current one (`hasRoute`).

## Module dependencies (section 03; every feature gets the same core set through `kmp.feature`)
```mermaid
flowchart LR
  androidApp -->|only| shared
  iosApp -.->|framework, not built| shared
  shared --> features
  shared --> data[":core:data"]
  subgraph features[":feature:*"]
    hc[ha-connection]; hv[house-view]; st[settings]; dl[device-linking]; dc[device-control]; rm[rooms]; ht[heating]; sp[speakers]
    vc[vacuum]; qa[quick-actions]; wt[weather]; dy[daylight]; zn[zones]; sc[scenes]; au[automations]; asst[assistant]
  end
  features --> domain[":core:domain"] & ui[":core:ui"] & ds[":core:designsystem"] & hvw[":core:houseviewer"] & net[":core:network"] & db[":core:database"] & store[":core:datastore"]
  data --> domain & net & db & store
  ui --> ds
  domain & net & db & store & hvw & ui & data --> common[":core:common"]
```

## Contracts (shared; features reference these by name, never redefine them)
core:common: `sealed interface AppResult<out T> { data class Success<T>(val data: T); data class Failure(val error: AppError) }`; `AppResult<T>.map(transform: (T) -> R): AppResult<R>`, `.onSuccess(action: (T) -> Unit): AppResult<T>`, `.onFailure(action: (AppError) -> Unit): AppResult<T>`,
  `.asEmptyResult(): AppResult<Unit>`; `sealed interface AppError` with `enum Network { NO_INTERNET, TIMEOUT, UNAUTHORIZED, NOT_FOUND, SERVER, SERIALIZATION, UNKNOWN }` and `enum Local { NOT_FOUND, DISK_FULL, UNKNOWN }` (section 11); `interface DispatcherProvider { val main: CoroutineDispatcher; val
  io: CoroutineDispatcher; val default: CoroutineDispatcher }`, `class StandardDispatcherProvider : DispatcherProvider`; Koin `commonModule` (dispatchers, `kotlin.time.Clock.System`).
core:network: `object HttpClientFactory { fun create(engine: HttpClientEngine, auth: HomeAssistantAuth): HttpClient }` (JSON ignoreUnknownKeys, timeouts, WebSockets, bearer `Auth`, Logging with `Authorization` sanitized); `suspend fun <T> safeCall(block: suspend () -> T): AppResult<T>` (rethrows
  CancellationException); `interface HomeAssistantAuth { suspend fun baseUrl(): String?; suspend fun loadTokens(): AuthTokens?; suspend fun refreshTokens(client: HttpClient): AuthTokens? }`; `data class AuthTokens(val accessToken: String, val refreshToken: String?)`; `interface HomeAssistantSocket {
  val state: StateFlow<SocketState>; suspend fun connect(): AppResult<Unit>; suspend fun disconnect(); suspend fun command(type: String, payload: JsonObject): AppResult<JsonElement>; fun subscribe(eventType: String): Flow<JsonObject> }`; `enum class SocketState { DISCONNECTED, CONNECTING, CONNECTED,
  AUTH_INVALID }`; internal `HomeAssistantSocketImpl`, `HomeAssistantProtocol` (pure message building and parsing); package `fake` (AQ-4): internal `FakeHomeAssistantSocket`, `fakeHomeAssistantEngine(): HttpClientEngine` (invented states for the example home); Koin `networkModule`,
  `fakeNetworkModule`, `expect val networkPlatformModule`.
core:datastore: `interface SettingsPreferences { val stored: Flow<StoredSettings>; suspend fun update(transform: (StoredSettings) -> StoredSettings) }`; `data class StoredSettings(val themeMode: String?, val temperatureUnit: String?, val windSpeedUnit: String?, val timeFormat: String?, val
  assistantEnabled: Boolean, val assistantProvider: String?)`; `interface ConnectionPreferences { val stored: Flow<StoredConnection?>; suspend fun save(connection: StoredConnection); suspend fun clear() }`; `data class StoredConnection(val baseUrl: String, val haVersion: String, val userName:
  String, val isAdmin: Boolean, val accessTokenExpiresAt: Long?, val trustedCertificateSha256: String?)`; `interface SecretStore { suspend fun get(key: SecretKey): String?; suspend fun put(key: SecretKey, value: String); suspend fun remove(key: SecretKey) }`; `enum class SecretKey { HA_ACCESS_TOKEN,
  HA_REFRESH_TOKEN, CLAUDE_API_KEY }`; internal `SettingsPreferencesImpl`, `ConnectionPreferencesImpl`, `SecretStoreImpl` (Android: AES-GCM key in the Android Keystore, ciphertext in a DataStore file; iOS: Keychain); Koin `datastoreModule`, `expect val datastorePlatformModule`.
core:database: `abstract class AppDatabase : RoomDatabase { abstract fun deviceStateDao(): DeviceStateDao; abstract fun linkDao(): LinkDao }` (`@ConstructedBy(AppDatabaseConstructor::class)`, version 1); `DeviceStateEntity(@PrimaryKey entityId: String, state: String, attributesJson: String,
  lastChanged: Long)`; `RoomLinkEntity(@PrimaryKey roomId: String, areaId: String?)`; `DeviceLinkEntity(@PrimaryKey entityId: String, modelDeviceId: String)`; `interface DeviceStateDao { fun observeAll(): Flow<List<DeviceStateEntity>>; suspend fun upsertAll(states: List<DeviceStateEntity>); suspend
  fun deleteAll() }`; `interface LinkDao { fun observeRoomLinks(): Flow<List<RoomLinkEntity>>; fun observeDeviceLinks(): Flow<List<DeviceLinkEntity>>; suspend fun upsertRoomLinks(links: List<RoomLinkEntity>); suspend fun upsertDeviceLinks(links: List<DeviceLinkEntity>); suspend fun deleteAll() }`;
  `suspend fun <T> safeDbCall( block: suspend () -> T): AppResult<T>`; Koin `databaseModule`, `expect val databasePlatformModule` (`BundledSQLiteDriver`, `setQueryCoroutineContext(Dispatchers.IO)`). Later plans add their entities and DAOs to this one database, each with a migration.
core:domain models: `HomeConnection(baseUrl: String, isEncrypted: Boolean, haVersion: String, userName: String, isAdmin: Boolean)`; `enum ConnectionStatus { NOT_SET_UP, CONNECTING, CONNECTED, RECONNECTING, NOT_CONNECTED, RETRY_STOPPED, LOGIN_EXPIRED }` (ha-connection R-11, R-12, R-18, R-19);
  `AppSettings(themeMode: ThemeMode, temperatureUnit: TemperatureUnit, windSpeedUnit: WindSpeedUnit, timeFormat: TimeFormat, assistantEnabled: Boolean, assistantProvider: AssistantProvider)` (effective values, region defaults applied); `enum ThemeMode { SYSTEM, LIGHT, DARK }`, `TemperatureUnit {
  CELSIUS, FAHRENHEIT }`, `WindSpeedUnit { KMH, MS, MPH }`, `TimeFormat { H24, H12 }`, `AssistantProvider { FIREBASE, CLAUDE }`; `Home(rooms: List<Room>, devices: List<Device>)`; `Room(id: String, name: String, areaId: String?)`; `Device(id: String, kind: DeviceKind, roomId: String?, name: String,
  entityIds: List<String>, inModel: Boolean)`; `enum DeviceKind { LAMP, RADIATOR, SPEAKER, VACUUM }`; `DeviceStatus(deviceId: String, state: DeviceState, isStale: Boolean, isPending: Boolean)`; `sealed interface DeviceState { Lamp(isOn: Boolean, brightnessPct: Int?, rgb: Int?, kelvin: Int?,
  supportsColor: Boolean); Radiator(currentCelsius: Double?, targetCelsius: Double?, action: HeatingAction, boost: Boolean); Speaker(playback: Playback, volume: Float?, title: String?, artist: String?, groupMemberIds: List<String>); Vacuum(activity: VacuumActivity, batteryPct: Int?, fanSpeed:
  String?, fanSpeeds: List<String>); data object Unavailable }`; `enum HeatingAction { HEATING, IDLE, OFF }`, `Playback { PLAYING, PAUSED, IDLE }`, `VacuumActivity { CLEANING, RETURNING, DOCKED, IDLE, ERROR }`; `sealed interface DeviceCommand { SetOn(on: Boolean); SetBrightness(pct: Int);
  SetRgb(rgb: Int); SetKelvin(kelvin: Int); SetTargetTemperature(celsius: Double); SetBoost(on: Boolean); SetPlaying(playing: Boolean); SetVolume(level: Float); data object StartCleaning; data object ReturnToDock; SetFanSpeed(speed: String) }`. Temperatures are Celsius in the domain; feature plans
  extend these types under "Changes outside the feature module".
core:domain repositories: `ConnectionRepository { fun observeStatus(): Flow<ConnectionStatus>; fun observeConnection(): Flow<HomeConnection?>; suspend fun retry(): AppResult<Unit> }`; `SettingsRepository { fun observeSettings(): Flow<AppSettings>; suspend fun update(settings: AppSettings):
  AppResult<Unit> }`; `HomeRepository { fun observeHome(): Flow<Home>; suspend fun renameRoom(roomId: String, name: String): AppResult<Unit> }`; `DeviceStateRepository { fun observeStates(): Flow<Map<String, DeviceStatus>>; suspend fun send(deviceId: String, command: DeviceCommand): AppResult<Unit>
  }` (optimistic at once, `isPending` until confirmed, reverted on failure: ha-connection R-13); `LocalDataRepository { suspend fun deleteHomeCopy(): AppResult<Unit>; suspend fun deleteEverything(): AppResult<Unit> }` (ha-connection R-20, settings R-18).
core:domain use cases (`operator fun invoke`, users): `ObserveConnectionStatusUseCase(): Flow<ConnectionStatus>` and `RetryConnectionUseCase(): AppResult<Unit>` (every screen with the banner); `ObserveHomeConnectionUseCase(): Flow<HomeConnection?>` (shared, hc, st, dl, rm, zn, sc);
  `ObserveAppSettingsUseCase(): Flow<AppSettings>` (shared, st, dc, ht, wt, au); `ObserveHomeUseCase(): Flow<Home>` (hv, dl, dc, rm, ht, sp, vc, qa, zn, sc); `RenameRoomUseCase(roomId: String, name: String): AppResult<Unit>` (dl, rm); `ObserveDeviceStatesUseCase(): Flow<Map<String, DeviceStatus>>`
  (hv, dc, rm, ht, sp, vc, qa, sc); `SendDeviceCommandUseCase(deviceId: String, command: DeviceCommand): AppResult<Unit>` (dc, rm, ht, sp, vc, qa).
core:data (all internal): `ConnectionRepositoryImpl(socket, connectionPreferences, clock, dispatchers)` (30 s to NOT_CONNECTED, 5 min to RETRY_STOPPED), `HomeAssistantAuthImpl( connectionPreferences, secretStore) : HomeAssistantAuth`, `SettingsRepositoryImpl(settingsPreferences, regionDefaults)`,
  `HomeRepositoryImpl(houseFiles, socket, linkDao, dispatchers)`, `DeviceStateRepositoryImpl(socket, deviceStateDao, homeRepository, dispatchers)`, `LocalDataRepositoryImpl(deviceStateDao, linkDao, connectionPreferences, settingsPreferences, secretStore)`; `interface HouseFilesDataSource { suspend
  fun readManifest(): AppResult<String> }` (reads `house/manifest.json` from the assets) and `interface RegionDefaults { fun temperatureUnit(): TemperatureUnit; fun windSpeedUnit(): WindSpeedUnit; fun timeFormat(): TimeFormat }` (platform, `expect val dataPlatformModule`); DTOs `ManifestDto`,
  `HaStateDto`, `HaAreaDto`; mappers `ManifestMapper.kt`, `HaStateMapper.kt`, `DeviceStateEntityMapper.kt`, `ConnectionMapper.kt`, `SettingsMapper.kt`; Koin `dataModule`.
core:designsystem: the theme, tokens, `App*` components, `AppLayout`/`currentAppLayout()` and the light surface exactly as listed in ADR-1 (part of this contract).
core:ui: `sealed interface UiText { data class DynamicString(val value: String); class Resource(val res: StringResource, vararg val args: Any) }`, `@Composable fun UiText.asString(): String`, `fun AppError.toUiText(): UiText`; `@Composable fun <T> ObserveAsEvents(flow: Flow<T>, key1: Any? = null,
  onEvent: (T) -> Unit)`; `enum class ConnectionBannerUi { NONE, RECONNECTING, NOT_CONNECTED, RETRY, LOGIN }`, `@Composable fun ConnectionBanner(banner: ConnectionBannerUi, onRetry: () -> Unit, over: AppOver)`; strings (English only): OK, Cancel, Retry, generic errors, banner texts.
core:houseviewer: `@Composable expect fun HouseViewer(controller: HouseViewerController, modifier: Modifier = Modifier)`; `@Composable fun rememberHouseViewerController(config: HouseViewerConfig): HouseViewerController`; `class HouseViewerController { val events: Flow<ViewerEvent>; fun
  setDeviceState(deviceId: String, state: ViewerDeviceState); fun setDeviceStates(states: Map<String, ViewerDeviceState>); fun focusRoom(roomId: String?); fun resetCamera(); fun setView(view: ViewerView); fun setRotationEnabled(enabled: Boolean); fun setDaylight(level: Float, animate: Boolean =
  true); fun setPadding(padding: ViewerPadding); fun setBackground(color: String); fun setNightBackground(color: String?) }` (BRIDGE.md 1.6); `HouseViewerConfig(background: String, nightBackground: String?)` (loads `index.html?rotate=1&autofocus=0&surroundings=none`); `sealed interface ViewerEvent {
  Ready(bridgeVersion: String); DeviceTapped(deviceId: String, roomId: String?); RoomTapped(roomId: String, wasFocused: Boolean); BackgroundTapped(focusedRoom: String?); CameraChanged(azimuth: Float, elevation: Float, zoom: Float, isDefault: Boolean, focusedRoom: String?); Error(message: String) }`;
  `sealed interface ViewerDeviceState { Light(on: Boolean, brightnessPct: Int?, rgb: Int?, kelvin: Int?); Climate(hvacAction: String); MediaPlayer(state: String); Vacuum(state: String) }`; `ViewerView(azimuth: Float?, elevation: Float?, zoom: Float?)`; `ViewerPadding(top: Float, right: Float,
  bottom: Float, left: Float)`; internal `interface BridgeChannel { fun evaluate(script: String); val messages: Flow<String> }`. Android: `WebView` + `WebViewAssetLoader` (`AssetsPathHandler`, `https://appassets.androidplatform.net/assets/house/viewer/index.html`); iOS: a thin `WKWebView` actual
  (not built). Features map their states with `toViewerState()` in their `presentation/model/*Mapper.kt`.
`shared`: `@Composable fun App()` (AppTheme from `themeMode`, `testTagsAsResourceId` on the root); `presentation/AppViewModel(observeAppSettings: ObserveAppSettingsUseCase, observeHomeConnection: ObserveHomeConnectionUseCase) : ViewModel { val state: StateFlow<AppUiState> }`
  (`WhileSubscribed(5_000)`; no Action, no user input); `AppUiState(isLoading: Boolean = true, themeMode: ThemeMode = ThemeMode.SYSTEM, start: StartDestination? = null)`; `enum StartDestination { SETUP, HOME }` (the login gate: no connection is SETUP); `navigation/AppNavHost(state: AppUiState,
  navController: NavHostController = rememberNavController())`; `@Serializable data object StartRoute` (start destination, test tag `app-start`, routes on once `start` is known with `popUpTo<StartRoute> { inclusive = true }`); `@Serializable data object MenuRoute`; `enum MenuEntry { HOME, ROOMS,
  ZONES, HEATING, SPEAKERS, VACUUM, AUTOMATIONS, CHAT, SETTINGS }` (design order, SETTINGS in the footer, an entry appears once its feature is built); `enum AppVariant { MOCK, REAL }`; `fun initKoin(variant: AppVariant, config: KoinAppDeclaration? = null)` (MOCK binds `fakeNetworkModule`); `fun
  MainViewController(): UIViewController`.

## Class diagram (drawn from the contracts above; ADR-1 composables are functions and not drawn)
```mermaid
classDiagram
  direction LR
  AppResult~T~ : <<sealed>> Success(data T), Failure(error AppError)
  AppError : <<sealed>> Network, Local
  DispatcherProvider : <<interface>> +main, io, default
  StandardDispatcherProvider ..|> DispatcherProvider
  HomeAssistantAuth : <<interface>> +baseUrl() String?, loadTokens() AuthTokens?, refreshTokens(client) AuthTokens?
  AuthTokens : +accessToken, refreshToken
  HomeAssistantSocket : <<interface>> +state StateFlow~SocketState~, connect(), disconnect(), command(type, payload), subscribe(eventType)
  SocketState : <<enum>> DISCONNECTED, CONNECTING, CONNECTED, AUTH_INVALID
  SettingsPreferences : <<interface>> +stored Flow~StoredSettings~, update(transform)
  StoredSettings : +themeMode, temperatureUnit, windSpeedUnit, timeFormat, assistantEnabled, assistantProvider
  ConnectionPreferences : <<interface>> +stored Flow~StoredConnection?~, save(connection), clear()
  StoredConnection : +baseUrl, haVersion, userName, isAdmin, accessTokenExpiresAt, trustedCertificateSha256
  SecretStore : <<interface>> +get(key), put(key, value), remove(key)
  SecretKey : <<enum>> HA_ACCESS_TOKEN, HA_REFRESH_TOKEN, CLAUDE_API_KEY
  AppDatabase : +deviceStateDao() DeviceStateDao, linkDao() LinkDao
  DeviceStateEntity : +entityId, state, attributesJson, lastChanged
  RoomLinkEntity : +roomId, areaId
  DeviceLinkEntity : +entityId, modelDeviceId
  DeviceStateDao : +observeAll() Flow, upsertAll(states), deleteAll()
  LinkDao : +observeRoomLinks(), observeDeviceLinks(), upsertRoomLinks(links), upsertDeviceLinks(links), deleteAll()
  HomeConnection : +baseUrl, isEncrypted, haVersion, userName, isAdmin
  ConnectionStatus : <<enum>> NOT_SET_UP, CONNECTING, CONNECTED, RECONNECTING, NOT_CONNECTED, RETRY_STOPPED, LOGIN_EXPIRED
  AppSettings : +themeMode, temperatureUnit, windSpeedUnit, timeFormat, assistantEnabled, assistantProvider
  Home : +rooms List~Room~, devices List~Device~
  Room : +id, name, areaId
  Device : +id, kind DeviceKind, roomId, name, entityIds, inModel
  DeviceStatus : +deviceId, state DeviceState, isStale, isPending
  DeviceState : <<sealed>> Lamp, Radiator, Speaker, Vacuum, Unavailable
  DeviceCommand : <<sealed>> SetOn, SetBrightness, SetRgb, SetKelvin, SetTargetTemperature, SetBoost, SetPlaying, SetVolume, StartCleaning, ReturnToDock, SetFanSpeed
  ConnectionRepository : <<interface>> +observeStatus(), observeConnection(), retry() AppResult~Unit~
  SettingsRepository : <<interface>> +observeSettings() Flow~AppSettings~, update(settings) AppResult~Unit~
  HomeRepository : <<interface>> +observeHome() Flow~Home~, renameRoom(roomId, name) AppResult~Unit~
  DeviceStateRepository : <<interface>> +observeStates() Flow~Map~, send(deviceId, command) AppResult~Unit~
  LocalDataRepository : <<interface>> +deleteHomeCopy(), deleteEverything() AppResult~Unit~
  ObserveConnectionStatusUseCase : +invoke() Flow~ConnectionStatus~
  RetryConnectionUseCase : +invoke() AppResult~Unit~
  ObserveHomeConnectionUseCase : +invoke() Flow~HomeConnection?~
  ObserveAppSettingsUseCase : +invoke() Flow~AppSettings~
  ObserveHomeUseCase : +invoke() Flow~Home~
  RenameRoomUseCase : +invoke(roomId, name) AppResult~Unit~
  ObserveDeviceStatesUseCase : +invoke() Flow~Map~String, DeviceStatus~~
  SendDeviceCommandUseCase : +invoke(deviceId, command) AppResult~Unit~
  ConnectionRepositoryImpl ..|> ConnectionRepository
  SettingsRepositoryImpl ..|> SettingsRepository
  HomeRepositoryImpl ..|> HomeRepository
  DeviceStateRepositoryImpl ..|> DeviceStateRepository
  LocalDataRepositoryImpl ..|> LocalDataRepository
  HomeAssistantAuthImpl ..|> HomeAssistantAuth
  HouseFilesDataSource : <<interface>> +readManifest() AppResult~String~
  RegionDefaults : <<interface>> +temperatureUnit(), windSpeedUnit(), timeFormat()
  HomeRepositoryImpl ..> HouseFilesDataSource
  SettingsRepositoryImpl ..> RegionDefaults
  UiText : <<sealed>> DynamicString(value), Resource(res, args)
  ConnectionBannerUi : <<enum>> NONE, RECONNECTING, NOT_CONNECTED, RETRY, LOGIN
  HouseViewerController : +events, setDeviceState(), setDeviceStates(), focusRoom(), resetCamera(), setView(), setRotationEnabled(), setDaylight(), setPadding(), setBackground(), setNightBackground()
  BridgeChannel : <<interface>> +evaluate(script), messages Flow~String~
  HouseViewerController ..> BridgeChannel
  HouseViewerConfig : +background, nightBackground
  ViewerEvent : <<sealed>> Ready, DeviceTapped, RoomTapped, BackgroundTapped, CameraChanged, Error
  ViewerDeviceState : <<sealed>> Light, Climate, MediaPlayer, Vacuum
  ViewerView : +azimuth, elevation, zoom
  ViewerPadding : +top, right, bottom, left
  AppViewModel : +state StateFlow~AppUiState~
  AppUiState : +isLoading, themeMode, start StartDestination?
  StartDestination : <<enum>> SETUP, HOME
  MenuEntry : <<enum>> HOME, ROOMS, ZONES, HEATING, SPEAKERS, VACUUM, AUTOMATIONS, CHAT, SETTINGS
  AppVariant : <<enum>> MOCK, REAL
  StartRoute : <<Serializable object>>
  MenuRoute : <<Serializable object>>
  AppViewModel ..> ObserveAppSettingsUseCase
  AppViewModel ..> ObserveHomeConnectionUseCase
```

## Tasks
F0 Module layout (blocking): .claude/skills/project-setup/SKILL.md; versions above in gradle/libs.versions.toml; flavors mock/real (`BuildConfig.HOME_VARIANT`); harness/verify.conf; values for PROJECT.md and konsist reported. Done when: scripts/verify.sh quick passes, doctor has no FAIL,
   scripts/smoke.sh start launches the app.
F1 core:common   depends: F0   Tests: AppResultTest (map, onSuccess, onFailure, asEmptyResult)
F2a core:network   depends: F1   HttpClientFactory.kt, SafeCall.kt, HomeAssistantAuth.kt, HomeAssistantSocket.kt, HomeAssistantSocketImpl.kt, HomeAssistantProtocol.kt, fake/, di/NetworkModule.kt, platform modules   Tests: SafeCallTest (MockEngine, each AppError.Network), HomeAssistantProtocolTest
F2b core:datastore   depends: F1   parallel: F2a, F2c   Tests: SettingsPreferencesTest, ConnectionPreferencesTest (temp-file DataStore, androidHostTest); the Keystore path of SecretStoreImpl is checked in the smoke run (Robolectric has no Android Keystore)
F2c core:database   depends: F1   AppDatabase, entities, DAOs, safeDbCall   Tests (tier 3): DeviceStateDaoTest, LinkDaoTest (in-memory, BundledSQLiteDriver)
F3 core:designsystem theme   depends: F0   parallel: F1, F2*   tokens, AppTheme, AppGround, Jost, icons, AppLayout (ADR-1)   Tests: LayoutTest (839 dp Phone, 840 dp Tablet)
F4a controls   depends: F3   AppIcon, AppMark, AppSpinner, AppButton, AppIconButton, AppSwitch, AppSegmented, AppSlider, AppLabeledSlider, AppControlLabel, AppLightDot, LightMath, lightSurface, AppSwatch, AppLightBands   Tests: one ScreenshotTest each, LightMathTest (colours of light.js)
F4b rows and forms   depends: F4a   AppField, AppRow, AppSectionTitle, AppReason, AppNote, AppActionTile, AppStateBlock, AppSkeletonRows, AppMasked, AppColorPicker   Tests: ScreenshotTest each
F4c overlays   depends: F4a   parallel: F4b   AppDialog, AppBanner, AppSnackbarHost, AppScrim, AppSheet, AppSidePanel, AppPanelHead, AppMenu   Tests: ScreenshotTest each (AppMenu phone, tablet)
F4d frames   depends: F4b, F4c   AppTopBar, AppPage, AppHouseScreen, AppMic   Tests: ScreenshotTest each, phone and tablet, light and dark, font scale 1.5
F5 core:ui   depends: F1, F4c   UiText, toUiText, ObserveAsEvents, ConnectionBannerUi, ConnectionBanner, strings   Tests: ToUiTextTest, ConnectionBannerScreenshotTest
F6 core:houseviewer   depends: F1   moves today's `shared/.../house/HouseViewer` behind the contract   Tests: HouseViewerControllerTest (each call gives the right script, each message the right ViewerEvent, over a fake BridgeChannel)
F7 core:domain   depends: F1   models, repositories, use cases above   Tests (tier 1): one <UseCase>Test each (Mokkery)
F8a core:data connection and settings   depends: F2a, F2b, F7   ConnectionRepositoryImpl, HomeAssistantAuthImpl, SettingsRepositoryImpl, RegionDefaults   Tests (tier 2): ConnectionRepositoryImplTest (status timeline on a test clock: 30 s, 5 min, retry), HomeAssistantAuthImplTest,
   SettingsRepositoryImplTest
F8b core:data home and states   depends: F2a, F2c, F7   HomeRepositoryImpl, DeviceStateRepositoryImpl, LocalDataRepositoryImpl, HouseFilesDataSource, DTOs, mappers   Tests (tier 2): HomeRepositoryImplTest, DeviceStateRepositoryImplTest (optimistic, confirmed, reverted, stale),
   LocalDataRepositoryImplTest
F9 `shared`   depends: F5, F6, F8a, F8b   App, AppViewModel, AppNavHost, StartRoute, MenuRoute with AppMenu, initKoin(variant), MainViewController, androidApp wiring   Tests: AppViewModelTest (tier 4), AppNavigationTest (tier 7: StartRoute is the start, MenuRoute opens and closes, each entry calls
   back)
F10 House files per variant   depends: F0, AQ-5   `androidApp/src/mock/assets/house/` (example home) and `androidApp/src/real/assets/house/` (owner's home), both git-ignored. Done when: mockDebug shows the example home on the emulator (smoke).

## End-to-end check (smoke, mockDebug)
| Flow | Steps (selectors) | Mock data | Expected |
|---|---|---|---|
| App starts | launch; wait `id=app-start` | none | the start page shows, no crash (feature plans add their rows) |

## Coverage
| Cross-cutting concern (from the feature map) | Task |
|---|---|
| Auth: token and Claude key in the keystore, never logged | F2b (SecretStore), F2a (Authorization sanitized), F8a |
| Errors: a failed command reverts the model, short message | F8b (DeviceStateRepository), F5 (toUiText), F4c (AppSnackbarHost) |
| Offline: last known states greyed, banner, controls disabled | F2c (DeviceStateDao), F8a (ConnectionStatus), F8b (isStale), F5 (ConnectionBanner) |
| Localization (English only); live feedback (optimistic, then confirmed) | F3, F5 (default `composeResources/values` only); F8b (isPending), F6 (setDeviceState) |
| Privacy: assistant sends data only when on | assistant plan (AppSettings.assistantEnabled, F7) |
| Builds (variants mock and real, own home files); 3D viewer as a slot under the native UI | F0, F9 (AppVariant), F10; F6, F4d (AppHouseScreen) |
| Light and dark mode; phone and tablet; menu at every level | F3, F9 (themeMode, MenuRoute, MenuEntry), F4c (AppMenu), F4d (AppLayout) |

## Architecture questions
- AQ-1 [non-blocking]: shared types owned by later features are not planned here: Zone, Scene, Weather, QuickAction, Daylight, Automation, chat history, Claude key; each owner plans them in core:domain/core:data. But house-view (2nd) shows weather, zones, scenes and quick actions (R-15 to R-21),
  built 10th to 14th, and every house screen needs daylight (12th). Recommendation: build each owner's core tasks before the consumer tasks that need them. Answer before the house-view plan.
- AQ-2 [non-blocking]: section 14 says core:houseviewer reads the house files, but core:data needs the rooms and devices of `manifest.json` and may not depend on core:houseviewer. Plan: core:houseviewer serves the files to the WebView; core:data parses `manifest.json` (HouseFilesDataSource).
- AQ-3 [non-blocking]: `shared` gets `AppViewModel` and `StartRoute` (theme and login gate need state); section 01 names only App, AppNavHost and initKoin.
- AQ-4 [non-blocking]: the fake Home Assistant of `mock` lives in core:network `fake/` (commonMain, compiled into `real` too, never bound there). A separate module needs an ADR; the hosts may not hold code.
- AQ-5 [blocking]: (F10 only) `../3d-house-renderer/tools/copy_to_app.py` writes to `shared/.../composeResources/files/house/`, which cannot differ per flavor. F10 needs it to write the flavor asset folders, plus `.gitignore` entries for them; the tool is outside this app. Who changes it?
