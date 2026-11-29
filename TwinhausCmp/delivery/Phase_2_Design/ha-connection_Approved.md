# Design: ha-connection
Boards: claude-design/design/ha-connection.jsx (36 boards, prefix `hc`)   Visual spec: claude-design/design/01-ha-connection-spec.md
Visual check config: delivery/Phase_2_Design/ha-connection.visual.json
Source of names: `_system_Approved.md`. `_inventory.md` does not exist (`scripts/ds-inventory.sh`:
"design system directory not found: core/designsystem/src/commonMain"), so every token below is
"missing" and every base component "new" exactly as `_system_Approved.md` lists them; the code
names are chosen in the foundation plan. Tokens are written as their `tokens.css` names.
The spec's Screens table names no boards, so the whole board file is mapped (skill, mode `<feature>`, step 1).
Units: 1 board px = 1 dp; type sizes are sp. Phone 412x915 dp, tablet 1280x800 dp, render scale 2.

## Mapping summary
- Reused components (base, `_system_Approved.md`): Text, Icon, Spinner, Button, IconButton (float, plain), Field,
  Row (trailing chevron, value), Note, Masked, Banner, Snackbar (over="canvas"), Dialog, Scrim, Sheet
  (handle={false}, nav={false}), SidePanel (fit), PanelHead, AppBar, Page, HouseScreen (StatusBar, TopControls),
  Mic (disabled, idle), ActionTile (sample content of house-view behind the banners).
- New components (feature-local, in `feature:ha-connection`): `Fingerprint` (caption "SHA-256 fingerprint", then the
  32 bytes as a grid of 8 equal columns, column gap space-2, each byte `type-body` in `text`; margin-top space-2;
  used by Setup self-signed and the certificate-changed dialog). The screen Content composables below.
- Missing tokens: none beyond `_system_Approved.md` (all tokens there are still "missing" in code).
- Raw values kept literal: `34%` keyboard block on `hc-setup-typing*` is board frame only, not mapped (the app uses
  the IME inset). The sheet height on the phone setup is measured at run time (the app measures the sheet and
  calls the viewer's `setPadding`), not a design value. Masked token marks are `space-2` (spec 10.8, accepted).
- Gaps of shared components worked around here (spec section 8): Field has no caution help (a Note under the
  field instead); a Sheet that reports its height would replace the measurement.

## Screens

### Setup: address
Board: ha-connection/hc-setup-<state> (light, day house), -night (dark, night house), -tablet   Spec: R-1 to R-5, R-20.5
Size: 412x915 dp phone, 1280x800 dp tablet, render scale 2
Layout (drawn by the stateless SetupContent composable, inside HouseScreen; the 3D view is the slot):
- HouseScreen (left: none, mic: none; back IconButton float only when switching; model at opacity-stale
  unless switching; phone: Sheet handle={false}, as tall as its content; tablet: SidePanel fit, panel-width)
  - PanelHead (title "Home Assistant", summary "Enter its address. Use one that works at home and away.";
    no summary in the self-signed state; switching summary from COPY.switching)
  - Column (padding 0 space-6 space-4, gap space-4)
    - Field "Address" (placeholder `https://home.example.com`; state default | focus | error; error help in `danger`)
    - Note (caution: http, self-signed with Fingerprint; danger: login failed; no tone: login cancelled)
    - Column (gap space-2): Button primary full "Log in with Home Assistant" | "Try again" | "Trust this certificate";
      Button quiet full "Use a token instead" | "Don't trust"
States:
- empty (`hc-setup-empty`, `-night`, `-tablet`, `-switching`): both buttons disabled.
- typing (`hc-setup-typing`, `-night`): Field focus; the sheet stands on the keyboard (nav={false}), buttons enabled.
- loading (`hc-setup-checking`): primary Button `loading` is the only sign; token option disabled.
- error: Field error with help: unreachable R-2.1, notha R-2.2, certificate R-2.4, tooold R-2.6 (version is a sample, OQ-12);
  cancelled R-5.3 and failed R-5.4 show a Note and "Try again"; the token option stays.
- warning: self-signed (`-selfsigned`, `-night`, `-night-tablet`) R-2.5; http Note R-4.1, buttons stay enabled.
Interactions:
- type in Field -> AddressChanged; clears the error (R-2.1 to R-2.6); `http://` shows the caution Note (R-4.1, R-4.2)
- tap "Log in with Home Assistant" / "Try again" -> LoginTapped: check, then the system browser (R-2.3, R-5.1, R-5.3, R-5.4)
- tap "Use a token instead" -> TokenOptionTapped: check, then Setup: token (R-7.1)
- tap "Trust this certificate" -> CertificateTrusted (R-2.7, R-2.8); "Don't trust" -> CertificateRejected (R-2.9)
- tap back (switching) -> BackTapped; nothing changes (R-20.6)
- connected -> graph lambda onConnected (opens home level, R-1.3, R-5.2)
Motion: connected: the sheet leaves downwards in dur-panel, the model goes from opacity-stale to full in dur-camera, then
the home panel comes up in dur-panel. Help and notes cross-fade in dur-state; the sheet changes height in dur-panel and
the model follows. Spinner one turn a second, linear. Reduced motion: cross-fades only. Easing `ease`.
Variants: see ha-connection.visual.json, entries `setup-*` (all `look`: the 3D view is in the screen).

### Setup: token
Board: ha-connection/hc-token-empty, hc-token-rejected (light, day)   Spec: R-7.1, R-7.2, R-7.3
Size: 412x915 dp, render scale 2
Layout (SetupContent with the token state; same frame as Setup: address, back IconButton float top left):
- PanelHead (title "Use a token", summary the address)
- Field "Long-lived access token" (help "Create one in Home Assistant: your profile, Security, Long-lived access tokens.";
  value shown as Masked count 10, tail "4f2a")
- Button primary full "Connect"; Button quiet full "Log in with Home Assistant instead" (gap space-2)
States:
- empty: Field focus, "Connect" disabled until something is pasted (R-7.2).
- loading: "Connect" `loading` (not drawn; same look as hc-setup-checking).
- error: Field error, help "Home Assistant didn't accept this token" in `danger`, the field stays filled (R-7.3).
Interactions:
- paste -> TokenChanged (R-7.2); tap "Connect" -> ConnectTapped (R-7.2); success -> onConnected
- tap "Log in with Home Assistant instead" -> LoginTapped (R-5.1); tap back -> BackTapped (to the address)
Motion: address to token and back: the sheet's content cross-fades in dur-state.
Variants: `token-empty`, `token-rejected` (look).

### Settings > Connection
Board: ha-connection/hc-connection-connected, -tablet, -http, -limited, -offline   Spec: R-4.3, R-10, R-14, R-17.1, R-18.2
Size: 412x915 dp phone, 1280x800 dp tablet (one column of content-max, no nav handle), render scale 2
Layout (ConnectionContent, inside Page "Connection", content directly on `page`):
- Column (padding 0 space-6 space-4, gap space-1)
  - Text body `text`: "Connected" | "Not connected"
  - Text caption `text-secondary`: the address, wraps anywhere, never cut
  - http only: Note caution, margin-top space-3 (R-4.3)
- Row "Home Assistant" value version; Row "User" value name (divider between); hidden when not connected (R-14.2)
- not an administrator: Text caption `text-secondary`, padding 0 space-6 (R-10.2)
- margin-top space-6 (0 when no rows): Row "Change address" subtitle "Links, scenes, zones and automations stay",
  Row "Switch home" subtitle "Log out and connect a different Home Assistant"; trailing chevron, divider between. No log out (R-17.1).
States:
- content: connected, http, limited. error: offline, Banner kind "retry" at the end of the AppBar row (R-18.2).
- loading, empty: none drawn (the page reads stored connection data).
Interactions:
- tap "Change address" -> ChangeAddressTapped -> graph lambda onChangeAddress (R-15.1)
- tap "Switch home" -> SwitchHomeTapped -> graph lambda onSwitchHome (R-20.1)
- tap Banner -> RetryTapped, banner becomes "Reconnecting..." (R-18.2); tap back -> onBack
Motion: banner cross-fades in dur-state.
Variants: `connection-*` (pixel; status bar and nav handle masked).

### Change address
Board: ha-connection/hc-address-edit, -checking, -unreachable, -different   Spec: R-15.1 to R-15.5
Size: 412x915 dp, render scale 2
Layout (AddressContent, inside Page "Change address"):
- Column (padding 0 space-6 space-4, gap space-4): Field "Address"; Note when needed; Button primary full "Change address"
States:
- content: Field focus with the new address (R-15.1).
- loading: primary `loading` (R-15.2); same Home Assistant -> back to Connection, still logged in (R-15.3).
- error: Field error "Can't reach this address. ..." (R-15.2); self-signed and http notes as in Setup (not drawn again).
- different: Note caution "This is a different Home Assistant"; primary becomes "Log in with Home Assistant" (R-15.4).
Interactions:
- type -> AddressChanged; tap primary -> ChangeAddressConfirmed (R-15.2) or LoginTapped (R-15.4)
- same Home Assistant -> graph lambda onAddressChanged (back to Connection; zones and markers kept, R-15.5)
Motion: notes and help cross-fade in dur-state; spinner one turn a second, linear.
Variants: `address-*` (pixel; spinner button and caret field masked where present).

### Switch home
Board: ha-connection/hc-switch-ask   Spec: R-20.1 to R-20.4
Size: 412x915 dp, render scale 2
Layout (SwitchContent, inside Page "Switch home"):
- Column (padding 0 space-6, gap space-4): Text body `text-secondary` "The app logs out of this Home Assistant and connects to
  another one."; Note (no tone) "Nothing is lost" / "Scenes, zones, device links, markers and automations are kept in this Home
  Assistant. They are here again when you switch back."
- Box (padding space-6): Button primary full "Switch home". No choice rows, no danger button.
States: content only.
Interactions:
- tap "Switch home" -> SwitchHomeConfirmed -> graph lambda onSetupOtherHome (Setup: address, switching state; R-20.5)
- tap back -> onBack; nothing changes (R-20.6)
Variants: `switch-ask` (pixel).

### Connection banner (every house screen)
Board: ha-connection/hc-banner-reconnecting (light, day), -offline-night (dark), -retry (light), -login-night (dark)   Spec: R-11, R-12, R-18, R-19
Size: 412x915 dp, render scale 2
Layout (the banner is a slot of HouseScreen; the home level behind it is house-view's, sample content):
- HouseScreen (model opacity-stale; TopControls: menu IconButton float, Banner over="canvas" on its own line under it)
  - PanelHead summary "Last known states"; ActionTile disabled; Mic disabled
- Banner kinds: reconnecting (quiet, Spinner), offline (quiet, icon offline), retry (ink on-canvas/canvas, icon offline),
  login (ink, icon alert); label type, min height size-control-sm, touch size-touch, radius-sm
States: hidden (connected) / shown in one of the four kinds.
Interactions:
- connection lost -> greyed and controls off from the first second (R-11.1, R-11.3); after about 30 s offline (R-11.2)
- tap retry banner -> RetryTapped (R-18.2); tap login banner -> LoginTapped, opens the login page (R-19.2)
Motion: banner cross-fades in dur-state; model opacity and disabled controls change in dur-state.
Variants: `banner-*` (look).

### Certificate changed (dialog) and failed command (snackbar)
Board: ha-connection/hc-certificate-changed (light, day); hc-command-failed (light, day), -night (dark)   Spec: R-2.10, R-13
Size: 412x915 dp, render scale 2
Layout:
- certificate: Scrim, then Dialog centred (dialog-width): title "The certificate has changed", body text-secondary with
  Fingerprint of the new certificate; quiet "Don't trust", primary "Trust it". Mic not shown; the app does not connect.
- failed command: model already reverted; Snackbar over="canvas" "Couldn't switch on Floor lamp" in the mic's line,
  left space-4, ending space-2 before the Mic (ink on-canvas, text canvas).
States: shown / hidden.
Interactions:
- tap "Trust it" -> CertificateTrusted (R-2.10); "Don't trust" -> CertificateRejected (spec gap, spec 10.4: drawn assumption
  stays not connected with the retry banner)
- command fails -> the app sends the previous state with setDeviceState and shows the snackbar (R-13.1, R-13.2)
Motion: scrim and dialog fade in dur-state; snackbar cross-fades in dur-state.
Variants: `certificate-changed`, `command-failed`, `command-failed-night` (look).

## Open points (non-blocking, from the visual spec section 10)
- OQ-12: `HA.minVersion` (2024.8) on hc-setup-tooold is a sample; the plan sets the oldest accepted version.
- Spec gap: what follows "Don't trust" on hc-certificate-changed (drawn assumption above).
- Spec gap: whether "Use a token instead" belongs on hc-address-different (only the browser login is drawn).
