# zones: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/zones/spec.md`, update of 2026-11-29). Visual spec:
`13-zones-spec.md`.

## What the feature is for

Rooms that are used together, under one name: "like a room but more than one room". A zone
has scenes of its own, applied with one tap, and shows the devices of its rooms. It is made
on the house itself, by tapping its rooms.

## Decisions from the spec

- Menu > Zones lists "Whole home" first, then the created zones in the order made (R-1).
- A zone is made from the "+": tap its rooms in the 3D house, name it, save. A tap adds a
  room, a second tap removes it, the room is not opened, tapped rooms are highlighted (R-2).
- It needs a name and at least two rooms; until then saving is disabled (R-3, R-8). A name
  another zone or a room has is refused with a short message (R-9).
- A room can be in several zones (R-4).
- "Whole home" is built in: always there, every room, never edited or deleted (R-5).
- A created zone can be renamed, its rooms changed with the same flow, and deleted; deleting
  asks first and takes the zone's scenes with it; the rooms stay (R-6, R-11).
- Leaving with unsaved changes asks first (R-10).
- A zone shows its own scenes and its rooms' devices with their states, controllable as in
  Rooms; its rooms are highlighted in the house (R-7, R-12).
- Zones are kept in Home Assistant and shared by every phone of the house; the last save
  counts (R-16, R-19). Not connected: shown from the phone's copy; creating, editing and
  deleting are disabled with a short note (R-14).
- A room that goes with no area can't be in a zone, with a note why; rooms that share an
  area are added and removed together (R-17).
- Not an administrator: zones are seen and used; creating, editing and deleting are
  disabled with a note (R-18).

## Design decisions added here

- A zone is shown on the house, not on a page: the house with its rooms marked, the panel
  with its scenes first. It is the same panel the home panel opens for a zone.
- The sheet at rest shows the zone's first two scenes, so the lamp app's habit works: open
  the zone, tap a scene.
- The mark of a zone is the ink of the ground, never a colour: colour stays the state of
  the home.
- In the list a zone carries a small plan with its rooms in ink as one shape.
- While a zone is made the rooms are also a list of choice rows under the form.
- One line under the name field carries help, error and note; "Save zone" never moves.
- What can't be done stays visible, greyed, with the reason in readable ink.
- The words: "zone", "room", "area", "Home Assistant"; never "label", "entity", "sync".

## Not drawn

- The scene editor, the list behind "Edit", a failed scene (scenes).
- Zones as entries of the home panel (house-view R-15, R-19, R-20).
- The device panels by kind (device-control).
- A save or delete that Home Assistant refuses, and a zone left with fewer than two rooms
  (spec gaps, `13-zones-spec.md`, 8.6 and 8.7).
