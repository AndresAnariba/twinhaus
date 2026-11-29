# Proposal

## Why

Controlling the home is the core of the app: "Tapping a lamp turns it on/off. A menu/sheet
opens to adjust it precisely", radiators "show and set temperature", speakers "show what's
playing and control volume and playback", and every change shows at once in the model, then
is confirmed by Home Assistant.

## What Changes

- The room panel: the room's devices with a short summary each (lamp, radiator, speaker,
  robot vacuum).
- Device-level controls by kind: lamp (on/off, brightness, color, color temperature),
  radiator (target temperature), speaker (playback, volume), robot vacuum (clean selected
  rooms picked in the 3D house, vacuum/mop mode, suction level, water level).
- Device states shown live in the model: optimistic at once, then confirmed by Home Assistant;
  lamps light up in their color and brightness; a small animation for a speaker or radiator
  that is on.

## Capabilities

### New Capabilities
- `device-control`: the room panel's device summaries, the device-level controls by kind and
  how device states show in the 3D model.

### Modified Capabilities
- None.

## Impact

Uses the links of `device-linking`, the levels of `house-view` and the connection of
`ha-connection` (failed commands, offline). Rooms, heating, speakers, vacuum, quick-actions
and scenes build on it. Out of scope: room one-tap actions (`quick-actions`), scene tiles
(`scenes`), speaker grouping changes (`speakers`), start, stop, dock and schedules on the
Vacuum page (`vacuum`), Boost and the dial in Menu > Heating (`heating`).
