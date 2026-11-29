# Proposal

## Why

The owner updated the storage before anything is built (notes/shared-storage-update.md,
2026-11-29): scenes, zones, device links and placed markers are kept in Home Assistant so every
phone of the house shares them. Changing the address of the same Home Assistant keeps them all,
zones and markers included. Applied directly to the spec, not as a change request.

## What Changes

- MODIFIED R-15: new scenario R-15.5, zones and placed markers are kept too when the address
  changes.
- REMOVED R-16, replaced by ADDED R-20 (OQ-15, accepted 2026-11-29): "switch home" no longer
  asks keep or delete; the shared data stays in the first Home Assistant, the phone's copy is
  deleted, switching back shows it again.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `ha-connection`: change address keeps all shared data.

## Impact

- Settings connection entry. Related: `scenes`, `zones`, `device-linking`, `settings`.
