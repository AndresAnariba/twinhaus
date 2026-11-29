# Proposal

## Why

The owner updated the storage before anything is built (notes/shared-storage-update.md,
2026-11-29): "All created scenes, automations, linking, etc. Should be synced through all
devices from this house"; "If it is doable through home assistant let's do it like that".
Device links and placed markers are kept in Home Assistant, so every phone of the house shares
them. Applied directly to the spec, not as a change request.

## What Changes

- REMOVED R-3 (link table kept per phone, "a second phone links again") and ADDED R-23: the
  links are kept in Home Assistant; a second phone has the links of the first. **BREAKING**
  against the approved R-3.
- ADDED R-24: placed markers are shared too: placed, moved and removed on one phone, shown so on
  every phone.
- Decided (OQ-26 to OQ-30, accepted 2026-11-29): REMOVED R-1, replaced by R-25 (setup only when
  no links exist yet) and R-26 (non-administrators cannot change links); MODIFIED R-19 (group
  name shared, R-19.11); ADDED R-27 (last save wins), R-28 (no link changes offline).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `device-linking`: where links and placed markers are kept.

## Impact

- Links and marker positions are written to Home Assistant; each phone keeps a copy for offline
  use. Feasibility (labels on entities in Home Assistant since 2024.4) is to be confirmed in
  the plan.
- Related: `settings` (delete all app data), `ha-connection` (switch home).
