---
type: concept
title: Renderer architecture
description: How 3d-house-renderer turns house.json into artifacts: the build steps, the lighting model, the viewer, and the design choices behind them.
tags: [3d, renderer, blender, threejs, lightmap, viewer]
status: stable
sources:
  - resource: /decisions/0004-3d-pipeline.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-30T12:00:00Z'
---

# Renderer architecture

The implementation of the [3D pipeline decision](/decisions/0004-3d-pipeline.md), as built in
the renderer foundation phase. Authoritative details live next to the code:
`3d-house-renderer/spec/README.md` (schemas, coordinates, node names) and
`3d-house-renderer/preview/viewer/BRIDGE.md` (bridge API). Quality is judged against the
[vision checklist](/concepts/vision-checklist.md). What the app needs from the viewer next
(bridge 1.7: device close-up, room marks, markers, errors and more) is written as acceptance
criteria in `3d-house-renderer/preview/viewer/ACCEPTANCE.md`.

## Steps

| Step | Command (in `3d-house-renderer/`) | Result |
|---|---|---|
| Validate | `python tools/validate.py house` | Schema check plus reference checks (ids, openings that fit) |
| Build | `python tools/build.py` | `models/house.glb`, `models/house_lightmap.png`, `models/devices/*.glb`, `manifest.json` |
| Package | `python tools/package.py` | `viewer/` bundle, viewer entry in the manifest, changelog entry |
| Preview | `python tools/preview.py` | Screenshots of the viewer in `previews/` |
| Smoke test | `python tools/smoke_test.py` | All of the above on a procedural test house in a temp folder |

Blender runs headless and only through `tools/build.py`. The pure-Python package
`renderer/houselib` holds the geometry rules and is shared by the Blender scripts and the
tools, so the manifest and the model cannot disagree about names or positions.

## Geometry rules

- Walls are centerline polylines. Corners inside a polyline are mitred. A free end that lies
  on another wall is trimmed to that wall's face.
- Openings split a wall segment into pieces along its length; no boolean operations.
- **Walls are cut at build time** at `render.wallCutHeight` (about 1 m, per the
  [product vision](/concepts/product-vision.md)). The real height stays in `house.json`.
- Doors get a threshold strip that closes the floor under the wall. It sits 6 mm above the
  floor, because coplanar faces flicker and bake black.
- One node per wall segment, so the viewer can fade a single wall. Split a polyline with an
  extra point wherever another wall meets it: then each segment borders one room per side.
- **Wall finishes:** each side of a wall segment takes the finish of the room it faces
  (`wallFinish`, with `wallOverrides` for accent walls). A finish is a material or height
  bands (a wainscot). Painted shapes such as a scalloped band are thin `decor` panels.
- Opening types: `door`, `passage`, `window`, and `glass_door` for glazed terrace doors.
  Windows and glazed doors get a frame, doors a casing, and walls a skirting board on every
  side that faces a room.
- **Cut height per wall segment:** walls at the back of the default view stand at full height,
  walls in front are cut low, interior walls in between. This is what makes the model read
  as rooms you look into rather than boxes in a tray. The viewer fades a tall outer wall when
  the camera is rotated to its outside.
- **Ground shadow:** a single-face plane under the house is baked with everything else. The
  viewer multiplies the background by (baked light / light on open ground), clamped at 1, so
  open ground equals the background exactly and only the shadow shows.
- The default camera corner is per house (`render.camera`), chosen so the characteristic
  walls are visible.

## Lighting model

- One warm sun with a large angular size plus an even, slightly cool sky. Strengths are
  chosen so a sunlit surface is close to 1.0. Since schema 1.3 only the sky is baked; the sun
  is a live light in the viewer, with the same strength and color, so it can stand where the
  real sun stands ([day and night with the real sun](/concepts/day-night-lighting.md)).
- The bake stores **lighting only** (diffuse direct and indirect, no surface color) in one
  shared atlas, exported as an sRGB PNG next to `house.glb` and referenced from the manifest.
  The viewer multiplies it with the material color.
- A lamp that is on must look really on (owner requirement). Its shade shows exactly the
  chosen color scaled by brightness, and its light on the room is **baked per lamp**: the
  build renders each lamp alone, in the dark, into one channel of a few extra lightmaps. For
  these bakes the upper walls and a ceiling are put back, so the light bounces as in the real
  room and does not spill over the cut walls. The viewer adds each channel in the lamp's
  color and brightness. This gives soft shadows and bounced light, and on a phone a lit lamp
  costs a texture lookup instead of a light with shadow maps.
- Devices stand in the scene during all bakes, so they throw shadows. Devices themselves are
  lit by ambient light only, so a device looks the same whichever lamps are on.
- A lamp without baked light falls back to a fixed set of runtime lights (at most 8, of
  which 2 cast shadows).
- At night the baked daylight is dimmed and tinted cool, like moonlight.
- Right beside a lamp the baked light is far brighter than the screen can show. What the
  lit surface sends back runs softly into a ceiling and its color is kept, so a white wall
  next to a warm lamp is bright and warm, and no brighter than the wood beside it.
- A lit shade keeps the color of its material (bamboo glows amber, smoked glass grey) and
  shows a small bright core where the bulb is (`glow_<n>` nodes of the device model).
- Nothing of another room may hide a device of the open room: besides the room's own walls
  on the camera side, every wall that crosses the line from one of its devices to the camera
  fades, and furniture of another room in that line turns into a faint ghost. A wall or a
  piece of furniture fades as a whole, with its trim, second finish and handles.
- A faded wall takes no lamp light and is half as visible at night.
- A lamp model can mark where its light leaves it (`light_source`): the mouth of a deep
  reflector for a wide beam, deep in a cone for a narrow one. Without the mark the light is
  baked from the middle of the glowing part.
- Ceiling devices (`mount: "ceiling"`) are shown only while their room is open. They hang
  lower than in reality: at the real ceiling height a lamp appears to float beyond its room
  in the cutaway view.
- `setSun` passes the real sun to the viewer: shadows fall away from it, and day, twilight and
  night follow its height. `setDaylight(level)` remains for a manual switch. `setWeather` adds
  clouds, wind, rain, snow, fog and lightning, and around the house lies a garden drawn like a
  retro game. How and why: [day and night with the real sun](/concepts/day-night-lighting.md).
- A playing speaker, a heating radiator and a cleaning robot show a calm animation (sound rings; rising
  lines of heat; the robot leaves its dock). They fade in and out and only say "it is working".
- Paint on a wall (`decor`) fades together with its wall.
- A second bake pass (ambient occlusion) is multiplied into the lightmap: the contact shadows
  in corners and under furniture that make the model read as solid.
- Glossy and metallic house materials (kitchen fronts, glass, screens, chrome, ceramic)
  reflect a neutral studio environment in the viewer; matte ones do not, so the baked light
  is not doubled.
- Faces that receive no light at all are faces buried inside the model. They are filled with
  a neutral value, so they do not show up black when the wall in front of them fades.

Why a separate lightmap texture: glTF has no standard lightmap slot. A separate image plus
the second UV set works in three.js and is straightforward to support in other engines,
so the artifacts do not depend on the [display layer](/decisions/0005-3d-display-layer.md) the app uses.

## Viewer

- three.js, bundled into one classic script with no network access, so it can load from app
  assets in a WebView.
- Orthographic camera at azimuth 45 and elevation 35. It frames the cylinder around a bounding
  box (the house or a room), so the framing is the same from every side, and respects screen
  areas covered by native UI.
- Camera gestures: one finger rotates, two fingers tilt between the view along the floor and
  the top view, a pinch zooms inside the framing. Zoom and the position of the zoomed view
  are a layer on top of the framing: at zoom 1 the view is exactly the framing again.
- Room view: other rooms dim, and walls between the room and the camera fade out. The test is
  made at runtime, so it stays correct while rotating.
- Draws only while something changes, to save battery.
- The viewer never changes device state by itself. It reports taps; the app decides, calls
  Home Assistant and reports the state back.

## Known limits

- The shadow of a wall stays on the floor after the wall has faded, because it is baked.
- Lamp light is baked from fixed positions: moving a lamp needs a full build.
- A lamp map stores one number per lamp, so colored light reflected from colored walls is
  not tinted by them.
- Warm color temperatures look more orange than a real warm-white bulb; the Kelvin to color
  conversion needs tuning against the real lamps.
- Surfaces get procedural patterns by material name (parquet, planks, tiles, wood panels,
  cork, wainscot), tinted with the palette color and embedded in `house.glb`. Furniture is
  built from parts with their own materials (fronts, handles, legs, worktops).
- Decor panels do not yet fade together with the wall they are painted on.

## Open questions for the owner

- Wall cut height: 1.0 m is the default. Windows with a sill above the cut are not visible.
- Whether the room view should show walls at full height.
