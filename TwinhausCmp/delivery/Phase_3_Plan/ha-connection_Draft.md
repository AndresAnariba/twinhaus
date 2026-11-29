# Plan: ha-connection
Spec: delivery/Phase_1_Spec/openspec/specs/ha-connection/spec.md   Design: delivery/Phase_2_Design/ha-connection_Approved.md
Depends on: _foundation (Contracts section; no other feature). Built 1st after the foundation.
Module: `feature/ha-connection/` = `:feature:ha-connection`, package `com.twinhaus.feature.haconnection` (applies `kmp.feature`)   Screens: 5
Core modules used: core:common, core:domain, core:network, core:datastore, core:ui, core:designsystem, core:houseviewer   Reload: Setup and ChangeAddress `Lazily` (forms being edited); Connection and CertificateChanged `WhileSubscribed(5_000)`; SwitchHome has no data
Minimum Home Assistant (R-2.6, OQ-12): `2024.4`, the first release with labels (shared-storage update; checked in the 2024.4 release notes). The overview confirms no plan uses a newer interface. Checked 2026-11-30: HA auth API (client_id page with `<link rel='redirect_uri'>` in the first 10 kB, `/auth/authorize`, `/auth/token` grants `authorization_code` and `refresh_token` with client_id, `expires_in`; revoke with `action=revoke`, still accepted), WebSocket `auth_required` with `ha_version`, `auth/current_user` (`name`, `is_admin`); androidx.browser 1.10.0 (`AuthTabIntent`, `AuthenticateUserResultContract`, `AuthResult` RESULT_OK / RESULT_CANCELED); Ktor 3.6.2 OkHttp `config { }`.

## Files
Feature module `feature/ha-connection/src/commonMain/kotlin/com/twinhaus/feature/haconnection/`:
- domain/model/AddressCheck.kt, CheckedServer.kt, BrowserLogin.kt, LoginCredential.kt, LoginTokens.kt, HomeLogin.kt, ConnectPurpose.kt, HomeAssistantRequirements.kt
- domain/repository/ConnectionSetupRepository.kt; domain/usecase/CheckAddressUseCase.kt, StartBrowserLoginUseCase.kt, ConnectUseCase.kt, KeepLoginAtAddressUseCase.kt, TrustChangedCertificateUseCase.kt, ObservePresentedCertificateUseCase.kt
- data/remote/HandshakeRemoteDataSource.kt, AuthorizeUrl.kt; data/local/ConnectionLocalDataSource.kt; data/mapper/AddressCheckMapper.kt, TokenMapper.kt, HomeLoginMapper.kt, StoredConnectionMapper.kt; data/repository/ConnectionSetupRepositoryImpl.kt
- presentation/model/AddressCheckUi.kt, FingerprintUi.kt, SetupNoteUi.kt, ConnectionUi.kt, BrowserLoginOutcome.kt, AddressCheckUiMapper.kt, FingerprintUiMapper.kt, ConnectionUiMapper.kt
- presentation/setup/ SetupScreen.kt, SetupContent.kt, SetupViewModel.kt, SetupUiState.kt, SetupAction.kt, SetupEvent.kt, components/Fingerprint.kt, components/BrowserLoginLauncher.kt (expect; `androidMain` actual over Auth Tab, `iosMain` thin actual, not built)
- presentation/certificate/ CertificateChanged{Screen,Content,ViewModel,UiState,Action,Event}.kt; presentation/connection/ Connection{...}.kt; presentation/address/ ChangeAddress{...}.kt; presentation/switchhome/ SwitchHome{...}.kt; navigation/HaConnectionNavigation.kt; di/HaConnectionModule.kt; composeResources/values/strings.xml (English only)
Tests `feature/ha-connection/src/`: commonTest: one `<UseCase>Test` per use case, ConnectionSetupRepositoryImplTest, one `<X>ViewModelTest` per ViewModel, HaConnectionFixtures (one UiState per design state); androidHostTest: one `<X>ContentTest` and `<X>ScreenshotTest` per screen.
Core modules (only what this feature adds; why: see AQ-3, AQ-4):
- core:network: `HomeAssistantHandshake.kt`, `HomeAssistantHandshakeImpl.kt`, `HomeAssistantClient.kt`, `dto/ProbeDto.kt`, `dto/TokenDto.kt`, `dto/CurrentUserDto.kt`, `fake/FakeHomeAssistantHandshake.kt`, `androidMain/.../PinningTrustManager.kt`; edits to `HomeAssistantAuth.kt`, `HomeAssistantSocket.kt`, `HomeAssistantSocketImpl.kt`, `HttpClientFactory.kt`, `di/NetworkModule.kt`, platform modules
- core:domain `ConnectionStatus.kt`; core:data `HomeAssistantAuthImpl.kt`, `ConnectionRepositoryImpl.kt`; core:ui `ConnectionBanner.kt`
Changes outside the feature module: settings.gradle.kts (include ":feature:ha-connection"), shared/build.gradle.kts, gradle/libs.versions.toml (`androidx-browser` 1.10.0, androidMain of this feature only),
  shared/.../presentation/AppViewModel.kt, AppUiState.kt, shared/.../navigation/AppNavHost.kt, shared/.../di/KoinInit.kt, androidApp/src/main/AndroidManifest.xml + res/xml/network_security_config.xml (cleartext allowed, R-4.1). Navigation test: shared/src/androidHostTest/kotlin/com/twinhaus/app/navigation/HaConnectionNavigationTest.kt

## Contracts (signatures only; this section is the source of truth)
core:network additions: `interface HomeAssistantHandshake { suspend fun probe(baseUrl: String, trustedCertificateSha256: String?): AppResult<ProbeDto>; suspend fun exchangeCode(baseUrl: String, code: String, trustedCertificateSha256: String?): AppResult<TokenDto>; suspend fun
  authenticate(baseUrl: String, accessToken: String, trustedCertificateSha256: String?): AppResult<CurrentUserDto>; suspend fun revoke(baseUrl: String, refreshToken: String, trustedCertificateSha256: String?): AppResult<Unit> }` (probe: opens `/api/websocket`, reads `auth_required`; authenticate:
  `auth`, then `auth/current_user`; token errors are `AppError.Network.UNAUTHORIZED`); `sealed interface ProbeDto { data class Answered(val type: String?, val haVersion: String?); data object Unreachable; data object CertificateInvalid; data class CertificateUntrusted(val sha256: String,
  val selfSigned: Boolean) }`; `@Serializable TokenDto(access_token: String, refresh_token: String? = null, expires_in: Long, token_type: String)`; `@Serializable CurrentUserDto(id: String, name: String, is_admin: Boolean)`; `object HomeAssistantClient { const val CLIENT_ID: String (AQ-1);
  const val REDIRECT_URI = "twinhaus://auth-callback"; const val REDIRECT_SCHEME = "twinhaus" }`; `HomeAssistantAuth` gains `suspend fun trustedCertificateSha256(): String?`; `SocketState` gains `CERTIFICATE_CHANGED`; `HomeAssistantSocket` gains `val presentedCertificateSha256: StateFlow<String?>`;
  internal `HomeAssistantHandshakeImpl(engine: HttpClientEngine)`, Android `PinningTrustManager(pinnedSha256: String?) : X509TrustManager` (system trust first, else accepts the pinned leaf, else records the leaf SHA-256 and whether it is self-signed); Logging stays at `LogLevel.HEADERS`,
  Authorization sanitized, so no token body is logged (R-9.2); `FakeHomeAssistantHandshake` (mock, invented hosts): `home.example.com` and `home-alias.example.com` HA 2025.1 (alias accepts the same token), `unreachable.`, `nota.` (not HA), `old.` (2023.12), `invalid.`, `selfsigned.`, `other.` (rejects the
  stored token) `.example.com`; tokens `example-token` (admin "Example User"), `example-limited-token` (not admin); any other token UNAUTHORIZED.
core:domain: `ConnectionStatus` gains `CERTIFICATE_CHANGED`. core:data: `HomeAssistantAuthImpl` refreshes with `HomeAssistantClient.CLIENT_ID` and returns the stored fingerprint; `ConnectionRepositoryImpl` maps `SocketState.CERTIFICATE_CHANGED`. core:ui: `ConnectionBanner(banner: ConnectionBannerUi,
  onRetry: () -> Unit, onLogIn: () -> Unit, over: AppOver)` (LOGIN kind calls onLogIn, R-19.2); every graph whose screen shows the banner takes `onLogInAgain: () -> Unit` (house-view and later plans). shared: `AppUiState` gains `certificateChanged: Boolean = false`; `AppViewModel` gains
  `observeConnectionStatus: ObserveConnectionStatusUseCase`.
DTO: ProbeDto, TokenDto, CurrentUserDto (core:network, above)   Stored: StoredConnection + SecretKey.HA_ACCESS_TOKEN / HA_REFRESH_TOKEN (core:datastore)   Entity: none
Domain: `CheckedServer(baseUrl: String, haVersion: String, isEncrypted: Boolean, certificateSha256: String?)`; `sealed interface AddressCheck { data class Passed(val server: CheckedServer); data object Unreachable; data object NotHomeAssistant; data class TooOld(val haVersion: String,
  val minimumVersion: String); data object CertificateInvalid; data class CertificateSelfSigned(val sha256: String) }`; `BrowserLogin(url: String, state: String)`; `sealed interface LoginCredential { data class AuthorizationCode(val code: String, val returnedState: String, val expectedState:
  String); data class LongLivedToken(val token: String) }`; `LoginTokens(accessToken: String, refreshToken: String?, expiresAtMillis: Long?)`; `HomeLogin(server: CheckedServer, tokens: LoginTokens, userName: String, isAdmin: Boolean)`; `enum ConnectPurpose { FIRST_START, LOG_IN_AGAIN, SWITCH_HOME,
  NEW_ADDRESS }`; `object HomeAssistantRequirements { const val MINIMUM_VERSION = "2024.4" }`. Reused: HomeConnection, ConnectionStatus, LocalDataRepository (core:domain). Errors: none of its own (AQ-2): verdicts are AddressCheck values, a rejected token is `AppError.Network.UNAUTHORIZED`.
Repository: `interface ConnectionSetupRepository { suspend fun checkAddress(address: String, trustedCertificateSha256: String?): AppResult<AddressCheck>` (null: the stored fingerprint when the address is the stored one, R-2.8)`; suspend fun browserLogin(server: CheckedServer): AppResult<BrowserLogin>;
  suspend fun logIn(server: CheckedServer, credential: LoginCredential): AppResult<HomeLogin>; suspend fun keepLoginAt(server: CheckedServer): AppResult<HomeLogin>` (stored tokens at the new address; UNAUTHORIZED: a different Home Assistant)`; suspend fun saveLogin(login: HomeLogin):
  AppResult<HomeConnection>` (tokens to SecretStore, the rest to ConnectionPreferences, socket reconnects)`; suspend fun logOut(): AppResult<Unit>` (revoke, best effort; tokens removed; connection cleared)`; suspend fun trustCertificate(sha256: String): AppResult<Unit>; fun observePresentedCertificate(): Flow<String?> }`
Use cases (`operator fun invoke`): `CheckAddressUseCase(repository)(address: String, trustedCertificateSha256: String? = null): AppResult<AddressCheck>` (Passed below MINIMUM_VERSION becomes TooOld); `StartBrowserLoginUseCase(repository)(server: CheckedServer): AppResult<BrowserLogin>`;
  `ConnectUseCase(repository, localData: LocalDataRepository)(server: CheckedServer, credential: LoginCredential, purpose: ConnectPurpose): AppResult<HomeConnection>` (state mismatch fails as UNKNOWN; logIn; SWITCH_HOME and NEW_ADDRESS then logOut and `deleteHomeCopy()`; then saveLogin; stops at the first
  failure, so a cancelled switch changes nothing); `KeepLoginAtAddressUseCase(repository)(server: CheckedServer): AppResult<HomeConnection>`; `TrustChangedCertificateUseCase(repository, retryConnection: RetryConnectionUseCase)(sha256: String): AppResult<Unit>`;
  `ObservePresentedCertificateUseCase(repository)(): Flow<String?>`. Foundation use cases used: ObserveHomeConnectionUseCase, ObserveConnectionStatusUseCase, RetryConnectionUseCase.
Data (internal): `HandshakeRemoteDataSource(handshake: HomeAssistantHandshake)` (probe, exchangeCode, authenticate, revoke: same signatures); `fun authorizeUrl(baseUrl: String, state: String): String`; `ConnectionLocalDataSource(connectionPreferences: ConnectionPreferences, secretStore: SecretStore)
  { val stored: Flow<StoredConnection?>; suspend fun tokens(): LoginTokens?; suspend fun save(connection: StoredConnection, tokens: LoginTokens); suspend fun clear() }`; `ConnectionSetupRepositoryImpl(remote, local, socket: HomeAssistantSocket, clock: Clock, dispatchers: DispatcherProvider)`;
  mappers: `ProbeDto.toDomain(baseUrl: String): AddressCheck`, `TokenDto.toDomain(nowMillis: Long): LoginTokens`, `CurrentUserDto.toDomain(server: CheckedServer, tokens: LoginTokens): HomeLogin`, `HomeLogin.toStoredConnection(): StoredConnection`, `StoredConnection.toHomeConnection(): HomeConnection`.
UI models: `AddressCheckUi(error: UiText?, fingerprint: FingerprintUi?)` (`AddressCheck.toUi()`); `FingerprintUi(bytes: List<String>)` (32 hex pairs, `String.toFingerprintUi()`); `enum SetupNoteUi { NONE, HTTP, LOGIN_CANCELLED, LOGIN_FAILED }`; `ConnectionUi(isConnected: Boolean, address: String,
  haVersion: String?, userName: String?, isEncrypted: Boolean, isLimited: Boolean)` (`HomeConnection.toUi(status: ConnectionStatus)`); `ConnectionStatus.toUi(): ConnectionBannerUi` (CERTIFICATE_CHANGED and RETRY_STOPPED: RETRY); `sealed interface BrowserLoginOutcome { data class Redirected(val code:
  String, val state: String); data object Cancelled; data object Failed }`.
Setup: `SetupUiState(mode: SetupMode, step: SetupStep = ADDRESS, address: String = "", token: String = "", isChecking: Boolean = false, isConnecting: Boolean = false, check: AddressCheckUi = AddressCheckUi(null, null), note: SetupNoteUi = NONE, tokenError: UiText? = null)` (data class),
  `enum SetupStep { ADDRESS, TOKEN }`; Action: `OnAddressChange(value: String)`, `OnLoginClick`, `OnUseTokenClick`, `OnTrustCertificateClick`, `OnDontTrustClick`, `OnTokenChange(value: String)`, `OnConnectClick`, `OnLoginResult(outcome: BrowserLoginOutcome)`, `OnBackClick`; Event: `OpenBrowserLogin(url: String)`,
  `Connected`, `Back`; `SetupViewModel(checkAddress, startBrowserLogin, connect, observeHomeConnection, savedStateHandle)` (mode from `toRoute<SetupRoute>()`; LOG_IN_AGAIN prefills the address); `SetupScreen(onConnected: () -> Unit, onBack: () -> Unit)`; `SetupContent(state, onAction, house: @Composable () -> Unit)`;
  `@Composable expect fun rememberBrowserLoginLauncher(onOutcome: (BrowserLoginOutcome) -> Unit): (url: String) -> Unit` (Android: `rememberLauncherForActivityResult(AuthTabIntent.AuthenticateUserResultContract())`, `AuthTabIntent.Builder().build().launch(launcher, uri, REDIRECT_SCHEME)`); `Fingerprint(fingerprint: FingerprintUi, modifier)`.
CertificateChanged: `CertificateChangedUiState(fingerprint: FingerprintUi? = null, isTrusting: Boolean = false)`; Action: `OnTrustClick`, `OnDontTrustClick`; Event: `Closed`; `CertificateChangedViewModel(observePresentedCertificate, trustChangedCertificate)`; `CertificateChangedScreen(onClose: () -> Unit)`; `CertificateChangedContent(state, onAction)`.
Connection: `ConnectionUiState(connection: ConnectionUi? = null, banner: ConnectionBannerUi = NONE)`; Action: `OnChangeAddressClick`, `OnSwitchHomeClick`, `OnRetryClick`, `OnBackClick`; Event: `OpenChangeAddress`, `OpenSwitchHome`, `Back`; `ConnectionViewModel(observeHomeConnection, observeConnectionStatus,
  retryConnection)`; `ConnectionScreen(onOpenChangeAddress, onOpenSwitchHome, onBack)`; `ConnectionContent(state, onAction)`.
ChangeAddress: `ChangeAddressUiState(address: String = "", isChecking: Boolean = false, check: AddressCheckUi = AddressCheckUi(null, null), note: SetupNoteUi = NONE, isDifferentHome: Boolean = false)`; Action: `OnAddressChange(value: String)`, `OnChangeAddressClick`, `OnTrustCertificateClick`, `OnDontTrustClick`,
  `OnLoginClick`, `OnLoginResult(outcome: BrowserLoginOutcome)`, `OnBackClick`; Event: `OpenBrowserLogin(url: String)`, `AddressChanged`, `Back`; `ChangeAddressViewModel(checkAddress, keepLoginAtAddress, startBrowserLogin, connect, observeHomeConnection)`; `ChangeAddressScreen(onAddressChanged, onBack)`; `ChangeAddressContent(state, onAction)`.
SwitchHome: `sealed interface SwitchHomeUiState { data object Content }`; Action: `OnSwitchHomeClick`, `OnBackClick`; Event: `SetupOtherHome`, `Back`; `SwitchHomeViewModel()`; `SwitchHomeScreen(onSetupOtherHome, onBack)`; `SwitchHomeContent(state, onAction)`.
Routes: `@Serializable data class SetupRoute(val mode: SetupMode)`, `enum class SetupMode { FIRST_START, SWITCH_HOME, LOG_IN_AGAIN }`, `@Serializable data object CertificateChangedRoute` (`dialog<>`), `ConnectionRoute`, `ChangeAddressRoute`, `SwitchHomeRoute`.
Graph: `fun NavGraphBuilder.haConnectionGraph(onConnected: () -> Unit, onOpenChangeAddress: () -> Unit, onOpenSwitchHome: () -> Unit, onSetupOtherHome: () -> Unit, onAddressChanged: () -> Unit, onBack: () -> Unit)`. shared: onConnected -> house-view's start route with
  `popUpTo(0) { inclusive = true }`; onOpenChangeAddress -> ChangeAddressRoute; onOpenSwitchHome -> SwitchHomeRoute; onSetupOtherHome -> SetupRoute(SWITCH_HOME); onAddressChanged -> `popBackStack<ConnectionRoute>(inclusive = false)`; onBack -> `navigateUp()`. Also: StartDestination.SETUP ->
  SetupRoute(FIRST_START); `certificateChanged` turning true -> CertificateChangedRoute; any graph's onLogInAgain -> SetupRoute(LOG_IN_AGAIN); settings' connection entry -> ConnectionRoute (settings plan).
Test tags: `setup_address`, `setup_login`, `setup_token_option`, `setup_trust`, `setup_dont_trust`, `setup_token`, `setup_connect`, `setup_back`, `setup_fingerprint`; `certificate_trust`, `certificate_dont_trust`; `connection_status`, `connection_change_address`, `connection_switch_home`, `connection_banner`;
  `address_field`, `address_confirm`, `address_login`; `switch_confirm`. Koin: `haConnectionModule`: `singleOf(::HandshakeRemoteDataSource)`, `singleOf(::ConnectionLocalDataSource)`, `singleOf(::ConnectionSetupRepositoryImpl) { bind<ConnectionSetupRepository>() }`, `factoryOf` x6 use cases, `viewModelOf` x5; core:network binds HomeAssistantHandshakeImpl (networkModule) and the fake (fakeNetworkModule).

## Class diagram (drawn from the contracts above)
```mermaid
classDiagram
  direction LR
  HomeAssistantHandshake : <<interface>> +probe(baseUrl, trusted) AppResult~ProbeDto~, exchangeCode(baseUrl, code, trusted) AppResult~TokenDto~, authenticate(baseUrl, accessToken, trusted) AppResult~CurrentUserDto~, revoke(baseUrl, refreshToken, trusted) AppResult~Unit~
  ProbeDto : <<sealed>> Answered(type, haVersion), Unreachable, CertificateInvalid, CertificateUntrusted(sha256, selfSigned)
  TokenDto : +access_token, refresh_token, expires_in, token_type
  CurrentUserDto : +id, name, is_admin
  HomeAssistantClient : <<object>> +CLIENT_ID, REDIRECT_URI, REDIRECT_SCHEME
  HomeAssistantHandshakeImpl ..|> HomeAssistantHandshake
  CheckedServer : +baseUrl, haVersion, isEncrypted, certificateSha256
  AddressCheck : <<sealed>> Passed(server), Unreachable, NotHomeAssistant, TooOld(haVersion, minimumVersion), CertificateInvalid, CertificateSelfSigned(sha256)
  BrowserLogin : +url, state
  LoginCredential : <<sealed>> AuthorizationCode(code, returnedState, expectedState), LongLivedToken(token)
  LoginTokens : +accessToken, refreshToken, expiresAtMillis
  HomeLogin : +server, tokens, userName, isAdmin
  ConnectPurpose : <<enum>> FIRST_START, LOG_IN_AGAIN, SWITCH_HOME, NEW_ADDRESS
  HomeAssistantRequirements : <<object>> +MINIMUM_VERSION
  ConnectionSetupRepository : <<interface>> +checkAddress(address, trusted), browserLogin(server), logIn(server, credential), keepLoginAt(server), saveLogin(login), logOut(), trustCertificate(sha256), observePresentedCertificate()
  ConnectionSetupRepositoryImpl ..|> ConnectionSetupRepository
  ConnectionSetupRepositoryImpl --> HandshakeRemoteDataSource
  ConnectionSetupRepositoryImpl --> ConnectionLocalDataSource
  HandshakeRemoteDataSource --> HomeAssistantHandshake
  ConnectionLocalDataSource : +stored, tokens(), save(connection, tokens), clear()
  CheckAddressUseCase : +invoke(address, trusted) AppResult~AddressCheck~
  StartBrowserLoginUseCase : +invoke(server) AppResult~BrowserLogin~
  ConnectUseCase : +invoke(server, credential, purpose) AppResult~HomeConnection~
  KeepLoginAtAddressUseCase : +invoke(server) AppResult~HomeConnection~
  TrustChangedCertificateUseCase : +invoke(sha256) AppResult~Unit~
  ObservePresentedCertificateUseCase : +invoke() Flow~String?~
  ConnectUseCase --> LocalDataRepository
  TrustChangedCertificateUseCase --> RetryConnectionUseCase
  AddressCheckUi : +error UiText?, fingerprint FingerprintUi?
  FingerprintUi : +bytes List~String~
  SetupNoteUi : <<enum>> NONE, HTTP, LOGIN_CANCELLED, LOGIN_FAILED
  ConnectionUi : +isConnected, address, haVersion, userName, isEncrypted, isLimited
  BrowserLoginOutcome : <<sealed>> Redirected(code, state), Cancelled, Failed
  SetupUiState : +mode, step, address, token, isChecking, isConnecting, check, note, tokenError
  SetupStep : <<enum>> ADDRESS, TOKEN
  SetupAction : <<sealed>> OnAddressChange, OnLoginClick, OnUseTokenClick, OnTrustCertificateClick, OnDontTrustClick, OnTokenChange, OnConnectClick, OnLoginResult, OnBackClick
  SetupEvent : <<sealed>> OpenBrowserLogin(url), Connected, Back
  SetupViewModel --> CheckAddressUseCase
  SetupViewModel --> StartBrowserLoginUseCase
  SetupViewModel --> ConnectUseCase
  SetupViewModel --> ObserveHomeConnectionUseCase
  CertificateChangedUiState : +fingerprint, isTrusting
  CertificateChangedAction : <<sealed>> OnTrustClick, OnDontTrustClick
  CertificateChangedEvent : <<sealed>> Closed
  CertificateChangedViewModel --> ObservePresentedCertificateUseCase
  CertificateChangedViewModel --> TrustChangedCertificateUseCase
  ConnectionUiState : +connection ConnectionUi?, banner ConnectionBannerUi
  ConnectionAction : <<sealed>> OnChangeAddressClick, OnSwitchHomeClick, OnRetryClick, OnBackClick
  ConnectionEvent : <<sealed>> OpenChangeAddress, OpenSwitchHome, Back
  ConnectionViewModel --> ObserveHomeConnectionUseCase
  ConnectionViewModel --> ObserveConnectionStatusUseCase
  ConnectionViewModel --> RetryConnectionUseCase
  ChangeAddressUiState : +address, isChecking, check, note, isDifferentHome
  ChangeAddressAction : <<sealed>> OnAddressChange, OnChangeAddressClick, OnTrustCertificateClick, OnDontTrustClick, OnLoginClick, OnLoginResult, OnBackClick
  ChangeAddressEvent : <<sealed>> OpenBrowserLogin(url), AddressChanged, Back
  ChangeAddressViewModel --> CheckAddressUseCase
  ChangeAddressViewModel --> KeepLoginAtAddressUseCase
  ChangeAddressViewModel --> StartBrowserLoginUseCase
  ChangeAddressViewModel --> ConnectUseCase
  ChangeAddressViewModel --> ObserveHomeConnectionUseCase
  SwitchHomeUiState : <<sealed>> Content
  SwitchHomeAction : <<sealed>> OnSwitchHomeClick, OnBackClick
  SwitchHomeEvent : <<sealed>> SetupOtherHome, Back
  SetupRoute : <<Serializable>> +mode SetupMode
  SetupMode : <<enum>> FIRST_START, SWITCH_HOME, LOG_IN_AGAIN
  CertificateChangedRoute : <<Serializable object>>
  ConnectionRoute : <<Serializable object>>
  ChangeAddressRoute : <<Serializable object>>
  SwitchHomeRoute : <<Serializable object>>
```

## New-screen checklist (per screen, architecture section 07)
| Screen | 1 route | 2 composable in graph | 3 lambdas | 4 AppNavHost call | 5 viewModelOf |
|---|---|---|---|---|---|
| Setup | SetupRoute(mode) | composable<SetupRoute> | onConnected, onBack | T11 | SetupViewModel |
| CertificateChanged | CertificateChangedRoute | dialog<CertificateChangedRoute> | onBack | T11 | CertificateChangedViewModel |
| Connection | ConnectionRoute | composable<ConnectionRoute> | onOpenChangeAddress, onOpenSwitchHome, onBack | T11 | ConnectionViewModel |
| ChangeAddress | ChangeAddressRoute | composable<ChangeAddressRoute> | onAddressChanged, onBack | T11 | ChangeAddressViewModel |
| SwitchHome | SwitchHomeRoute | composable<SwitchHomeRoute> | onSetupOtherHome, onBack | T11 | SwitchHomeViewModel |

## Tasks
T0 Module and wiring (blocking, run first): module, scripts/new-screen.sh x5, HaConnectionNavigation.kt, HaConnectionModule.kt + initKoin entry, the AppNavHost call, all contract types as shells. Done when: scripts/verify.sh quick passes and the app starts with empty screens.
T1 core:network handshake and trust   depends: T0   files: core:network list above   Covers: R-2.1, R-2.2, R-2.4, R-2.5, R-2.8, R-9.2   Tests (tier 2): HomeAssistantHandshakeImplTest (MockEngine: exchangeCode, revoke, UNAUTHORIZED; probe parsing through
   HomeAssistantProtocol), R_9_2 log capture over every call (no line holds an invented token); PinningTrustManagerTest (androidHostTest, invented certificates: system-trusted, pinned, self-signed, invalid)
T2 core contract edits   depends: T1   parallel: T3, T4   files: ConnectionStatus.kt, HomeAssistantAuthImpl.kt, ConnectionRepositoryImpl.kt, ConnectionBanner.kt + their tests   Covers: R-2.10, R-8.1, R-11, R-12, R-18.1, R-19.1   Tests (tier 2): ConnectionRepositoryImplTest
   R_11_1, R_11_2, R_11_3, R_12_1..R_12_3, R_18_1, R_19_1, R_2_10 (test clock); HomeAssistantAuthImplTest R_8_1, R_2_8; (tier 5) ConnectionBannerContentTest R_19_2 (LOGIN calls onLogIn, RETRY calls onRetry); (tier 6) ConnectionBannerScreenshotTest: entries `banner-*`, `command-failed*`
T3 Domain   depends: T0   parallel: T4   files: domain/**   Covers: R-2.3, R-2.6, R-5.2, R-7.2, R-15.3, R-15.4, R-19.3, R-20.1..R-20.6   Tests (tier 1): one test per use case, every failure path (TooOld boundary 2024.3/2024.4, state mismatch, switch stops before logOut on a failed login)
T4 Data   depends: T1   files: data/**   Covers: R-2.8, R-3.1, R-9.1, R-10.1, R-15.1, R-15.5   Tests (tier 2): ConnectionSetupRepositoryImplTest (Mokkery for handshake, preferences, secret store, socket): each ProbeDto mapping, stored fingerprint reused, tokens only in SecretStore, one StoredConnection
T5 Setup ViewModel   depends: T3   files: presentation/model/**, presentation/setup/SetupViewModel.kt, SetupUiState.kt, SetupAction.kt, SetupEvent.kt   Covers: R-1.1, R-2.1..R-2.10, R-4.1, R-4.2, R-5.1, R-5.3, R-5.4, R-7.1..R-7.3, R-19.2, R-20.5, R-20.6   Tests (tier 4): every Action branch
T6 Setup Screen and Content   depends: T5   files: SetupScreen.kt, SetupContent.kt, components/**, androidMain + iosMain launcher actuals   Design: "Setup: address", "Setup: token"   Tests (tier 5): SetupContentTest (R-1.2 no skip or demo control, R-2.5 fingerprint, R-4.1 note, R-7.1 option);
   (tier 6) SetupScreenshotTest: entries `setup-*`, `token-*`, plus font scale 1.5
T7 CertificateChanged   depends: T3   files: presentation/certificate/**   Covers: R-2.10   Design: "Certificate changed"   Tests: ViewModelTest (tier 4), ContentTest (tier 5), ScreenshotTest `certificate-changed` (tier 6)
T8 Connection   depends: T3   files: presentation/connection/**   Covers: R-4.3, R-10.2, R-10.3, R-14.1, R-14.2, R-17.1, R-18.2   Design: "Settings > Connection"   Tests: ViewModelTest (tier 4), ContentTest (tier 5), ScreenshotTest `connection-*` (tier 6)
T9 ChangeAddress   depends: T5   files: presentation/address/**   Covers: R-15.1..R-15.5   Design: "Change address"   Tests: ViewModelTest (tier 4), ContentTest (tier 5), ScreenshotTest `address-*` (tier 6)
T10 SwitchHome   depends: T0   files: presentation/switchhome/**   Covers: R-20.1, R-20.6   Design: "Switch home"   Tests: ViewModelTest (tier 4), ContentTest (tier 5), ScreenshotTest `switch-ask` (tier 6)
T11 Integration   depends: T2, T4, T6..T10   files: AppViewModel.kt, AppUiState.kt, AppNavHost.kt, KoinInit.kt, AndroidManifest.xml, network_security_config.xml, strings   Covers: R-1.1, R-1.3, R-2.10, R-19.2, R-20.5   Tests (tier 4) AppViewModelTest R_1_3, certificateChanged;
   (tier 7) HaConnectionNavigationTest: each lambda reaches its route, SETUP start, certificate dialog, onLogInAgain
T12 Public login page (AQ-1, owner)   one HTML page with `<link rel='redirect_uri' href='twinhaus://auth-callback'>` at the URL named CLIENT_ID   Covers: R-6.1 (manual: the HA login page names the site)

## End-to-end check (run on a device in build step B2, mock variant; fresh install unless said)
| Row | Scenario | Mock data | Steps (selectors) | Expected in layout |
|---|---|---|---|---|
| E1 | R-1.1, R-1.2 | none stored | launch; wait id=setup_address | id=setup_login, id=setup_token_option; no other way past setup |
| E2 | R-2.1 | fake handshake | type id=setup_address "https://unreachable.example.com"; tap id=setup_login --wait=2000 | text=/Can't reach/, id=setup_address editable |
| E3 | R-2.6 | fake | type "https://old.example.com"; tap id=setup_login --wait=2000 | text=/2024.4/ |
| E4 | R-2.5, R-2.7 | fake | type "https://selfsigned.example.com"; tap id=setup_token_option --wait=2000; tap id=setup_trust | id=setup_fingerprint shown, then id=setup_token |
| E5 | R-4.1 | fake | type "http://home.example.com" | text=/not encrypted/ |
| E6 | R-7.3 | fake | type "https://home.example.com"; tap id=setup_token_option; type id=setup_token "wrong"; tap id=setup_connect | text=/didn't accept this token/, field still filled |
| E7 | R-7.2, R-1.3 | token `example-token` | as E6 with "example-token"; then relaunch | house-view's home level; on relaunch no id=setup_address |
| E8 | R-14.1, R-17.1 | connected (E7) | open Settings > Connection (settings plan's entry tag); wait id=connection_status | text=/Connected/, text=/2025.1/, text=/Example User/, no log out |
| E9 | R-15.3 | connected | tap id=connection_change_address; type id=address_field "https://home-alias.example.com"; tap id=address_confirm --wait=2000 | id=connection_status, text=/home-alias/ |
| E10 | R-15.4 | connected | as E9 with "https://other.example.com" | text=/different Home Assistant/, id=address_login |
| E11 | R-20.6 | connected | tap id=connection_switch_home; tap id=switch_confirm; tap id=setup_back | id=connection_status, text=/Connected/ |

## Coverage matrix
| Scenario id | Task | Test tier | E2E row |
|---|---|---|---|
| R-1.1, R-1.2, R-1.3 | T5, T6, T11 | 4, 5, 7 | E1, E7 |
| R-2.1, R-2.2, R-2.4, R-2.6 | T1, T3 (R-2.6), T4, T5, T6 | 1, 2, 4, 6 | E2, E3 |
| R-2.3, R-2.5, R-2.7, R-2.9 | T3, T5, T6 | 1, 4, 5 | E4 |
| R-2.8, R-2.10 | T1, T2, T4, T5, T7, T11 | 2, 4, 5, 7 | none (needs a real certificate change) |
| R-4.1, R-4.2, R-4.3 | T5, T6, T8 | 4, 5, 6 | E5 |
| R-5.1, R-5.2, R-5.3, R-5.4 | T3, T5, T6 | 1, 4, 5 | none (browser login needs a real Home Assistant) |
| R-6.1 | T12 | manual | none |
| R-7.1, R-7.2, R-7.3 | T3, T5, T6 | 1, 4, 5 | E6, E7 |
| R-3.1, R-9.1, R-9.2 | T4, T1 (R-9.2) | 2 | E7 (R-3.1) |
| R-10.1, R-10.2, R-10.3 | T4, T8 (renaming itself: rooms and device-linking plans read HomeConnection.isAdmin) | 2, 4, 5 | none |
| R-11.1, R-11.2, R-11.3 | T2 (status; greying and disabling: each banner screen's plan, foundation F8b isStale) | 2 | none |
| R-8.1, R-12.1, R-12.2, R-12.3 | T2 | 2 | none |
| R-13.1, R-13.2 | foundation F8b (revert, R_13_1 in DeviceStateRepositoryImplTest), T2 (command-failed screenshot); snackbar: device-control plan | 2, 6 | none |
| R-14.1, R-14.2, R-17.1 | T8 | 4, 5, 6 | E8 |
| R-15.1, R-15.2, R-15.3, R-15.4, R-15.5 | T3, T4, T9 | 1, 2, 4, 5 | E9, E10 |
| R-18.1, R-18.2 | T2, T8 | 2, 4 | none |
| R-19.1, R-19.2, R-19.3 | T2, T3, T5, T11 | 1, 2, 5, 7 | none |
| R-20.1, R-20.2, R-20.3, R-20.4, R-20.5, R-20.6 | T3, T10, T5, T11 | 1, 4, 5, 7 | E11 |

## Architecture questions
- AQ-1 [blocking, T12 and the value of `HomeAssistantClient.CLIENT_ID` in T1]: the GitHub Pages URL and folder of the public login page (outside TwinhausCmp; Pages is a repository setting of the owner).
- AQ-2 [non-blocking]: section 11's `sealed interface XError : AppError` cannot compile outside core:common (Kotlin: direct subtypes of a sealed interface live in the same module and package; kotlinlang sealed-classes, checked). This plan has no error type of its own; section 11 needs a human fix.
- AQ-3 [non-blocking]: core:network grows by `HomeAssistantHandshake` (one feature user): certificate pinning serves every Home Assistant call (core:data's socket and refresh too), the `mock` fake lives there (foundation AQ-4), and `/auth/token` is shared with core:data's refresh. No new module, no ADR.
- AQ-4 [non-blocking]: foundation contracts changed by this plan (CERTIFICATE_CHANGED in SocketState and ConnectionStatus, `trustedCertificateSha256()`, `presentedCertificateSha256`, `ConnectionBanner.onLogIn`, `onLogInAgain` in every banner graph, `AppUiState.certificateChanged`). house-view, planned in parallel, must take `onLogInAgain`; the overview checks.
- AQ-5 [non-blocking]: a browser without Auth Tab falls back to a Custom Tab that returns RESULT_CANCELED and sends the redirect as an intent to MainActivity. This plan handles the Auth Tab result only (fallback reads as cancelled, R-5.3, and the token option stays); the intent path needs a way from androidApp into the feature (later CR).
- AQ-6 [non-blocking]: the spec does not say what follows a login at a different Home Assistant through Change address (R-15.4); planned like switch home (NEW_ADDRESS: old login revoked, phone copy deleted, the first Home Assistant keeps its data). Switch home logs out only when the new login succeeds, so R-20.5 and R-20.6 both hold.
- AQ-7 [non-blocking, design gaps]: "Don't trust" on the changed certificate keeps CERTIFICATE_CHANGED with the retry banner (drawn assumption); no token option on `hc-address-different` (only the browser login is drawn).

## Review checklist (for the human)
- Do the contracts express the spec? Does the diagram match the contracts? Every layer present, a mapper per model pair, use cases between ViewModel and repository? Routing only through lambdas? What moves into core modules (AQ-3, AQ-4), and is the reason enough?
