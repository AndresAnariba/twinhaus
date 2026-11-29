# scenes: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/scenes/spec.md`, update of 2026-11-29) and the owner's
note on their lamp app (`delivery/Phase_1_Spec/notes/home-panel-update.md`). Visual spec:
`14-scenes-spec.md`.

## What the feature is for

One tap that sets the lamps of a room or a zone, and a radiator when wanted. A scene is made
on the house: the model shows it while it is set, and the real lamps change only when the
user tries or applies it.

## Decisions from the spec

- Scenes are kept in Home Assistant and shared by every phone of the home; the last save
  counts; only scenes made in the app are shown (R-1, R-34 to R-36).
- A scene belongs to one room or one zone, "Whole home" included (R-2).
- It holds every lamp of the place with on or off, colour and brightness, and a radiator's
  temperature only when wanted (R-3, R-4, R-21).
- Four ways to a new scene: the current lights, custom, the gallery, the assistant (R-5 to R-8).
- The model previews; a separate button tries the scene on the real lamps; leaving without
  saving asks and puts tried lamps back (R-9, R-10, R-25).
- A tile is a swatch of the scene's lights and its name; a tap applies; the one applied last
  is marked until a device of the scene changes (R-11, R-26, R-37).
- At home level: "Whole home" first, then each zone under its name; no room scenes (R-12).
- A failure reverts what failed and names it; the rest stays (R-15).
- Not connected: no applying; editing with the preview, saving disabled with a note (R-16, R-24).
- Not an administrator: apply only (R-33).
- Scenes are made and managed in Rooms and Zones only; no menu entry (R-17 to R-20, R-28).
- A name is required, at most 30 characters, one of a kind in its place (R-22).

## Design decisions added here

- The lamp app's idea, our look: flat bands in a round swatch on a quiet tile, a ring in ink
  for the one applied last. No picture, no blend, no glow.
- In a room's panel the scenes come before the lamps, without a title; four fit at rest.
- The editor is a house screen. At rest it shows the scene's name, "Save" and two lamps, and
  leaves the screen to the model.
- One lamp of a scene is set in the lamp's own panel; the colour field carries a pin for
  every other spot a lamp in colour has (lamps on one spot share a pin). Its close button is
  the one way back to the scene.
- The name is asked at the first save, in a sheet over the house.
- The gallery is five scenes on the "New scene" page: Bright, Relax, Read, Night light, Sunset.
- The list behind "Edit" opens scenes and applies nothing, so a tap never means two things.
- What can't be done stays visible, greyed, with the reason in readable ink.
- The words: "scene", "lamp", "room", "zone", "Home Assistant"; never "entity", "sync", "preset".

## Not drawn

- The assistant's chat and its undo (assistant).
- The room's page in Rooms and the zone's panel in Zones, which hold the same tiles (rooms, zones).
- A save or delete that Home Assistant refuses, a scene changed elsewhere while it is open
  (spec gaps, `14-scenes-spec.md`, 10.6).
