# 01 ha-connection: setup, connection entry, banners

Boards: `hc-*` (36, `ha-connection.jsx`): setup 17, token 2, connection 5, change address 4,
switch home 1, banners 4, certificate changed 1, failed command 2.
Design review round 1 worked in (2026-11-29, 13 findings, all fixed; section 10.8).
Spec update 2026-11-29 (shared data kept in Home Assistant): section 5 redrawn, R-16 gone, R-20 in.
Requirement ids: R-1 to R-20 of `ha-connection` (R-6, R-8, R-9 have nothing to draw; R-16 was removed).
New tokens: none.
New components: none of its own. `Page`, `Note` and `Masked` moved to the shared files when
settings needed them too (section 8); `Fingerprint` stays local.
Status: drawn 2026-11-29 on the foundation that passed design review; the foundation and
these boards wait for the owner.

Sections: 1 Setup, 2 Token, 3 Settings > Connection, 4 Change address, 5 Switch home,
6 Connection down, 7 Motion, 8 Local compositions and gaps, 9 Raw values, 10 Decisions and
open points.

## 1 Setup (`hc-setup-*`)

The first screen of the app is the home's model, greyed (`opacity-stale`: Home Assistant is
not connected), with the setup as the sheet under it. No menu, no mic, no other way on
(R-1.1, R-1.2). Phone: `Sheet` as tall as its content, without a handle because it has one
height and cannot be dragged; the model takes the area above it (the app measures the
sheet and calls `setPadding`). Tablet: the form stands in a `SidePanel fit`, as tall as its
content and anchored at the top, the model beside it. With the keyboard open the sheet
stands on the keyboard and the model gets what is left (`hc-setup-typing`).

Sheet content, top to bottom, gutter `space-6`, gaps `space-4`:
- `PanelHead`: "Home Assistant", summary "Enter its address. Use one that works at home and
  away." (R-3.1).
- `Field` "Address", placeholder `https://home.example.com`.
- what the check said: the field's error help, or a `Note`.
- `Button` primary, full width: "Log in with Home Assistant"; `Button` quiet, full width:
  "Use a token instead", `space-2` under it (R-7.1). Both are disabled while the field is empty.

| Board | State | What is shown | Scenario |
|---|---|---|---|
| `hc-setup-empty`, `-night`, `-tablet` | empty | buttons disabled | R-1.1, R-1.2 |
| `hc-setup-typing`, `-night` | typing | field `focus`, the sheet on the keyboard (a plain block: the system draws it), buttons enabled | R-1.1 |
| `hc-setup-checking` | checking | primary `loading` (the one sign of the check), token option disabled | R-2 |
| `hc-setup-unreachable` | error | field `error`: "Can't reach this address. Check the spelling and your network connection." | R-2.1 |
| `hc-setup-notha` | error | "This address answers, but it isn't a Home Assistant." | R-2.2 |
| `hc-setup-certificate` | error | "The certificate of this address isn't valid, so the app won't connect to it." | R-2.4 |
| `hc-setup-tooold` | error | "This Home Assistant runs version X. The app needs Y or newer." | R-2.6 |
| `hc-setup-selfsigned`, `-night`, `-night-tablet` | warning | no summary in the head (the question is now trust); `Note` caution "This certificate is self-signed", the SHA-256 fingerprint as a grid of 8 equal columns, one byte per cell, gap `space-2`, in `body`; primary "Trust this certificate", quiet "Don't trust" | R-2.5 |
| `hc-setup-http` | content | `Note` caution "This connection is not encrypted"; buttons stay enabled | R-4.1 |
| `hc-setup-cancelled` | error | plain `Note` "Login cancelled", primary reads "Try again", token option stays | R-5.3 |
| `hc-setup-failed` | error | `Note` danger "Login failed", primary "Try again", token option stays | R-5.4 |
| `hc-setup-switching` | empty | reached from Switch home: a floating back button, other summary; the model at full opacity, because the first home is still connected | R-20.5, R-20.6 |

Interactions:
- Tap "Log in with Home Assistant": the address is checked (`hc-setup-checking`); on success
  Home Assistant's own login page opens in the system browser (R-2.3, R-5.1). That page is
  Home Assistant's and is not drawn. After the login the app is connected and opens at home
  level (R-5.2, R-1.3).
- Every error leaves the address in the field, editable; no login opens (R-2.1 to R-2.6).
  Editing the field clears the error.
- "Trust this certificate" continues to the step the user had chosen, login or token
  (R-2.7); the trust is remembered for the address (R-2.8). "Don't trust" removes the note
  and leaves the address editable (R-2.9).
- An address that starts with `http://` shows the caution note as soon as it is typed and
  until the setup ends; an `https://` address never shows it (R-4.1, R-4.2).
- `hc-setup-switching`: the back button returns to Settings > Connection and nothing changes (R-20.6).

## 2 Token (`hc-token-*`)

"Use a token instead" checks the address like the login does, then changes the sheet's
content: head "Use a token" with the address as summary, `Field` "Long-lived access token"
with help on where to make one, primary "Connect", quiet "Log in with Home Assistant
instead". A floating back button returns to the address.

| Board | State | Scenario |
|---|---|---|
| `hc-token-empty` | field in focus, "Connect" disabled until something is pasted | R-7.1, R-7.2 |
| `hc-token-rejected` | field `error`, help "Home Assistant didn't accept this token", the field stays filled | R-7.3 |

The token is shown as round marks (`space-2`, `radius-full`, `text`, gap `space-1`; the
review asked for `space-1`, which read as a dotted rule again) and its last four characters. "Connect" shows `loading` while
Home Assistant is asked (not drawn: the same look as `hc-setup-checking`).

## 3 Settings > Connection (`hc-connection-*`)

A page: `AppBar` "Connection", content directly on `page`; on a tablet one column of
`content-max`.
- Status block, gutter `space-6`: the status as `body` in `text` ("Connected", "Not
  connected"), under it the address as `caption` in `text-secondary`; it wraps, it is never
  cut. The headline stays the only title; when not connected the banner is the only loud element.
- With an `http://` address: the same caution `Note` as in the setup, `space-3` under the address (R-4.3).
- Rows: "Home Assistant" with the version, "User" with the name (R-14.1). Not connected: these
  rows are not shown (R-14.2).
- Not an administrator: a `caption` line under the rows says why renaming is off (R-10.2);
  an administrator sees nothing extra (R-10.3).
- `space-6` lower, two rows with a chevron: "Change address", "Switch home". There is no log
  out (R-17.1).

| Board | Scenario |
|---|---|
| `hc-connection-connected`, `-tablet` | R-14.1, R-17.1, R-10.3 |
| `hc-connection-http` | R-4.3 |
| `hc-connection-limited` | R-10.1, R-10.2 |
| `hc-connection-offline` | R-14.2; the banner stands in the `AppBar`, at the end of the row of the back button (R-18.2) |

## 4 Change address (`hc-address-*`)

A page "Change address": the `Field` with the current address, primary "Change address".
The check and its messages are the ones of the setup (section 1), including the
self-signed and http notes; they are not drawn again.

| Board | State | Scenario |
|---|---|---|
| `hc-address-edit` | field in focus | R-15.1 |
| `hc-address-checking` | primary `loading`; the same Home Assistant: back to Connection, still logged in | R-15.2, R-15.3 |
| `hc-address-unreachable` | field `error`, address stays editable | R-15.2 |
| `hc-address-different` | `Note` caution "This is a different Home Assistant"; primary becomes "Log in with Home Assistant" | R-15.4 |

## 5 Switch home (`hc-switch-*`)

Redrawn 2026-11-29 with the spec update (R-16 removed, R-20): scenes, zones, device links and
markers are kept in Home Assistant, so switching home asks nothing about them. `hc-switch-ask`
(the id stays) is one page: `body` in `text-secondary` "The app logs out of this Home Assistant
and connects to another one.", `space-4` under it a plain `Note` (no tone, no icon) "Nothing is
lost" with "Scenes, zones, device links, markers and automations are kept in this Home
Assistant. They are here again when you switch back.", then `space-6` and one primary button
"Switch home" over the full width. No choice rows, no `danger` button (R-20.1 to R-20.4). The
board `hc-switch-delete` is gone with the question.
- The button opens the setup for the other home (`hc-setup-switching`). The first home stays
  connected until the other one is; back at any point changes nothing (R-20.5, R-20.6). The
  phone's copy of the first home's data is dropped when the other home is connected (R-20.3);
  nothing on screen.
- "Change address" now says "Links, scenes, zones and automations stay" under its row (R-15.1, R-15.5).

## 6 Connection down (`hc-banner-*`, `hc-certificate-changed`, `hc-command-failed`)

The frame is the foundation's (`00-foundation-spec.md`, section 9): model at `opacity-stale`,
the panel says "Last known states", controls and the mic disabled, the banner on its own
line under the floating buttons. The home level behind it is sample content.

| Board | Banner | Scenario |
|---|---|---|
| `hc-banner-reconnecting` | quiet "Reconnecting..." with the spinner, from the first second | R-11.1, R-11.3, R-12.1, R-12.2 |
| `hc-banner-offline-night` | quiet "Not connected" after about 30 s; the app still retries | R-11.2 |
| `hc-banner-retry` | ink "Not connected. Tap to retry" after 5 minutes; a tap starts again with "Reconnecting..." | R-18.1, R-18.2 |
| `hc-banner-login-night` | ink "Please log in again"; a tap opens Home Assistant's login page | R-19.1, R-19.2 |

On a page that is not the house the banner stands in the `AppBar` (`hc-connection-offline`).
On a tablet it stands in the same place as on a phone, so no tablet board.

`hc-certificate-changed` (R-2.10): `Dialog` over `Scrim`, "The certificate has changed", the
new fingerprint, "Don't trust" and "Trust it". The app does not connect while it is open.
The mic is not shown under the dialog.

`hc-command-failed`, `-night` (R-13.1, R-13.2): the model is already back in the state before
the command; a `Snackbar over="canvas"` names what failed ("Couldn't switch on Floor lamp").
It lies on the ground, so its ink follows the house like the banner's (`on-canvas`, text
`canvas`). It stands above the sheet, `space-4` from the left edge, and ends `space-2`
before the mic.

## 7 Motion

- Connected (the one moment of the setup): the sheet leaves downwards in `dur-panel`, the
  model goes from `opacity-stale` to full in `dur-camera`, then the home level's panel comes
  up in `dur-panel`.
- Error help, notes and the banner come and go with a cross-fade in `dur-state`; the sheet
  changes height in `dur-panel` and the model follows it.
- Address to token and back: the sheet's content cross-fades in `dur-state`.
- Connection lost and back: model opacity and disabled controls change in `dur-state`.
- Spinner: one turn a second, linear. Reduced motion: no slide, cross-fades only.

## 8 Local compositions and gaps

Made in `ha-connection.jsx` from shared parts; nothing was copied.

| Name | Made of | Move to the shared file when |
|---|---|---|
| `Fingerprint` | `Text` caption, a grid of `Text` body | never; it belongs to this feature |

Moved to the shared files with settings (rule of two, 2026-11-29, no change of look; described
in `00-foundation-spec.md`, section 8): `Page`, `Note` (the fingerprint is now its child),
`Masked`.

Added to the shared files with the review (described in `00-foundation-spec.md`, section 8;
all are optional props, the old look is the default): `Snackbar over="canvas"`,
`Row trailing="choice"`, `Sheet handle={false}` and `nav={false}`, `SidePanel fit`.

Gaps in the shared components, worked around here:
- `Sheet` and `House` are placed absolutely, so a sheet as tall as its content needs the
  board to measure it (`SetupPhone`). A `Sheet` that reports its height would remove that.
- `Field` has no caution help; the caution text is a `Note` under the field.
- Switch home stays a page although it no longer asks a question: it logs the app out, and the
  page is the one place that says where the home's data is.

## 9 Raw values

| Value | File | Reason |
|---|---|---|
| `34%` | `ha-connection.jsx` | board frame only: the share of the phone board the system keyboard takes on `hc-setup-typing`; the app gets the real height from the system |

The sheet's measured height in `SetupPhone` is computed at render time and is not a design value.

## 10 Decisions and open points

1. The setup shows the model. The model is part of the app, so it is there before Home
   Assistant is; greyed says "not connected" with the token that already means it.
2. One step, two actions: the address field and both ways to log in share a sheet, so the
   token option is visible before and after a cancelled login (R-5.3, R-7.1).
3. Open: `HA.minVersion` on `hc-setup-tooold` is a sample; the plan sets the real one (OQ-12).
4. Open (spec gap): what the app shows after "Don't trust" on `hc-certificate-changed`.
   Drawn assumption: it stays not connected with "Not connected. Tap to retry", and a tap
   asks again.
5. Open (spec gap): on `hc-address-different` only the browser login is offered; whether
   "Use a token instead" belongs there too is not in the spec.
6. Closed 2026-11-29: "Delete them" is gone with the keep-or-delete question (R-20); the data
   of a home stays in its Home Assistant.
7. The mixed combinations (light theme at night, dark theme by day) follow the foundation's
   open choice (`00-foundation-spec.md`, 11.6).
8. Design review round 1: all 13 findings fixed. One deviation: the masked token's marks are
   `space-2`, not `space-1` (section 2). The shared components changed with it (section 8)
   and wait for the owner together with the foundation.
