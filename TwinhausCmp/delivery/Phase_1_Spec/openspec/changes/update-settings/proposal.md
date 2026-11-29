# Proposal

## Why

The owner updated the storage before anything is built (notes/shared-storage-update.md,
2026-11-29): scenes, zones, device links and placed markers are kept in Home Assistant so every
phone of the house shares them; conversations stay on each phone ("Yes", chats per phone).
Settings > Privacy explains what goes to Home Assistant (R-16), so it names this data. Applied
directly to the spec, not as a change request.

## What Changes

- MODIFIED R-16: new scenario R-16.5, Privacy says that scenes, zones, device links and placed
  markers are kept in Home Assistant.
- Open question in `settings_Draft.md`: what "delete all app data" (R-18, R-19) does with the
  shared data now kept in Home Assistant.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `settings`: the Privacy explanation names the shared data kept in Home Assistant.

## Impact

- Settings > Privacy text. Related: `scenes`, `zones`, `device-linking`.
