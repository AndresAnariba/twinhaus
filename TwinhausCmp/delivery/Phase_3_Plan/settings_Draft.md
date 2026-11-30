# Plan: settings
Spec: delivery/Phase_1_Spec/openspec/specs/settings/spec.md (R-1 to R-20, 71 scenarios)   Design: delivery/Phase_2_Design/settings_Approved.md (`settings.visual.json`)
Depends on: _foundation, ha-connection (Contracts sections; ConnectionRoute, SetupRoute(FIRST_START)). Built 3rd. Consumes later owners' core contracts in late tasks T12 to T14 (foundation AQ-1, decided 2026-11-30).
Module: `feature/settings/` = `:feature:settings` (`kmp.feature`), package `com.twinhaus.feature.settings`   Screens: 9 (Settings, ThemeMode, Units, AssistantSettings, About, Licences, Licence, Privacy, AppDataDeleted)   Core modules used: core:common, core:domain, core:ui, core:designsystem   Reload: `WhileSubscribed(5_000)`; AssistantSettings `Lazily` (a key being pasted must survive)
Checked 2026-11-30: Anthropic `GET /v1/models?limit=1` with `x-api-key` and `anthropic-version: 2026-10-21` (401 authentication_error, 403 permission_error, 429, 500, 529); AboutLibraries 15.3.0 (Compose 1.12.x, Kotlin 2.4: the repo has CMP 1.12.2, Kotlin 2.4.21), plugin `com.mikepenz.aboutlibraries.plugin` (manual `exportLibraryDefinitions`, `export.outputFile`, `collect.configPath` with `libraries/`), core `Libs.Builder().withJson(String).build()`, `Library(uniqueId, name, licenses: Set<License(name, licenseContent)>)`; androidx.core 1.19.1 `LocalePreferences.getTemperatureUnit()` ("celsius", "fahrenhe", "kelvin", ""); `android.icu.util.LocaleData.getMeasurementSystem(ULocale)` (API 28: SI, US, UK); `LocalUriHandler.openUri(String)`; `Res.readBytes(path)`.
## Files
Feature module `feature/settings/src/commonMain/kotlin/com/twinhaus/feature/settings/`:
- domain/model/AppInfo.kt, Licence.kt, DeleteAll.kt (AutomationsChoice, DeleteAllOutcome); domain/repository/AboutRepository.kt; domain/usecase/SetThemeModeUseCase.kt, SetTemperatureUnitUseCase.kt, SetWindSpeedUnitUseCase.kt, SetTimeFormatUseCase.kt, SetAssistantEnabledUseCase.kt, SetDefaultProviderUseCase.kt, SaveClaudeKeyUseCase.kt, RemoveClaudeKeyUseCase.kt, DeleteConversationsUseCase.kt, DeleteAllAppDataUseCase.kt, GetAppInfoUseCase.kt, GetLicencesUseCase.kt, GetLicenceUseCase.kt
- data/local/LicencesLocalDataSource.kt, ProjectLinks.kt; data/mapper/LicenceMapper.kt, AppInfoMapper.kt; data/repository/AboutRepositoryImpl.kt; presentation/model/SettingsSummaryUi.kt, SettingsSummaryUiMapper.kt, AssistantStatusUi.kt, AssistantStatusUiMapper.kt, PrivacyUiMapper.kt, LicenceUi.kt, LicenceUiMapper.kt
- presentation/<screen>/ `X{Screen,Content,ViewModel,UiState,Action,Event}.kt` for settings/, thememode/, units/, assistant/ (+ components/SettingsKeyField.kt, StoredKeyRow.kt), about/, licences/, licence/, privacy/ (+ components/PrivacyBlock.kt), deleted/; navigation/SettingsNavigation.kt, di/SettingsModule.kt, composeResources/values/strings.xml (English only, R-3)
Tests `feature/settings/src/`: commonTest: one `<UseCase>Test` per use case, AboutRepositoryImplTest, one `<X>ViewModelTest` per ViewModel, SettingsFixtures (one UiState per entry of settings.visual.json); androidHostTest: one `<X>ContentTest` and `<X>ScreenshotTest` per screen (AppDataDeleted: screenshot and content test of the button).
Core modules (only what this feature adds; rule of two: see Contracts): core:common `BuildInfo.kt`; core:datastore `SecretStore.kt`, `SecretStoreImpl.kt` (android, ios); core:network `ClaudeApi.kt`, `ClaudeApiImpl.kt`, `fake/FakeClaudeApi.kt`, `di/NetworkModule.kt`; core:domain `AssistantSetup.kt`, `AssistantStatus.kt`, `AssistantSetupRepository.kt`, `ObserveAssistantStatusUseCase.kt`, `SettingsRepository.kt`, `LocalDataRepository.kt`, `UnitConversion.kt`; core:data `AssistantSetupRepositoryImpl.kt`, `ClaudeKeyRemoteDataSource.kt`, `SettingsRepositoryImpl.kt`, `LocalDataRepositoryImpl.kt`, the Android `RegionDefaults` of F8a (`AndroidRegionDefaults.kt`), `di/DataModule.kt`
Changes outside the feature module: settings.gradle.kts (include ":feature:settings"), feature/settings/build.gradle.kts (`aboutlibraries-core`), gradle/libs.versions.toml (aboutlibraries 15.3.0: plugin + core), shared/build.gradle.kts (AboutLibraries plugin, `export.outputFile` = `src/commonMain/composeResources/files/aboutlibraries.json`, git-ignored, made before commonMain's compose resources; `collect.configPath` = `aboutlibraries`), shared/aboutlibraries/libraries/threejs.json, jost.json, .gitignore (the export), shared/.../ThemeResolution.kt, App.kt, BuildInfoModule.kt, androidMain AndroidBuildInfo.kt, iosMain IosBuildInfo.kt (thin, not built), AppNavHost.kt, KoinInit.kt. Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/SettingsNavigationTest.kt
## Contracts (signatures only; this section is the source of truth)
core:common (new; users: settings About and licences, core:data for the assistant setup): `interface BuildInfo { val versionName: String; val buildNumber: String; val isFirebaseIncluded: Boolean; suspend fun licencesJson(): String }`. shared: internal `AndroidBuildInfo(context: Context) : BuildInfo` (PackageInfo versionName and long version code; `isFirebaseIncluded = false` until the assistant plan builds Firebase in, AQ-3; licences from `Res.readBytes("files/aboutlibraries.json")`), iOS `IosBuildInfo` (bundle keys, not built); `expect val buildInfoModule: Module`. `fun ThemeMode.isDarkTheme(systemIsDark: Boolean): Boolean` (shared/presentation/ThemeResolution.kt; `App()` passes `isSystemInDarkTheme()`; R-2.2 to R-2.6).
core:datastore (changed): `SecretStore` gains `val storedKeys: Flow<Set<SecretKey>>` (names only, never values).
core:network (new; users: settings key check, assistant chat): `interface ClaudeApi { suspend fun checkKey(apiKey: String): AppResult<Unit> }` (`GET https://api.anthropic.com/v1/models?limit=1`); internal `ClaudeApiImpl(engine: HttpClientEngine)` (own client, no Home Assistant auth; headers `x-api-key`, `anthropic-version: 2026-10-21`; `expectSuccess`; 10 s timeout; 401 and 403 -> `AppError.Network.UNAUTHORIZED`; Logging HEADERS with `x-api-key` sanitized); `fake/FakeClaudeApi` (mock): `sk-ant-example-good-1234` accepted, `sk-ant-example-offline-0000` NO_INTERNET, any other key UNAUTHORIZED. networkModule binds ClaudeApiImpl, fakeNetworkModule binds FakeClaudeApi.
core:domain (new; users: settings, assistant): `AssistantSetup(isFirebaseIncluded: Boolean, claudeKeyLastFour: String?)`; `AssistantStatus(isEnabled: Boolean, setup: AssistantSetup, available: Set<AssistantProvider>, defaultProvider: AssistantProvider?, offersDefaultChoice: Boolean)`; `interface AssistantSetupRepository { fun observeSetup(): Flow<AssistantSetup>; suspend fun checkClaudeKey(key: String): AppResult<Unit>; suspend fun saveClaudeKey(key: String): AppResult<Unit>; suspend fun removeClaudeKey(): AppResult<Unit> }`; `ObserveAssistantStatusUseCase(observeAppSettings: ObserveAppSettingsUseCase, repository: AssistantSetupRepository) { operator fun invoke(): Flow<AssistantStatus> }` (available: FIREBASE if included, CLAUDE if a key; default: the only one, or AppSettings.assistantProvider with both (FIREBASE until picked), null with none; offersDefaultChoice = both; R-6.5, R-7.2, R-11.1 to R-11.4).
core:domain (changed): `SettingsRepository` replaces `update(settings: AppSettings)` by `suspend fun setThemeMode(mode: ThemeMode)`, `setTemperatureUnit(unit: TemperatureUnit)`, `setWindSpeedUnit(unit: WindSpeedUnit)`, `setTimeFormat(format: TimeFormat)`, `setAssistantEnabled(enabled: Boolean)`, `setAssistantProvider(provider: AssistantProvider)`, each `: AppResult<Unit>` and writing its one field (AQ-2); `LocalDataRepository` gains `suspend fun deleteConversations(): AppResult<Unit>`; `UnitConversion.kt` (users: heating, device-control, weather, automations): `fun TemperatureUnit.fromCelsius(celsius: Double): Double`, `fun TemperatureUnit.toCelsius(value: Double): Double`, `fun WindSpeedUnit.fromMetresPerSecond(value: Double): Double`, `ClockTime(hour: Int, minute: Int, period: DayPeriod?)`, `enum DayPeriod { AM, PM }`, `fun TimeFormat.toClockTime(hourOfDay: Int, minute: Int): ClockTime`, `fun ClockTime.toHourOfDay(): Int`.
core:data (internal): `AssistantSetupRepositoryImpl(secretStore: SecretStore, buildInfo: BuildInfo, remote: ClaudeKeyRemoteDataSource, dispatchers: DispatcherProvider)` (the key only in SecretStore `CLAUDE_API_KEY`; observeSetup follows `storedKeys`); `ClaudeKeyRemoteDataSource(api: ClaudeApi) { suspend fun checkKey(apiKey: String): AppResult<Unit> }`; `SettingsRepositoryImpl` implements the setters; `LocalDataRepositoryImpl.deleteEverything()` also removes `CLAUDE_API_KEY` and calls no Home Assistant (R-18.5), `deleteConversations()` Success until T12; `AndroidRegionDefaults`: temperature from `LocalePreferences.getTemperatureUnit()` ("fahrenhe" F, else C; R-12.4), wind from the measurement system (US, UK: MPH; else KMH; below API 28 the country US, LR, MM, GB), time from `DateFormat.is24HourFormat(context)`. dataModule binds AssistantSetupRepositoryImpl and ClaudeKeyRemoteDataSource.
DTO: none (aboutlibraries-core `Library` is the wire model, mapped in data/mapper; the key check reads the status only)   Entity: none   Errors: none of its own (ha-connection AQ-2): a rejected key is `AppError.Network.UNAUTHORIZED`.
Domain: `AppInfo(versionName: String, buildNumber: String, repositoryUrl: String, issuesUrl: String)`; `Licence(id: String, name: String, licenceNames: List<String>, text: String)`; `enum AutomationsChoice { NONE_IN_HOME_ASSISTANT, REMOVE, KEEP }`; `enum DeleteAllOutcome { DELETED, AUTOMATIONS_NOT_REMOVED }`.
Repository: `interface AboutRepository { suspend fun getAppInfo(): AppResult<AppInfo>; suspend fun getLicences(): AppResult<List<Licence>> }`. Data (internal): `LicencesLocalDataSource(buildInfo: BuildInfo, dispatchers: DispatcherProvider) { suspend fun read(): AppResult<List<Library>> }`; `object ProjectLinks { const val REPOSITORY_URL: String; const val ISSUES_URL: String }` (AQ-1); `AboutRepositoryImpl(buildInfo: BuildInfo, licences: LicencesLocalDataSource)`; mappers `Library.toDomain(): Licence` (A to Z by name), `BuildInfo.toDomain(repositoryUrl: String, issuesUrl: String): AppInfo`.
Use cases (`operator fun invoke`, each over `SettingsRepository` unless named): `SetThemeModeUseCase(mode: ThemeMode)`, `SetTemperatureUnitUseCase(unit: TemperatureUnit)`, `SetWindSpeedUnitUseCase(unit: WindSpeedUnit)`, `SetTimeFormatUseCase(format: TimeFormat)`, `SetAssistantEnabledUseCase(enabled: Boolean)`, `SetDefaultProviderUseCase(provider: AssistantProvider)`, all `: AppResult<Unit>`; over `AssistantSetupRepository`: `SaveClaudeKeyUseCase(key: String): AppResult<Unit>` (trimmed; checkClaudeKey, then saveClaudeKey; stops at the first failure: R-8.3, R-8.4, R-8.5), `RemoveClaudeKeyUseCase(): AppResult<Unit>`; over `LocalDataRepository`: `DeleteConversationsUseCase(): AppResult<Unit>`, `DeleteAllAppDataUseCase(choice: AutomationsChoice): AppResult<DeleteAllOutcome>` (deleteEverything; T13 adds the removal in Home Assistant before it, whose failure does not stop the delete: R-19.4); over `AboutRepository`: `GetAppInfoUseCase(): AppResult<AppInfo>`, `GetLicencesUseCase(): AppResult<List<Licence>>`, `GetLicenceUseCase(id: String): AppResult<Licence>` (NOT_FOUND for an unknown id). Foundation use cases used: ObserveAppSettingsUseCase, ObserveConnectionStatusUseCase.
UI models: `SettingsSummaryUi(connection: UiText?, mode: UiText, units: List<UiText>, assistant: UiText)` (`AppSettings.toSummaryUi(status: ConnectionStatus, assistant: AssistantStatus)`; connection "Connected" only when CONNECTED); `AssistantStatusUi(isEnabled: Boolean, usesLine: UiText?, isFirebaseIncluded: Boolean, storedKeyTail: String?, offersDefaultChoice: Boolean, defaultProvider: AssistantProvider)` (`AssistantStatus.toUi()`; the tail is the last 4 only: R-9); `AssistantStatus.toProviderLineUi(): UiText` (PrivacyUiMapper.kt: off "nothing goes to a provider", on names defaultProvider: R-16.2, R-16.4); `LicenceRowUi(id: String, name: String, licence: String)`, `LicenceTextUi(name: String, text: String)` (`Licence.toRowUi()`, `Licence.toTextUi()`, `<br />` to line breaks). ThemeMode and Units show the domain enums directly: their labels are fixed strings, nothing is formatted.
Settings: `SettingsUiState(summary: SettingsSummaryUi? = null, isOffline: Boolean = false)` (offline: any status but CONNECTED and CONNECTING, AQ-5); Action `OnConnectionClick`, `OnDevicesAndModelClick`, `OnThemeModeClick`, `OnUnitsClick`, `OnAssistantClick`, `OnPrivacyClick`, `OnAboutClick`, `OnBackClick`; Event `OpenConnection`, `OpenDevicesAndModel`, `OpenThemeMode`, `OpenUnits`, `OpenAssistant`, `OpenPrivacy`, `OpenAbout`, `Back`; `SettingsViewModel(observeAppSettings, observeAssistantStatus, observeConnectionStatus)`.
ThemeMode: `ThemeModeUiState(selected: ThemeMode = SYSTEM)`; Action `OnModeClick(mode: ThemeMode)`, `OnBackClick`; Event `ShowMessage(message: UiText)`, `Back`; `ThemeModeViewModel(observeAppSettings, setThemeMode)`.
Units: `UnitsUiState(temperature: TemperatureUnit = CELSIUS, windSpeed: WindSpeedUnit = KMH, timeFormat: TimeFormat = H24)`; Action `OnTemperatureUnitClick(unit)`, `OnWindSpeedUnitClick(unit)`, `OnTimeFormatClick(format)`, `OnBackClick`; Event `ShowMessage(message: UiText)`, `Back`; `UnitsViewModel(observeAppSettings, setTemperatureUnit, setWindSpeedUnit, setTimeFormat)`.
AssistantSettings: `AssistantSettingsUiState(status: AssistantStatusUi? = null, keyInput: String = "", isReplacing: Boolean = false, isChecking: Boolean = false, keyMessage: KeyMessageUi = HELP, confirmRemove: Boolean = false, isRemoving: Boolean = false)`, `enum KeyMessageUi { HELP, REJECTED, UNREACHABLE }` (UNAUTHORIZED -> REJECTED, any other failure -> UNREACHABLE, AQ-4; input kept on failure, cleared on success; typing resets HELP); Action `OnAssistantToggle(enabled: Boolean)`, `OnKeyChange(value: String)`, `OnSaveKeyClick`, `OnReplaceClick`, `OnCancelReplaceClick`, `OnRemoveClick`, `OnRemoveConfirm`, `OnRemoveDismiss`, `OnDefaultProviderClick(provider: AssistantProvider)`, `OnBackClick`; Event `ShowMessage(message: UiText)`, `Back`; `AssistantSettingsViewModel(observeAssistantStatus, setAssistantEnabled, setDefaultProvider, saveClaudeKey, removeClaudeKey)`; components `SettingsKeyField(value, onValueChange, label, message: KeyMessageUi, isChecking, isReplacing, onSave, onCancel)`, `StoredKeyRow(tail: String, showActions: Boolean, onReplace, onRemove)` (no reveal control: R-9.2).
About: `AboutUiState(versionName: String = "", buildNumber: String = "", repositoryUrl: String = "", issuesUrl: String = "")` (primitive fields of AppInfo, nothing formatted); Action `OnLicencesClick`, `OnRepositoryClick`, `OnReportProblemClick`, `OnBackClick`; Event `OpenLicences`, `OpenUrl(url: String)`, `Back`; `AboutViewModel(getAppInfo)`; `AboutScreen` opens `OpenUrl` with `LocalUriHandler.current.openUri(url)` (the phone's browser: R-15.3, R-15.4).
Licences: `LicencesUiState(isLoading: Boolean = true, licences: List<LicenceRowUi> = emptyList(), error: UiText? = null)`; Action `OnLicenceClick(id: String)`, `OnRetryClick`, `OnBackClick`; Event `OpenLicence(id: String)`, `Back`; `LicencesViewModel(getLicences)`.
Licence: `LicenceUiState(isLoading: Boolean = true, licence: LicenceTextUi? = null, error: UiText? = null)`; Action `OnRetryClick`, `OnBackClick`; Event `Back`; `LicenceViewModel(getLicence, savedStateHandle)` (id from `toRoute<LicenceRoute>()`).
Privacy: `PrivacyUiState(providerLine: UiText? = null, dialog: PrivacyDialogUi? = null, isDeleting: Boolean = false, automationsInHomeAssistant: Int = 0)` (count filled by T13), `enum PrivacyDialogUi { CONVERSATIONS, DELETE_ALL, AUTOMATIONS }`; Action `OnDeleteConversationsClick`, `OnDeleteConversationsConfirm`, `OnDeleteAllClick`, `OnDeleteAllConfirm` (AUTOMATIONS dialog when the count > 0, else NONE_IN_HOME_ASSISTANT), `OnRemoveAutomationsClick`, `OnKeepAutomationsClick`, `OnDialogDismiss`, `OnBackClick`; Event `AppDataDeleted`, `AutomationsNotRemoved`, `ShowMessage(message: UiText)`, `Back`; `PrivacyViewModel(observeAssistantStatus, deleteConversations, deleteAllAppData)`; component `PrivacyBlock(head: String, paragraphs: List<String>)`.
AppDataDeleted: `sealed interface AppDataDeletedUiState { data object Content }`; Action `OnStartSetupClick`; Event `StartSetup`; `AppDataDeletedViewModel()` (no back on this page).
Screens: `SettingsScreen(onOpenConnection, onOpenDevicesAndModel, onOpenThemeMode, onOpenUnits, onOpenAssistant, onOpenPrivacy, onOpenAbout, onBack)`, `ThemeModeScreen(onBack)`, `UnitsScreen(onBack)`, `AssistantSettingsScreen(onBack)`, `AboutScreen(onOpenLicences, onBack)`, `LicencesScreen(onOpenLicence: (String) -> Unit, onBack)`, `LicenceScreen(onBack)`, `PrivacyScreen(onAppDataDeleted, onAutomationsNotRemoved, onBack)`, `AppDataDeletedScreen(onStartSetup)`; each `XContent(state, onAction)`; ShowMessage goes to an `AppSnackbarHost` in the Screen.
Routes: `@Serializable data object SettingsRoute`, `ThemeModeRoute`, `UnitsRoute`, `AssistantSettingsRoute`, `AboutRoute`, `LicencesRoute`, `PrivacyRoute`, `AppDataDeletedRoute`; `@Serializable data class LicenceRoute(val libraryId: String)`.
Graph: `fun NavGraphBuilder.settingsGraph(onOpenConnection: () -> Unit, onOpenDevicesAndModel: () -> Unit, onOpenThemeMode: () -> Unit, onOpenUnits: () -> Unit, onOpenAssistant: () -> Unit, onOpenPrivacy: () -> Unit, onOpenAbout: () -> Unit, onOpenLicences: () -> Unit, onOpenLicence: (libraryId: String) -> Unit, onAppDataDeleted: () -> Unit, onAutomationsNotRemoved: () -> Unit, onBack: () -> Unit)` (AppDataDeletedScreen's onStartSetup is onAppDataDeleted). shared: onOpenConnection -> ConnectionRoute; onOpenDevicesAndModel -> device-linking's route (T14; until then a no-op); the five Open* and onOpenLicences -> their routes; onOpenLicence(id) -> LicenceRoute(id); onAppDataDeleted -> SetupRoute(SetupMode.FIRST_START) with `popUpTo(0) { inclusive = true }`; onAutomationsNotRemoved -> AppDataDeletedRoute with the same popUpTo; onBack -> `navigateUp()`; MenuEntry.SETTINGS -> SettingsRoute. No onOpenMenu, no onLogInAgain (AQ-5).
Test tags: `settings_connection`, `settings_devices`, `settings_mode`, `settings_units`, `settings_assistant`, `settings_privacy`, `settings_about`, `settings_offline`; `mode_system`, `mode_light`, `mode_dark`; `units_temperature`, `units_wind`, `units_time`; `assistant_switch`, `assistant_firebase`, `assistant_key_field`, `assistant_key_message`, `assistant_save_key`, `assistant_cancel_replace`, `assistant_stored_key`, `assistant_replace`, `assistant_remove`, `assistant_default_provider`; `about_version`, `about_build`, `about_licences`, `about_repository`, `about_report`; `licences_item_<index>`, `licence_text`; `privacy_home_assistant`, `privacy_provider`, `privacy_nothing_else`, `privacy_delete_conversations`, `privacy_delete_all`; `deleted_start_setup`.
Koin: `settingsModule`: `singleOf(::LicencesLocalDataSource)`, `singleOf(::AboutRepositoryImpl) { bind<AboutRepository>() }`, `factoryOf` x13 use cases, `viewModelOf` x9; core: ClaudeApi (network), AssistantSetupRepositoryImpl (data), `factoryOf(::ObserveAssistantStatusUseCase)` with the foundation's core use cases; shared `buildInfoModule`.
## Class diagram (drawn from the contracts above; foundation types used by name are not drawn: AppSettings and its enums, ConnectionStatus, ObserveAppSettingsUseCase, ObserveConnectionStatusUseCase, SecretKey, UiText, Library; extension functions and composables are not drawn)
```mermaid
classDiagram
  direction LR
  BuildInfo : <<interface>> +versionName, buildNumber, isFirebaseIncluded, licencesJson()
  AndroidBuildInfo ..|> BuildInfo
  IosBuildInfo ..|> BuildInfo
  SecretStore : <<interface>> +storedKeys Flow~Set~SecretKey~~
  ClaudeApi : <<interface>> +checkKey(apiKey) AppResult~Unit~
  ClaudeApiImpl ..|> ClaudeApi
  FakeClaudeApi ..|> ClaudeApi
  AssistantSetup : +isFirebaseIncluded, claudeKeyLastFour
  AssistantStatus : +isEnabled, setup, available, defaultProvider, offersDefaultChoice
  AssistantSetupRepository : <<interface>> +observeSetup(), checkClaudeKey(key), saveClaudeKey(key), removeClaudeKey()
  ObserveAssistantStatusUseCase : +invoke() Flow~AssistantStatus~
  ObserveAssistantStatusUseCase --> AssistantSetupRepository
  SettingsRepository : <<interface>> +setThemeMode, setTemperatureUnit, setWindSpeedUnit, setTimeFormat, setAssistantEnabled, setAssistantProvider
  LocalDataRepository : <<interface>> +deleteConversations()
  ClockTime : +hour, minute, period DayPeriod?
  DayPeriod : <<enum>> AM, PM
  AssistantSetupRepositoryImpl ..|> AssistantSetupRepository
  AssistantSetupRepositoryImpl --> SecretStore
  AssistantSetupRepositoryImpl --> ClaudeKeyRemoteDataSource
  ClaudeKeyRemoteDataSource --> ClaudeApi
  AppInfo : +versionName, buildNumber, repositoryUrl, issuesUrl
  Licence : +id, name, licenceNames, text
  AutomationsChoice : <<enum>> NONE_IN_HOME_ASSISTANT, REMOVE, KEEP
  DeleteAllOutcome : <<enum>> DELETED, AUTOMATIONS_NOT_REMOVED
  AboutRepository : <<interface>> +getAppInfo() AppResult~AppInfo~, getLicences() AppResult~List~Licence~~
  AboutRepositoryImpl ..|> AboutRepository
  AboutRepositoryImpl --> LicencesLocalDataSource
  LicencesLocalDataSource : +read() AppResult~List~Library~~
  ProjectLinks : <<object>> +REPOSITORY_URL, ISSUES_URL
  SetThemeModeUseCase : +invoke(mode) AppResult~Unit~
  SetTemperatureUnitUseCase : +invoke(unit) AppResult~Unit~
  SetWindSpeedUnitUseCase : +invoke(unit) AppResult~Unit~
  SetTimeFormatUseCase : +invoke(format) AppResult~Unit~
  SetAssistantEnabledUseCase : +invoke(enabled) AppResult~Unit~
  SetDefaultProviderUseCase : +invoke(provider) AppResult~Unit~
  SetThemeModeUseCase --> SettingsRepository
  SetTemperatureUnitUseCase --> SettingsRepository
  SetWindSpeedUnitUseCase --> SettingsRepository
  SetTimeFormatUseCase --> SettingsRepository
  SetAssistantEnabledUseCase --> SettingsRepository
  SetDefaultProviderUseCase --> SettingsRepository
  SaveClaudeKeyUseCase : +invoke(key) AppResult~Unit~
  RemoveClaudeKeyUseCase : +invoke() AppResult~Unit~
  SaveClaudeKeyUseCase --> AssistantSetupRepository
  RemoveClaudeKeyUseCase --> AssistantSetupRepository
  DeleteConversationsUseCase : +invoke() AppResult~Unit~
  DeleteAllAppDataUseCase : +invoke(choice) AppResult~DeleteAllOutcome~
  DeleteConversationsUseCase --> LocalDataRepository
  DeleteAllAppDataUseCase --> LocalDataRepository
  GetAppInfoUseCase : +invoke() AppResult~AppInfo~
  GetLicencesUseCase : +invoke() AppResult~List~Licence~~
  GetLicenceUseCase : +invoke(id) AppResult~Licence~
  GetAppInfoUseCase --> AboutRepository
  GetLicencesUseCase --> AboutRepository
  GetLicenceUseCase --> AboutRepository
  SettingsSummaryUi : +connection, mode, units, assistant
  AssistantStatusUi : +isEnabled, usesLine, isFirebaseIncluded, storedKeyTail, offersDefaultChoice, defaultProvider
  LicenceRowUi : +id, name, licence
  LicenceTextUi : +name, text
  SettingsUiState : +summary SettingsSummaryUi?, isOffline
  SettingsAction : <<sealed>> OnConnectionClick, OnDevicesAndModelClick, OnThemeModeClick, OnUnitsClick, OnAssistantClick, OnPrivacyClick, OnAboutClick, OnBackClick
  SettingsEvent : <<sealed>> OpenConnection, OpenDevicesAndModel, OpenThemeMode, OpenUnits, OpenAssistant, OpenPrivacy, OpenAbout, Back
  SettingsViewModel --> ObserveAssistantStatusUseCase
  ThemeModeUiState : +selected ThemeMode
  ThemeModeAction : <<sealed>> OnModeClick(mode), OnBackClick
  ThemeModeEvent : <<sealed>> ShowMessage(message), Back
  ThemeModeViewModel --> SetThemeModeUseCase
  UnitsUiState : +temperature, windSpeed, timeFormat
  UnitsAction : <<sealed>> OnTemperatureUnitClick(unit), OnWindSpeedUnitClick(unit), OnTimeFormatClick(format), OnBackClick
  UnitsEvent : <<sealed>> ShowMessage(message), Back
  UnitsViewModel --> SetTemperatureUnitUseCase
  UnitsViewModel --> SetWindSpeedUnitUseCase
  UnitsViewModel --> SetTimeFormatUseCase
  AssistantSettingsUiState : +status AssistantStatusUi?, keyInput, isReplacing, isChecking, keyMessage, confirmRemove, isRemoving
  KeyMessageUi : <<enum>> HELP, REJECTED, UNREACHABLE
  AssistantSettingsAction : <<sealed>> OnAssistantToggle(enabled), OnKeyChange(value), OnSaveKeyClick, OnReplaceClick, OnCancelReplaceClick, OnRemoveClick, OnRemoveConfirm, OnRemoveDismiss, OnDefaultProviderClick(provider), OnBackClick
  AssistantSettingsEvent : <<sealed>> ShowMessage(message), Back
  AssistantSettingsViewModel --> ObserveAssistantStatusUseCase
  AssistantSettingsViewModel --> SetAssistantEnabledUseCase
  AssistantSettingsViewModel --> SetDefaultProviderUseCase
  AssistantSettingsViewModel --> SaveClaudeKeyUseCase
  AssistantSettingsViewModel --> RemoveClaudeKeyUseCase
  AboutUiState : +versionName, buildNumber, repositoryUrl, issuesUrl
  AboutAction : <<sealed>> OnLicencesClick, OnRepositoryClick, OnReportProblemClick, OnBackClick
  AboutEvent : <<sealed>> OpenLicences, OpenUrl(url), Back
  AboutViewModel --> GetAppInfoUseCase
  LicencesUiState : +isLoading, licences List~LicenceRowUi~, error
  LicencesAction : <<sealed>> OnLicenceClick(id), OnRetryClick, OnBackClick
  LicencesEvent : <<sealed>> OpenLicence(id), Back
  LicencesViewModel --> GetLicencesUseCase
  LicenceUiState : +isLoading, licence LicenceTextUi?, error
  LicenceAction : <<sealed>> OnRetryClick, OnBackClick
  LicenceEvent : <<sealed>> Back
  LicenceViewModel --> GetLicenceUseCase
  PrivacyUiState : +providerLine, dialog PrivacyDialogUi?, isDeleting, automationsInHomeAssistant
  PrivacyDialogUi : <<enum>> CONVERSATIONS, DELETE_ALL, AUTOMATIONS
  PrivacyAction : <<sealed>> OnDeleteConversationsClick, OnDeleteConversationsConfirm, OnDeleteAllClick, OnDeleteAllConfirm, OnRemoveAutomationsClick, OnKeepAutomationsClick, OnDialogDismiss, OnBackClick
  PrivacyEvent : <<sealed>> AppDataDeleted, AutomationsNotRemoved, ShowMessage(message), Back
  PrivacyViewModel --> ObserveAssistantStatusUseCase
  PrivacyViewModel --> DeleteConversationsUseCase
  PrivacyViewModel --> DeleteAllAppDataUseCase
  AppDataDeletedUiState : <<sealed>> Content
  AppDataDeletedAction : <<sealed>> OnStartSetupClick
  AppDataDeletedEvent : <<sealed>> StartSetup
  AppDataDeletedViewModel : +onAction(action)
  LicenceRoute : <<Serializable>> +libraryId String
  SettingsRoute : <<Serializable object>>
  ThemeModeRoute : <<Serializable object>>
  UnitsRoute : <<Serializable object>>
  AssistantSettingsRoute : <<Serializable object>>
  AboutRoute : <<Serializable object>>
  LicencesRoute : <<Serializable object>>
  PrivacyRoute : <<Serializable object>>
  AppDataDeletedRoute : <<Serializable object>>
```
## New-screen checklist (architecture section 07; every AppNavHost call in T11)
| Screen | 1 route | 2 composable in graph | 3 lambdas | 4 AppNavHost | 5 viewModelOf |
|---|---|---|---|---|---|
| Settings | SettingsRoute | composable<SettingsRoute> | onOpenConnection, onOpenDevicesAndModel, onOpenThemeMode, onOpenUnits, onOpenAssistant, onOpenPrivacy, onOpenAbout, onBack | T11 | SettingsViewModel |
| ThemeMode, Units, AssistantSettings | ThemeModeRoute, UnitsRoute, AssistantSettingsRoute | composable<> each | onBack | T11 | one each |
| About | AboutRoute | composable<AboutRoute> | onOpenLicences, onBack | T11 | AboutViewModel |
| Licences, Licence | LicencesRoute, LicenceRoute(libraryId) | composable<> each | onOpenLicence, onBack | T11 | one each |
| Privacy | PrivacyRoute | composable<PrivacyRoute> | onAppDataDeleted, onAutomationsNotRemoved, onBack | T11 | PrivacyViewModel |
| AppDataDeleted | AppDataDeletedRoute | composable<AppDataDeletedRoute> | onAppDataDeleted | T11 | AppDataDeletedViewModel |
## Tasks
T0 Module and wiring (blocking, run first): module, scripts/new-screen.sh x9, SettingsNavigation.kt, SettingsModule.kt + initKoin entry, the AppNavHost call and MenuEntry.SETTINGS, all contract types as shells. Done when: scripts/verify.sh quick passes and the app starts with empty screens.
T1 core:domain   depends: T0   parallel: T2, T4   files: core:domain list above + tests   Covers: R-6.5, R-7.2, R-11.1..R-11.4, R-12.2, R-12.3, R-12.5, R-13.1..R-13.3, R-14.1, R-14.2, R-14.4   Tests (tier 1): ObserveAssistantStatusUseCaseTest (none, Firebase only, Claude only, both, picked, not picked), UnitConversionTest (C/F both ways, m/s to km/h and mph, 0/12/23 h in H12 and back)
T2 core:network and core:datastore   depends: T0   parallel: T1   files: ClaudeApi.kt, ClaudeApiImpl.kt, fake/FakeClaudeApi.kt, NetworkModule.kt, SecretStore.kt, SecretStoreImpl.kt   Covers: R-8.3   Tests (tier 2): ClaudeApiImplTest (MockEngine: 200, 401, 403 UNAUTHORIZED, 529 SERVER, IOException NO_INTERNET, both headers sent, R_8_3 log capture holds no key); storedKeys checked through T3 (Mokkery) and the smoke run (Robolectric has no Android Keystore)
T3 core:data   depends: T1, T2   files: core:data list above + tests   Covers: R-2.1, R-6.1, R-8.1, R-8.2, R-9.1, R-10.2, R-12.1, R-12.4, R-13.4, R-14.3, R-18.2, R-18.5   Tests (tier 2): AssistantSetupRepositoryImplTest (key only in SecretStore, last four, removed, Firebase flag from BuildInfo), SettingsRepositoryImplTest (nothing stored: SYSTEM, assistant off, region units; each setter writes its field only), LocalDataRepositoryImplTest (every store and key cleared, no Home Assistant call), AndroidRegionDefaultsTest (androidHostTest, Robolectric en-rUS, de-rDE, kelvin/none -> C)
T4 shared: build info, theme, licences export   depends: T0   files: core:common BuildInfo.kt, shared ThemeResolution.kt, App.kt, BuildInfoModule.kt, AndroidBuildInfo.kt, IosBuildInfo.kt, shared/build.gradle.kts, shared/aboutlibraries/**, gradle/libs.versions.toml, .gitignore Covers: R-2.2, R-2.3, R-2.5, R-2.6, R-15.1, R-15.2 (input)   Tests: ThemeResolutionTest (all six pairs); (tier 5) AppThemeTest (Robolectric `night` and `notnight`, SYSTEM follows, LIGHT and DARK forced); AndroidBuildInfoTest (version from PackageInfo, licences JSON readable)
T5 Feature domain and data   depends: T1, T4   files: domain/**, data/**   Covers: R-8.3..R-8.5, R-10.2, R-15.1, R-15.2, R-17.1, R-18.2   Tests (tier 1): one test per use case (key trimmed, check fails -> not saved, NOT_FOUND licence); (tier 2) AboutRepositoryImplTest (JSON fixture: A to Z, licence names, unreadable JSON -> Failure)
T6 Settings list   depends: T5   files: presentation/settings/**, presentation/model/SettingsSummaryUi*.kt   Covers: R-1.1, R-3.1, R-4.1, R-5.1 (event), R-20.1..R-20.3   Design: "Settings (list)"   Tests: ViewModelTest (tier 4: each Action, Connected value, offline); ContentTest (tier 5: R_1_1 seven rows, R_3_1 under `de` the text is English, R_20 rows enabled offline); ScreenshotTest `list-*` (tier 6) + font scale 1.5
T7 ThemeMode and Units   depends: T5   files: presentation/thememode/**, presentation/units/**   Covers: R-2.1, R-2.5, R-2.6, R-12.1..R-12.3, R-13.1..R-13.4, R-14.1..R-14.3, R-20.1   Design: "Light and dark mode", "Units"   Tests: ViewModelTests (tier 4, incl. failure -> ShowMessage), ContentTests (tier 5), ScreenshotTests `mode-*`, `units-*` (tier 6)
T8 AssistantSettings   depends: T5   files: presentation/assistant/**, presentation/model/AssistantStatusUi*.kt   Covers: R-6.1..R-6.4, R-7.1, R-7.3, R-8.1, R-8.3..R-8.5, R-9.1, R-9.2, R-10.1..R-10.4, R-11.1..R-11.4, R-20.2   Design: "Assistant", "Remove the Claude key" Tests: ViewModelTest (tier 4: every Action; checking, rejected keeps input, unreachable not saved, replace keeps the old key until accepted, R_9_2 no full key in any state after save); ContentTest (tier 5: R_6_4 one switch, R_7_1 no Firebase field, R_9_2 no reveal); ScreenshotTest `assistant-*` (tier 6) + font scale 1.5
T9 About, Licences, Licence   depends: T5, AQ-1   files: presentation/about/**, presentation/licences/**, presentation/licence/**, presentation/model/LicenceUi*.kt   Covers: R-15.1..R-15.4, R-20.3   Design: "About", "Open-source licences"   Tests: ViewModelTests (tier 4: OpenUrl carries each link), ContentTests (tier 5), ScreenshotTests `about-*`, `licences-*` (tier 6)
T10 Privacy and AppDataDeleted   depends: T5   files: presentation/privacy/**, presentation/deleted/**, presentation/model/PrivacyUiMapper.kt   Covers: R-16.1..R-16.5, R-17.1..R-17.3, R-18.1, R-18.3, R-18.4, R-18.6, R-19.1 (dialog), R-20.3   Design: "Privacy", "Privacy dialogs", "App data deleted" Tests: ViewModelTests (tier 4: every Action; count 0 -> no AUTOMATIONS dialog, R_18_6); ContentTests (tier 5: R_16 texts on and off); ScreenshotTests `privacy-*` (tier 6, `privacy-automations` and `-notremoved` from fixtures)
T11 Integration   depends: T3, T6..T10   files: shared/.../AppNavHost.kt, KoinInit.kt, strings   Covers: R-4.1, R-18.4   Tests (tier 7): SettingsNavigationTest (MenuEntry.SETTINGS -> SettingsRoute, each lambda reaches its route, onAppDataDeleted -> SetupRoute(FIRST_START) with an empty back stack, onOpenConnection -> ConnectionRoute)
T12 Late, assistant unit   depends: assistant core tasks   files: LocalDataRepositoryImpl.kt (+ test), AndroidBuildInfo.kt (`isFirebaseIncluded` from the build)   Covers: R-17.1, R-18.2 (conversations), R-7.2 (with Firebase)   Tests (tier 2): conversations deleted by both functions
T13 Late, automations unit   depends: automations core tasks   files: DeleteAllAppDataUseCase.kt, PrivacyViewModel.kt (+ the automations plan's count use case) and tests   Covers: R-19.1..R-19.5   Tests (tier 1): REMOVE, KEEP, HA unreachable -> AUTOMATIONS_NOT_REMOVED and data deleted, no retry stored; (tier 4) each branch
T14 Late, device-linking unit   depends: device-linking T0   files: shared/.../AppNavHost.kt   Covers: R-5.1   Tests (tier 7): onOpenDevicesAndModel reaches device-linking's route
## End-to-end check (run on a device in build step B2, mock variant; connected with `example-token` as in ha-connection E7; menu entry by text, the foundation names no tag)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1 | connected | tap id=house_menu; tap text=Settings | id=settings_connection, settings_devices, settings_mode, settings_units, settings_assistant, settings_privacy, settings_about; text=/Connected/ |
| E2 | R-2.1, R-2.6 | fresh settings | tap id=settings_mode | id=mode_system selected; tap id=mode_dark: id=mode_dark selected, app dark |
| E3 | R-12.2 | as E1 | tap id=settings_units; tap text=°F; back | id=settings_units text=/°F/ |
| E4 | R-8.1, R-9.1 | fake Claude API | tap id=settings_assistant; type id=assistant_key_field "sk-ant-example-good-1234"; tap id=assistant_save_key --wait=2000 | id=assistant_stored_key text=/1234/; no text=/sk-ant/ |
| E5 | R-8.4, R-8.5 | fake, no key (run before E4) | type "sk-ant-example-wrong-0000"; tap id=assistant_save_key --wait=2000; then type "sk-ant-example-offline-0000"; tap id=assistant_save_key --wait=2000 | first id=assistant_key_message text=/didn't accept this key/, field still filled; then text=/Couldn't check the key/; never id=assistant_stored_key |
| E6 | R-10.3, R-10.2 | key from E4 | tap id=assistant_remove; tap text=Remove | id=assistant_key_field; no id=assistant_stored_key |
| E7 | R-6.2, R-7.3 | none | tap id=assistant_switch | switch checked; id=assistant_firebase text=/Not included in this build/ |
| E8 | R-15.1, R-15.2, R-15.3 | build | tap id=settings_about; tap id=about_licences; back; tap id=about_repository | id=about_version, then id=licences_item_0; last the browser is in front (no id=about_version) |
| E9 | R-17.2, R-17.3 | none | tap id=settings_privacy; tap id=privacy_delete_conversations; tap text=Cancel | text=/Delete all conversations/ shown, then id=privacy_delete_all |
| E10 | R-18.1, R-18.4 | connected | tap id=privacy_delete_all; tap text=Delete everything --wait=2000; relaunch | id=setup_address (ha-connection); after relaunch still id=setup_address |
| E11 | R-4.1 | connected | tap id=settings_connection | id=connection_status (ha-connection) |
## Coverage matrix
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-3.1, R-4.1, R-5.1 | T6, T11 (R-4.1), T14 (R-5.1) | 4, 5, 7 | E1, E11; R-5.1 none (device-linking) |
| R-2.1, R-2.2, R-2.3, R-2.5, R-2.6 | T3 (R-2.1), T4, T7 | 2, 4, 5 | E2 |
| R-6.1, R-6.2, R-6.3, R-6.4, R-6.5, R-7.1, R-7.2, R-7.3 | T1 (R-6.5, R-7.2), T3 (R-6.1), T8, T12 (R-7.2) | 1, 2, 4, 5 | E7 |
| R-8.1, R-8.2, R-8.3, R-8.4, R-8.5, R-9.1, R-9.2 | T2, T3, T5, T8 | 1, 2, 4, 5, 6 | E4, E5 |
| R-10.1, R-10.2, R-10.3, R-10.4, R-11.1, R-11.2, R-11.3, R-11.4 | T1 (R-11), T3, T5, T8 | 1, 2, 4, 5, 6 | E6; R-11 none (needs Firebase, T12) |
| R-12.1, R-12.2, R-12.3, R-12.4, R-12.5, R-13.1, R-13.2, R-13.3, R-13.4, R-14.1, R-14.2, R-14.3, R-14.4 | T1, T3, T7 | 1, 2, 4 | E3 |
| R-15.1, R-15.2, R-15.3, R-15.4 | T4, T5, T9 | 1, 2, 4, 5 | E8 |
| R-16.1, R-16.2, R-16.3, R-16.4, R-16.5, R-17.1, R-17.2, R-17.3 | T5, T10, T12 (R-17.1 data) | 1, 2, 4, 5, 6 | E9 |
| R-18.1, R-18.2, R-18.3, R-18.4, R-18.5, R-18.6 | T3, T5, T10, T11, T12 | 1, 2, 4, 7 | E10 |
| R-19.1, R-19.2, R-19.3, R-19.4, R-19.5 | T10 (dialog, page), T13 | 1, 4, 5, 6 | none (needs automations) |
| R-20.1, R-20.2, R-20.3 | T6, T7, T8, T9, T10 | 4, 5 | none |
## Architecture questions
- AQ-1 [blocking, T9 only]: the public GitHub repository and issues URLs (`ProjectLinks`); no approved artifact names them. The owner gives them.
- AQ-2 [non-blocking]: foundation contracts changed here: `SettingsRepository.update(AppSettings)` becomes six setters (AppSettings holds effective values, so writing it back would store the region defaults and break R-12.1, R-13.4, R-14.3); `SecretStore.storedKeys`; `LocalDataRepository.deleteConversations`; new `BuildInfo` (core:common), `ClaudeApi` (core:network), `AssistantSetup*`, `UnitConversion` (core:domain). house-view uses only ObserveAppSettingsUseCase (unchanged). The overview checks.
- AQ-3 [non-blocking]: late tasks (foundation AQ-1): T12 assistant (conversations, Firebase in the build), T13 automations (count and removal in Home Assistant), T14 device-linking (route). Every later plan that keeps data on the phone (scenes, zones, automations, assistant) adds it to `deleteEverything` (R-18.2).
- AQ-4 [non-blocking]: only 401 and 403 mean "Anthropic didn't accept this key"; every other failure (offline, timeout, 429, 5xx, 529) shows "Couldn't check the key, no connection" and saves nothing. The spec names only the unreachable case.
- AQ-5 [non-blocking, design gaps]: Settings draws only the quiet offline banner, so every status but CONNECTED and CONNECTING shows it and the graph takes no onLogInAgain (the Connection entry is the way back); the switch can be on with no provider (drawn usable); the automations question is asked offline too (drawn); delete in progress is AppDialog `loading`; wind speed has no Android preference, so its region default comes from the measurement system (US, UK: mph).
- AQ-6 [non-blocking]: "delete all app data" deletes the Home Assistant token on the phone without revoking it (the spec says deleted from the phone only); revoking like ha-connection's logOut needs a spec change.
## Review checklist (for the human)
- Do the contracts express the spec, and does the diagram match them? Every layer present, a mapper per model pair, use cases between ViewModel and repository? Routing only through lambdas? Is each core addition (AQ-2) justified by two users?
