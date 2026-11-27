---
name: add-device
description: Add one smart device to the house - model it after the owner's photos (if no model exists yet), place it in house.json with its Home Assistant entity ID, and verify it in the viewer in off and on state. Use for each lamp, radiator, speaker or the vacuum.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(python tools/*)
---

# add-device

Run in `3d-house-renderer/`. Usually executed by the `device-modeler` agent. One device at a
time, as the vision asks ("lamp by lamp").

## Inputs
- Photos of the device in `references/rooms/<room>/` (a close-up and one showing it in the room).
- Its description in `wiki/private/reference-analysis.md` and its entry in `wiki/private/smart-home.md`.
- The Home Assistant `entityId` (ask the owner if it is not recorded; a placeholder such as
  `light.todo_<id>` is acceptable until Home Assistant runs, and must be listed as open).

## Steps
1. **Model.** Check `renderer/twinhaus_blender/devices/` for a model of the same real device.
   If none fits, write `devices/<model>.py` and register it in `devices/__init__.py`,
   following the conventions in that file (origin, facing -Y, `emitter` mesh for lights).
2. **Place.** Add the entry to `devices` in `model/house.json`:

```json
{
  "id": "example_lamp",
  "entityId": "light.example_lamp",
  "type": "light",
  "roomId": "room_a",
  "model": "lamp_floor",
  "position": [4.1, 3.3, 0],
  "rotation": 0,
  "emitter": { "range": 3.5, "intensity": 1.0, "defaultColor": "#ffd9a8" },
  "provenance": { "source": "photo", "confidence": "medium", "note": "position estimated from photo" }
}
```
   Types: `light`, `climate`, `media_player`, `vacuum`, `switch`, `sensor`, `cover`.
   `position[2]` is the height of the model origin above the floor (a speaker on a shelf).
   A ceiling lamp gets `"mount": "ceiling"`: its model hangs from the origin, and the viewer
   shows it only while its room is open (its light shows always). Hang it lower than in
   reality, with the shade at about 1.3 to 1.5 m: at the real ceiling height it appears to
   float beyond its room in the cutaway view.
3. **Build and look.**

```
python tools/validate.py house
python tools/build.py                  # or: python tools/build.py --devices-only, when only devices changed
python tools/package.py --no-changelog
python tools/preview.py
```
4. **Compare** the room screenshots with the photos, off and on. For lights also take an
   evening shot (`"daylight": 0.25` in a shots file): light pool and shadows must fall
   plausibly, and the emitter must show the chosen color.
5. Record the device (model name, position source, open questions) in `wiki/private/smart-home.md`.

## Outputs
- A new or reused device builder, the `house.json` entry, `artifacts/models/devices/<model>.glb`,
  the device in `manifest.json`, screenshots.

## Done criteria
- The device is where it is in reality, at the right size, and recognizable next to its photo.
- It reacts to state in the screenshots (glow, light and shadows; or its animation).
- The manifest validates; tracked files contain only generic model code.
