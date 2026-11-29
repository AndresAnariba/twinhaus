# Proposal

## Why

The owner updated the storage before anything is built (notes/shared-storage-update.md,
2026-11-29): "All created scenes, automations, linking, etc. Should be synced through all
devices from this house"; "If it is doable through home assistant let's do it like that".
Device links and placed markers are kept in Home Assistant, so every phone of the house shares
them. Applied directly to the spec, not as a change request.

## What Changes

- RENAMED and MODIFIED R-3: the links are kept in Home Assistant instead of per phone; a second
  phone has the links of the first. Scenario R-3.2 ("A second phone links again") is dropped;
  new scenarios R-3.3 and R-3.4. **BREAKING** against the approved R-3 ("a second phone links
  again").
- ADDED R-23: placed markers are shared too: placed, moved and removed on one phone, shown so on
  every phone.
- Open questions in `device-linking_Draft.md`: users who are not administrators (R-1.6 says they
  can link), whether the setup runs on a phone that finds links already there, the group name of
  a multi-bulb lamp (R-19.8 "stored in the app"), and two phones linking at the same time.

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
