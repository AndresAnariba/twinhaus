# Proposal

## Why

The owner wants a place for the robot vacuum: "Maybe like the vacuum app, pick rooms and
start stop." The feature map makes it Menu > Vacuum: the device-level controls (rooms, mode,
suction, water) plus start, stop and dock, and a cleaning schedule (pick rooms, days and a
time), created here or with the "cleaning schedule" template in Automations.

## What Changes

- New Menu > Vacuum page.
- Clean selected rooms, picked by tapping them in the 3D house.
- Vacuum/mop mode, suction level and water level, shown only where the vacuum offers them.
- Start, stop and dock, shown at once and then confirmed by Home Assistant; a failed command
  reverts and shows a short message; while not connected, last known state greyed and
  controls disabled.
- Cleaning schedules (rooms, days, a time) created from the Vacuum page, defined in the app,
  run by Home Assistant, and also listed in Automations.

## Capabilities

### New Capabilities
- `vacuum`: the Vacuum page: robot vacuum controls, start, stop, dock and cleaning schedules.

### Modified Capabilities
- None.

## Impact

Depends on device-control (the device-level controls of a robot vacuum) and automations
(cleaning schedules are automations). Clean selected rooms, mop mode, suction and water level
depend on what the vacuum's integration in Home Assistant supports.

Out of scope: the "cleaning schedule" template in Automations (feature automations), "vacuum
to dock" as a quick action (feature quick-actions), the robot vacuum's summary in the room
panel and its device level (feature device-control).
