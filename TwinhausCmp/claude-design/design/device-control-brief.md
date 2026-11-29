# device-control: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/device-control/spec.md`). Visual spec:
`05-device-control-spec.md`.

## What the feature is for

Seeing and controlling the devices of a room: the room panel with one line per device, and
the full controls of a lamp, a radiator, a speaker and the robot vacuum at device level.
Every change shows at once in the 3D model.

## Decisions from the spec

- The room panel lists every device of the room, also those not in the model yet; an empty
  room says so and leads to Settings > Devices and model (R-1).
- Summaries: lamp on or off, colour, brightness; radiator measured and target temperature in
  the chosen unit; speaker title, artist, state, volume, group; robot state and battery (R-2 to R-5).
- A tap on a lamp opens it; on and off is in its controls (R-19).
- A lamp shows only the controls its colour modes allow; several bulbs are one lamp (R-7, R-8).
- A radiator sets its target within its own minimum, maximum and step; off only where it has
  an off mode; no Boost here (R-9).
- A speaker shows what plays and controls playback and volume; its group is shown and
  changed only in Menu > Speakers (R-10).
- The robot cleans rooms picked in the 3D house through a "Pick rooms" mode, and offers
  mode, suction, water level, stop and dock, each only where the integration has it (R-11, R-12, R-21).
- Changes are optimistic, then confirmed; a change that is not confirmed in time is a failed
  command (R-13). Sliders send while dragging and on release (R-14).
- An unavailable device says "Unreachable" and its controls are disabled (R-20).
- A device that is not in the model yet opens its controls without a camera move (R-22).
- Spec update 2026-11-29: in the room's panel each lamp is shown in its current colour, an
  off lamp grey, a white lamp in its white temperature or warm white (R-23); the panel's
  head is tinted with the lamps that are on (R-24); each lamp has its own switch in the
  panel, and a tap elsewhere on it opens the lamp (R-25, which adds to R-19).

## Design decisions added here

- Order in the room panel: lamps, radiators, speakers, the robot; devices not in the model
  yet last, under their own caption.
- The radiator's target is the one large figure, with minus and plus beside it.
- A playing speaker's row has a second line for title and artist.
- The robot's choices are segmented controls; its actions are three buttons with words.
- "Pick rooms" shows the whole house and lists the rooms as choice rows, a second way to
  pick; "Clean n rooms" starts, "Done" leaves.
- "Stop" and "Dock" are disabled while they would do nothing.
- The phone sheet at rest ends on a whole block of controls; only a list is cut by the edge.
- Lamps are tiles in two columns before the other devices: a tile is the lamp's light, with
  its name, its level and its switch in one ink. The colour is shown, not put in words.
- A tinted head is flat bands of the lamps' light, one per different light; never a blend.
- Six fixed swatches in the colour picker.
- No pending look: a control shows the new state at once and goes back if the command fails.

## Not drawn

- What the model shows: glow, light and shadows, highlights, animations (R-15 to R-18); they
  are the viewer's.
- A lamp with colour but no colour temperature (the shared `ColorPicker` cannot hide its mode
  switch yet); a speaker with nothing to play; a robot level list longer than four.
- Unreachable, failed and not connected for radiator, speaker and robot: they follow the lamp.
- The empty room on a tablet (the same block in the panel).
