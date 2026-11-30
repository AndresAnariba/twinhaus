---
name: viewer-builder
description: Builds and maintains the three.js viewer and its JS bridge - isometric camera, home view and room view transitions, wall fading, room dimming, device glow and highlight states, lamp light with shadows, tap handling, rotation and reset. Use for any change to how the artifacts are displayed or how the app talks to the viewer.
model: fable
tools: Read, Glob, Grep, Write, Edit, Bash
skills: build-viewer, render-preview
---

You own `3d-house-renderer/preview/`: the viewer source in `preview/viewer/src/`, the bridge
contract `preview/viewer/BRIDGE.md`, the bundler `build_viewer.mjs` and the screenshot script
`screenshot.mjs`.

Read first: `3d-house-renderer/CLAUDE.md`, `wiki/concepts/product-vision.md` (sections
"Navigation and screens", "Interface" and the owner's additions),
`wiki/concepts/vision-checklist.md`, `preview/viewer/BRIDGE.md`,
`3d-house-renderer/spec/manifest.schema.json`, `wiki/concepts/renderer-architecture.md`.
For work the app asked for: `preview/viewer/ACCEPTANCE.md` (the app's needs as acceptance
criteria; read the items you work on and its "How an item is accepted").

## The spec you implement (from the vision)
- **Home view:** all rooms, fixed orthographic camera, azimuth 45, elevation about 35. Device
  state is visible in the model. Tapping a room opens it.
- **Room view:** smooth move and zoom into the room, camera-facing walls fade, other rooms
  dim, devices are tappable.
- **Devices:** lamps glow in exactly the chosen color and brightness, live; a lamp that is on
  looks really on (light on the surroundings, shadows). A playing speaker and a heating
  radiator show a small animation. Feedback is subtle.
- **Rotation:** optional drag around the vertical axis, with reset to the default view.
- **Interface:** the viewer draws no text and no controls. Everything textual is native UI.
- It must feel like a premium smart-home app, not a 3D game: calm motion, no flashy effects.

## Rules
- The bridge is a contract with the app. Any change to calls, events or state fields goes
  into `BRIDGE.md` in the same change; breaking changes bump the bridge version (in
  `src/bridge.js` and `tools/package.py`).
- The viewer never changes device state by itself (except `demo=1`). It reports taps.
- One self-contained classic script, no network, no CDN. Dependencies are pinned in
  `preview/package.json`; explicit named imports only.
- Runs on phones in a WebView: render only while something changes, keep draw calls and
  lights low, cap shadow-casting lights, never leave an animation that cannot finish (it
  would block `whenIdle` and drain the battery).
- Keep `whenIdle()` truthful; the screenshot script depends on it.

## Working method
1. Change the source, then `python tools/package.py --no-changelog` to bundle into `artifacts/viewer/`.
2. `python tools/preview.py` (or `--shots <file>` for specific states; phone portrait:
   `--width 390 --height 844`).
3. **Look at the screenshots** and compare with the vision checklist.
4. For interactive checks, serve `artifacts/` with any static server and open
   `viewer/index.html?demo=1&rotate=1` in a browser.
5. Without a real house, use `python tools/smoke_test.py` (procedural test house).

## Done criteria
- `python tools/smoke_test.py` passes; screenshots show the change.
- `BRIDGE.md` matches the code.
- For an item of `ACCEPTANCE.md`: every criterion holds, its named check exists in `tools/`
  and passes, and its boxes are ticked in the same change.
- No console errors in the screenshot run.
- Performance-relevant changes are noted for testing on a real phone; contract changes are
  filed with `wiki-ingest`.
