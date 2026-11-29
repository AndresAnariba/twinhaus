# Proposal

## Why

The owner asked, before anything is built, "how the lamps color are being displayed inside the
room?" and handed over a screen recording of the lamp app, where each lamp's tile is filled with
the lamp's current colour (notes/home-panel-update.md, 2026-11-29). The owner wants "something
similar", applied directly to the spec, not as a change request.

## What Changes

- ADDED R-23: in the room's panel each lamp is shown in its current colour; an off lamp is grey.
- How white lamps are shown, a per-lamp switch and a tinted room header are open questions in
  `device-control_Draft.md`.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `device-control`: the lamp entry in the room's panel shows the lamp's current colour.

## Impact

- Room panel (phone bottom sheet, tablet side panel); Menu > Rooms uses the same summary
  (rooms R-15). Designer: the lamp entry of the room panel.
