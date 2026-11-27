---
name: render-preview
description: Render preview images of the current build - a Cycles still from Blender and screenshots of the three.js viewer (home view, each room, lights on, custom states) - and look at them. Use after every build and whenever someone asks how the house looks.
allowed-tools: Bash(python tools/*), Read, Write, Glob
---

# render-preview

Run in `3d-house-renderer/`. Previews of the real house are private: they stay in
`artifacts/previews/` (git-ignored) and are never copied into a tracked folder.

## Inputs
- A finished build in `artifacts/` (`manifest.json`, `models/`). Run `build-house` first.

## Commands
```
python tools/build.py --preview                # Blender: previews/blender_home.png (rebuilds)
python tools/package.py --no-changelog         # the viewer bundle must match the current source
python tools/preview.py                        # viewer_home, viewer_home_lights_on, viewer_room_<id>, ..._lights_on
python tools/preview.py --shots shots.json     # custom states
python tools/preview.py --width 390 --height 844   # phone portrait
```

Custom shots (JSON array), for example an evening scene and active devices:
```json
[
  { "name": "evening_room_a", "focusRoom": "room_a", "daylight": 0.25,
    "states": { "floor_lamp": { "on": true, "brightness": 255, "colorTempKelvin": 2700 } } },
  { "name": "home_active", "focusRoom": null,
    "states": { "radiator": { "hvacAction": "heating" }, "speaker": { "state": "playing" } } }
]
```
Device ids are the `id` values in `manifest.json`. State fields are documented in
`preview/viewer/BRIDGE.md`. Keep shots files outside tracked folders (a temp folder or
`artifacts/`), because they contain real device ids.

## Steps
1. Make sure the build is current (rebuild if `house.json` is newer than `artifacts/manifest.json`).
2. Package, then take the standard screenshots.
3. **Read every PNG.** Describe what you see and what is wrong; do not report success from
   file names alone.
4. Show the owner the relevant images when they are following along.

## Outputs
- PNGs in `artifacts/previews/`.

## Done criteria
- Home view and every room have a current screenshot, and each was looked at.
- Defects are listed with the image they are visible in.
