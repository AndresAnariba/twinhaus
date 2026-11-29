# Proposal

## Why

The owner wants scenes: "set color and brightness per lamp, and a temperature when wanted",
belonging to one room or to a zone, previewed in the 3D model while editing. Scenes are
stored in the app; applying one sends the lamp colors, brightness and temperatures to Home
Assistant at that moment.

## What Changes

- Scene contents: lamp colour and brightness, and a radiator temperature when wanted.
- A scene belongs to one room or to a zone (several rooms); stored in the app.
- Creating a scene, "all four ways": custom (name it, set colour and brightness per lamp
  while the 3D model shows it), save the current lights, a ready-made gallery to pick and
  adapt, and from the assistant by describing it.
- Scene editing: the 3D model previews the scene; a separate button tries it on the real lamps.
- Applying: in each room's panel (a row of scene tiles) and at home level (whole-home and
  zone scenes).
- Managing: no separate Scenes entry; each room or zone manages its own scenes (edit,
  rename, delete) inside Rooms and Zones, "like the lamp app".
- The app-wide rules for failed commands, live feedback and a lost connection apply to
  applying a scene.

## Capabilities

### New Capabilities
- `scenes`: creating, previewing, applying and managing the scenes of a room or a zone.

### Modified Capabilities
- None.

## Impact

- Out of scope: the room panel and home level themselves (feature `house-view`), the Rooms
  and Zones pages and zone creation (features `rooms`, `zones`), the assistant's chat, its
  confirmation before deleting and its undo (feature `assistant`), keeping or deleting
  scenes when switching home or deleting all app data (features `ha-connection`,
  `settings`, already approved).
- Home Assistant: applying a scene made in the app is possible (app-design, "Can Home
  Assistant do this?").
