# Proposal

## Why

Two owner updates before anything is built, applied directly to the spec, not as a change
request ("just update the documentation since we haven't even started to implement"):

- notes/home-panel-update.md (2026-11-29): "when viewing the complete home, the control panel
  should also display zones. Inside zones, and rooms, i should also be able to see the scenes
  from this room/zone". The home panel itself is specified in `house-view` (R-15) and applying
  a zone's scenes in `scenes` (R-12, R-32).
- notes/shared-storage-update.md (2026-11-29): created data "Should be synced through all
  devices from this house"; "If it is doable through home assistant let's do it like that".
  Zones are kept in Home Assistant; "Whole home" is built in.

This change holds both updates for `zones` (the earlier run named it after the first update).

## What Changes

- RENAMED and MODIFIED R-13: zones are kept in Home Assistant instead of per phone, so every
  phone connected to the same Home Assistant shares them. Scenario R-13.2 ("Not in Home
  Assistant") is dropped; new scenarios R-13.3 to R-13.5.
- Open questions in `zones_Draft.md`: zones without a connection (R-14 still says creating and
  deleting work offline), rooms linked to no area or sharing an area, users who are not
  administrators.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `zones`: where zones are kept.

## Impact

- Zones are created, changed and deleted in Home Assistant; each phone keeps a copy for offline
  viewing. Feasibility (labels in Home Assistant since 2024.4) is to be confirmed in the plan.
- Related: `house-view` (zones in the home panel), `scenes`, `ha-connection`, `settings`.
