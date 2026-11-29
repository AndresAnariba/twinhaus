# Proposal

## Why

The user needs one page to see and set all radiators: "all radiators with measured and
target temperature, a dial and Boost per room, like the radiator app".

## What Changes

- Menu > Heating: all radiators, grouped by room, each with measured and target temperature.
- Per room: a large round dial for the target temperature, a "Boost" button in its centre,
  the measured temperature below, the active mode above (a weekly schedule profile or
  "manually").
- Changes show at once, then are confirmed by Home Assistant; a failed command reverts and
  shows a short message.
- Temperatures in the unit chosen in Settings.
- Not connected: last known states, greyed, "not connected" banner, controls disabled.

## Capabilities

### New Capabilities
- `heating`: the Heating page: radiators, their temperatures, the dial and Boost per room.

### Modified Capabilities
- None.

## Impact

- Out of scope: heating schedules and the holiday "Pause schedule" ("schedules stay in
  Automations", feature `automations`), "all radiators off" (feature `quick-actions`),
  radiator controls in the room panel (feature `device-control`), the radiator animation
  in the 3D house (feature `house-view`).
