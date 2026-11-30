---
name: build-viewer
description: Change, bundle and test the three.js viewer and its JS bridge (camera, home and room view, wall fading, dimming, device states, taps, rotation). Use for any work on preview/viewer/ or when the bridge API changes.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(python tools/*), Bash(node *)
---

# build-viewer

Run in `3d-house-renderer/`. Usually executed by the `viewer-builder` agent.

## Inputs
- Viewer source: `preview/viewer/src/` (`main.js`, `camera.js`, `devices.js`, `bridge.js`),
  `preview/viewer/index.html`.
- The contract: `preview/viewer/BRIDGE.md` and `spec/manifest.schema.json`.
- What the app needs, as acceptance criteria: `preview/viewer/ACCEPTANCE.md`.
- Built artifacts to display: `artifacts/` (real house) or the test house from
  `python tools/smoke_test.py`.

## Commands
```
python tools/package.py --no-changelog         # bundle into artifacts/viewer/ (runs npm ci on first use)
python tools/preview.py                        # standard screenshots
python tools/preview.py --shots shots.json     # specific states
python tools/preview.py --width 390 --height 844   # phone portrait
python tools/smoke_test.py                     # everything, on the procedural test house
```

A shots file is a JSON array:
```json
[{ "name": "evening", "focusRoom": "room_a", "daylight": 0.25,
   "states": { "floor_lamp": { "on": true, "brightness": 255, "colorTempKelvin": 2700 } } }]
```

Interactive check: serve `artifacts/` with a static server (for example
`python -m http.server 8000 --bind 127.0.0.1` inside `artifacts/`, and stop it afterwards)
and open `http://127.0.0.1:8000/viewer/index.html?demo=1&rotate=1`.

## Steps
1. Read the relevant part of the product vision and `BRIDGE.md` before changing behaviour.
2. Edit the source. Explicit named imports only; no new dependency without pinning it in
   `preview/package.json`.
3. Bundle and take screenshots. Read the screenshots.
4. Update `BRIDGE.md` in the same change when calls, events or state fields change. Bump the
   bridge version (`src/bridge.js` and `BRIDGE_VERSION` in `tools/package.py`) for breaking changes.
5. Run the smoke test.

## Outputs
- `artifacts/viewer/index.html`, `viewer.js`, `BRIDGE.md`; screenshots in `artifacts/previews/`.

## Done criteria
- The smoke test passes and the screenshot run reports no console errors.
- The behaviour matches the vision; `BRIDGE.md` matches the code.
- Work on an item of `ACCEPTANCE.md` meets its criteria, and its boxes are ticked there.
- No animation runs forever while nothing is active (`whenIdle()` resolves).
