# quick-actions: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/quick-actions/spec.md`). Visual spec:
`10-quick-actions-spec.md`.

## What the feature is for

Switching the lights, radiators, speakers and the robot vacuum of the whole house, or of one
room, down with one tap, and back to how they were with the next.

## Decisions from the spec

- Four actions at home level and the same four in a room's panel, for that room only (R-1, R-2).
- An action acts at once, without a question, and then works like a switch: shown as
  switched, a second tap switches back (R-3, R-9).
- Lights go off; radiators go to their off mode or, without one, to their lowest temperature;
  speakers pause; the robot vacuum goes to its dock (R-4 to R-7).
- The words say what happens: "Pause", never "off", for speakers; "to lowest" or "Turn
  radiators down" where radiators have no off mode; room actions drop "All" (R-8, R-23).
- Switching back restores only what the action changed and what is still as it left it, each
  device as before; the vacuum cleans again only if it was cleaning (R-10, R-11, R-16, R-20, R-27).
- An action without a device in its scope is hidden; the room's vacuum action shows only where
  the vacuum is placed or cleaning (R-17, R-18).
- An action stays switched until it is switched back or everything in its scope was changed
  elsewhere, also across a restart; a room's and the house's action are separate (R-19, R-21, R-22).
- Changes show at once in the model; failed devices go back and one message gives their
  number, the action stays switched (R-12, R-13, R-24).
- Not connected: disabled (R-14). Tablet: in the panel beside the model (R-15).
- Whole-house actions include devices not in the model yet; zones have none (R-25, R-26).

## Design decisions added here

- Phone, home level: the four actions are what the sheet shows at rest.
- Room panel: the actions stand between the head and the devices; at rest the phone sheet
  shows one row of tiles and one device, the rest on pull.
- One tile, two looks: flat for "can act"; pressed in, with an edge and the undo arrow, for
  "has acted". Never ink: ink beside it is a switch that is on.
- The words on a tile never change; the default ones fit one line, the long radiator
  wordings take two balanced lines.
- "Pause speakers" at home level too (the spec's example "Pause all speakers" wraps in the
  tablet's panel); "robot" is the one noun in tile, line and message.
- No colour on a tile; the model, the line under the name and the rows show the result.
- The failure message has no button: the switched tile is the way back.
- "Robot to dock" as the fourth wording.

## Not drawn

- Every command of an action failing (spec gap, visual spec 10.5).
- A switched tile while not connected (needs a shared state, visual spec 8).
- Zones (their feature draws them without actions).
- What the model shows; how the assistant triggers an action.
