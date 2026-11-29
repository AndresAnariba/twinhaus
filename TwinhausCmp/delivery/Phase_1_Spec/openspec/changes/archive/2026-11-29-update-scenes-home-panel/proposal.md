# Proposal

## Why

Two owner updates before anything is built, applied directly to the spec, not as a change
request ("just update the documentation since we haven't even started to implement"):

- notes/home-panel-update.md (2026-11-29): "Inside zones, and rooms, i should also be able to
  see the scenes from this room/zone, so that i can enable them directly from there."
- notes/shared-storage-update.md (2026-11-29): "All created scenes, automations, linking, etc.
  Should be synced through all devices from this house"; "If it is doable through home
  assistant let's do it like that". Scenes are kept in Home Assistant.

This change holds both updates for `scenes` (the earlier run named it after the first update).

## What Changes

- RENAMED and MODIFIED R-1: scenes are kept in Home Assistant instead of in the app, so every
  phone connected to the same Home Assistant shares them (new scenarios R-1.2 to R-1.5).
- ADDED R-32: a zone's scene tiles in Menu > Zones apply the scene directly, as a room's do in
  Menu > Rooms (rooms R-18).
- Decided (OQ-19 to OQ-25, accepted 2026-11-29): MODIFIED R-24 (saving disabled offline);
  ADDED R-33 (non-administrators apply only), R-34 (only scenes made in the app), R-35 (last
  save wins), R-36 (other phones' changes show at once), R-37 (scene tile); R-12.4 stays.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `scenes`: where scenes are kept; applying a zone's scenes from inside the zone.

## Impact

- Scenes are created, changed and deleted in Home Assistant; each phone keeps a copy for
  offline viewing (notes/shared-storage-update.md). Feasibility of creating and updating scenes
  in Home Assistant is to be confirmed in the plan.
- Related: `zones` (zone deleted with its scenes), `ha-connection` and `settings` (switch home,
  delete all app data), `assistant` (scenes it creates are shared too).
