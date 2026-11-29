# Proposal

## Why

The owner wants the lamps shown in their current colour "inside the room", as in the lamp app's
screen recording (notes/home-panel-update.md, 2026-11-29). Menu > Rooms shows the same summary as
the room panel (R-15), so the colour shows there too. Applied directly to the spec before
anything is built, not as a change request.

## What Changes

- MODIFIED R-15: new scenario R-15.2, a lamp in Menu > Rooms is shown in its current colour,
  as in the room panel (device-control R-23).
- ADDED R-26: a room's header in Menu > Rooms is tinted with its lamps that are on (OQ-15,
  accepted 2026-11-29).
- No storage change: scenes and their rooms are covered by the `scenes` update.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `rooms`: the device summary in Menu > Rooms includes the lamp's current colour.

## Impact

- Menu > Rooms device list; follows `device-control` R-23.
