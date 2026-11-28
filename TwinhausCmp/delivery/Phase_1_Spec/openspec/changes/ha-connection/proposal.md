# Proposal

## Why

twinhaus controls a home through Home Assistant and has no demo mode, so nothing works
until the app is connected. This feature covers the first-start setup, the login, keeping
the connection alive, and the connection entry in Settings.

## What Changes

- First start opens the Home Assistant setup; the address is checked before the login page opens.
- Login on Home Assistant's own page by default, with "use a token instead" as a second option.
- The app gets and refreshes its token and keeps it in the platform keystore.
- Plain http addresses are allowed with a warning that the connection is not encrypted.
- Users who are not Home Assistant administrators can use the app; renaming is disabled with a note.
- Connection loss: last known states greyed, a banner, controls disabled, automatic reconnect.
- Settings connection entry: see status, change address, switch home (which also logs out).

## Capabilities

### New Capabilities
- `ha-connection`: setting up, keeping and changing the app's connection to one Home Assistant.

### Modified Capabilities
- None.

## Impact

- Out of scope: the Settings screen itself (feature `settings`), renaming devices and rooms
  (feature `device-linking`), what each control does (feature `device-control`).
- The browser login needs a one-page public site from this repository on GitHub Pages.
