---
name: add-furniture
description: Add an essential piece of furniture to a room (sofa, bed, dining table, kitchen counter, wardrobe and similar) - place it in house.json and, if the type has no builder yet, write one. Use only for furniture that makes a room recognizable.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(python tools/*)
---

# add-furniture

Run in `3d-house-renderer/`. Usually executed by the `model-builder` agent.

**Scope check first (product vision):** essentials only. Sofa, bed, dining table, kitchen
counters, wardrobes and similar: yes. Chairs, decoration, books, plants, small objects: no.
If in doubt, leave it out or ask the owner.

## Inputs
- Photos of the room in `references/rooms/<room>/` and the furniture table in
  `wiki/private/reference-analysis.md`.
- Tape measurements from the owner when available (preferred over estimates).

## Steps
1. **Builder.** Existing types are the keys of `BUILDERS` in
   `renderer/twinhaus_blender/furniture.py`. An unknown type falls back to a plain box.
   For a new type, add `build_<type>(item)` there, register it in `BUILDERS` and
   `DEFAULT_MATERIAL`, and list it in the README. Conventions: built around the origin,
   footprint centered, standing on z = 0, front facing -Y, driven by `item["size"]`, a few
   bevelled boxes, one mesh. Develop new builders on the test house first
   (`python tools/smoke_test.py --fast`).
2. **Place.** Add the entry to `furniture` in `model/house.json`:

```json
{
  "id": "sofa",
  "type": "sofa",
  "roomId": "room_a",
  "position": [2.6, 3.25, 0],
  "rotation": 0,
  "size": [2.1, 0.9, 0.78],
  "color": "#c9b8a3",
  "provenance": { "source": "photo", "confidence": "medium", "note": "size estimated, ask for width" }
}
```
   `position` is the center of the footprint; `size` is width (local X), depth (local Y),
   height; `rotation` is degrees CCW, with the front facing -Y at 0. Keep a few centimeters
   of clearance to walls so faces are not coplanar.
3. **Build and look.**

```
python tools/validate.py house
python tools/build.py
python tools/package.py --no-changelog
python tools/preview.py
```
4. **Compare** with the room photos: position, size relative to the room, color.

## Outputs
- The `house.json` entry, possibly a new builder, a rebuilt `house.glb` with the node
  `furniture_<id>`, screenshots.

## Done criteria
- The piece is recognizable, sits correctly in the room, does not intersect walls or other pieces.
- Estimated sizes are marked low or medium confidence and listed as questions.
- A new builder works on the test house and is documented.
