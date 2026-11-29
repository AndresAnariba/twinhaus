# rooms: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/rooms/spec.md`). Visual spec: `06-rooms-spec.md`.

## What the feature is for

The home as a list, for when the list is quicker than the model: every room, what is on in
it, its scenes and its devices, all controllable. It is second to the 3D house and one tap
away from it.

## Decisions from the spec

- Rooms lists the rooms of the 3D model, alphabetical, under their Home Assistant names; a
  room with no area keeps the model's name (R-1, R-11, R-13, R-14).
- A room shows its devices with the same summary and control as the room panel; changes show
  at once, are confirmed by Home Assistant, and a failure goes back with a short message
  (R-2 to R-4, R-15).
- A tap on a device opens the same controls as the room panel, on top of Rooms (R-16). The
  model follows every change (R-17).
- A device added later in Home Assistant appears under "Not in the model yet" and can be
  controlled (R-5).
- A room shows its own scenes only; a tap applies one; scenes are added, edited, renamed and
  deleted from here (R-6, R-7, R-18, R-19).
- "Show in the house" opens Home at the room's level (R-24).
- An administrator can rename a room, which renames the area in Home Assistant; an empty
  name and a name another area has are refused; two rooms on one area are both renamed and
  the screen says so first; a failure keeps the old name (R-8, R-10, R-21, R-22).
- Not an administrator: renaming is disabled with the reason (R-9).
- Unavailable device: "Unreachable", control disabled (R-23).
- Empty: "No devices in this room yet", "No scenes yet" next to adding a scene (R-20).
- Not connected: the banner, last known states greyed, controls and renaming disabled (R-12, R-25).
- No one-tap actions, no switch for all lamps and no automations list in the first version (OQ-12).
- Spec update 2026-11-29: a lamp is shown in its current colour, as in the room panel
  (R-15.2), and the room's head is tinted with the light of its lamps that are on; with none
  on it keeps its normal look (R-26). Scenes are kept in Home Assistant and shared by every
  phone of the home (scenes R-1); their tiles show the scene's lights as a swatch.

## Design decisions added here

- A room in the list carries a small plan of the home with that room in ink, so a name has a
  place. A light dot stands there only when a lamp is on, in that lamp's light.
- The rename page names the room in its headline, and "Save name" never moves.
- A room's page: "Show in the house" first, then scenes as tiles, then devices, "Rename" last.
- Scenes are applied from tiles; managing them is behind one "Edit", so a tap never means two things.
- What can't be done is not hidden: "Rename" stays, greyed, with the reason in readable ink.
- A failed rename is a notice under the field, not an error on it: the name was not wrong.
- On a tablet the list stays beside the open room.
- The words: "room", "area", "the model", "Home Assistant"; never "entity", "registry", "sync".

## Not drawn

- The device panels by kind and the two-line summary of a playing speaker (device-control).
- The scene editor, the gallery and the list behind "Edit" (scenes).
- A switch while its command waits for Home Assistant, and the keyboard.
