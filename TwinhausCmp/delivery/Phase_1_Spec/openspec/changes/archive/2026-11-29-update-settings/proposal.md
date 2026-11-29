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
- MODIFIED R-18 (OQ-21, accepted 2026-11-29): delete all app data deletes this phone's data and
  copy, and leaves the shared data in Home Assistant without asking (R-18.5, R-18.6).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `settings`: the Privacy explanation names the shared data kept in Home Assistant.

## Impact

- Settings > Privacy text. Related: `scenes`, `zones`, `device-linking`.
