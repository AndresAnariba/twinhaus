# Proposal

## Why

The owner updated the storage before anything is built (notes/shared-storage-update.md,
2026-11-29): scenes, zones, device links and placed markers are kept in Home Assistant so every
phone of the house shares them. Changing the address of the same Home Assistant keeps them all,
zones and markers included. Applied directly to the spec, not as a change request.

## What Changes

- MODIFIED R-15: new scenario R-15.5, zones and placed markers are kept too when the address
  changes.
- Open question in `ha-connection_Draft.md`: what "switch home" (R-16: keep or delete the links,
  scenes and automations) does now that this data is kept in Home Assistant. R-16 stays as
  approved until it is answered.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `ha-connection`: change address keeps all shared data.

## Impact

- Settings connection entry. Related: `scenes`, `zones`, `device-linking`, `settings`.
