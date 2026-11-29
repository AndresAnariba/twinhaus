# Proposal

## Why

The user needs one place to set how the app looks and shows values, to switch the
assistant on and set up its providers, to see what leaves the phone, and to reach the
connection entry and the "Devices and model" page.

## What Changes

- Light and dark mode: "System, light, dark"; follows the phone by default.
- English only ("Actually, only do English"); no language choice.
- Assistant: one switch only (off until the user switches it on), Firebase built into the
  app at build time ("not included in this build" when absent), the user's own Claude API
  key (checked first, masked, replace or remove), the default provider when both are set up
  (Firebase until one is picked).
- Units: temperature (°C or °F, follows the phone by default), wind speed (km/h, m/s, mph),
  time format (24-hour or 12-hour); all follow the phone's region until changed.
- About: app version and build, open-source licences, link to the GitHub repository,
  "Report a problem" linking to GitHub issues.
- Privacy: what goes to Home Assistant and to the chosen assistant provider, delete the
  stored assistant conversations, delete all app data ("Everything") with a confirmation,
  then back to the first-start setup; asks whether to remove automations in Home Assistant too.
- Settings works while Home Assistant is not connected.
- Hosts the connection entry (ha-connection) and "Devices and model" (device-linking).

## Capabilities

### New Capabilities
- `settings`: the app's settings and the entries it hosts for other features.

### Modified Capabilities
- None.

## Impact

- Out of scope: the connection entry's behaviour (feature `ha-connection`), the
  "Devices and model" page (feature `device-linking`), what the assistant does
  (feature `assistant`), and what is left to the design phase (see settings_Draft.md).
