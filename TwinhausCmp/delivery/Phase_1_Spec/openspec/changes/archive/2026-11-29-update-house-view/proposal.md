# Proposal

## Why

The owner updated the home view before anything is built (notes/home-panel-update.md,
2026-11-29): "when viewing the complete home, the control panel should also display zones",
and the home should list its rooms "something similar" to the lamp app's home in the screen
recording. Applied directly to the spec, not as a change request ("just update the
documentation since we haven't even started to implement").

## What Changes

- ADDED R-15: at home level the panel displays the zones.
- ADDED R-16: at home level the panel lists the rooms of the home.
- Decided (OQ-20 to OQ-25, accepted 2026-11-29): MODIFIED R-11 (R-11.4, phone home panel is a
  bottom sheet); R-15.3 ("Whole home" not listed); ADDED R-17 (tap a room), R-18 (tap a zone),
  R-19 (what an entry shows), R-20 (order).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `house-view`: the home-level panel gains zones and rooms.

## Impact

- Home level screen and its panel (phone and tablet); the designer's home-level boards.
- Related features: `zones` (what a zone is), `scenes` (scenes shown inside zones and rooms),
  `quick-actions` and `weather` (also in the home panel).
