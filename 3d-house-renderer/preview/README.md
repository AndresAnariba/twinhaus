# preview/

The three.js viewer and the Playwright screenshot script used for visual QA.

| Path | Content |
|---|---|
| `viewer/index.html`, `viewer/src/` | Viewer source: `main.js` (scene, rooms, taps and gestures, API), `camera.js` (isometric camera, tilt, zoom), `devices.js` (device states, lamps, animations), `lamplight.js` (baked lamp light and the night tint in the house materials), `bridge.js` (events to the host app). Outdoors: `sky.js` (where the sun stands, daylight from its height), `outdoors.js` (the live sun and its shadows, the weather, the 24-per-second clock), `lawn.js` (the painted garden: meadow, grass, flowers, trees, stones), `precipitation.js` (rain, snow, hail, wind lines), `shaderkit.js` (shared shader parts), `lab.js` (the weather lab panel) |
| `viewer/BRIDGE.md` | The JavaScript bridge API between the viewer and the app |
| `viewer/ACCEPTANCE.md` | What the app needs from the viewer, as acceptance criteria for the next versions (bridge 1.7) |
| `build_viewer.mjs` | Bundles the viewer into one self-contained folder (`index.html` + `viewer.js`) with esbuild |
| `screenshot.mjs` | Serves an artifacts folder locally, drives the viewer and saves PNG screenshots |
| `gesture_check.mjs` | Drives the viewer with real multi-touch input and checks tap, rotate, tilt, pinch zoom and double tap |
| `lamp_check.mjs` | Switches lamps in many combinations and checks shaders, ceiling lamps, day and night, and a lost graphics context |
| `weather_check.mjs` | Checks the live sun, day and night, the weather effects and the garden |
| `lab.mjs` | Serves an artifacts folder and opens the viewer with the weather lab panel |
| `serve.mjs` | The local server all of these use (127.0.0.1 only) |
| `package.json`, `package-lock.json` | Pinned dependencies: three.js, esbuild, Playwright |

You normally do not run these directly. From `3d-house-renderer/`:

```
python tools/package.py      # bundles the viewer into artifacts/viewer/
python tools/preview.py      # takes the screenshots into artifacts/previews/
python tools/check_gestures.py   # checks the touch gestures
python tools/check_lamps.py      # checks lamps, day and night
python tools/check_weather.py    # checks the sun, the weather and the garden
python tools/lab.py              # opens the weather lab in your browser
```

The Python tools install the npm packages (`npm ci`) and Playwright's Chromium on first use.
`node_modules/` is git-ignored.

Direct use, if you need it:

```
node build_viewer.mjs --out <folder>
node screenshot.mjs --artifacts <folder> [--shots shots.json] [--width 1280] [--height 960]
node gesture_check.mjs --artifacts <folder> [--width 448] [--height 920]
```

A shots file is a JSON array. Every field except `name` is optional:

```json
[
  { "name": "home" },
  { "name": "room_a_evening", "focusRoom": "room_a", "daylight": 0.2, "states": { "lamp_a": { "on": true } } },
  { "name": "home_from_north", "azimuth": 180, "elevation": 35 },
  { "name": "floor_plan", "azimuth": 0, "elevation": 90 },
  { "name": "close_up", "zoom": 3 },
  { "name": "night", "daylight": 0, "nightBackground": "#1e2028", "states": { "lamp_a": { "on": true } } },
  { "name": "rain_at_dusk", "sun": { "azimuth": 265, "elevation": 3 }, "weather": { "condition": "rainy", "windSpeed": 15, "windBearing": 250 } },
  { "name": "no_garden", "surroundings": "none" }
]
```

`azimuth` and `elevation` (degrees) look at the house from another side; `elevation: 90` is a
top view, which shows the floor plan undistorted, and `elevation: 0` looks along the floor.
`zoom` moves closer. `daylight` 0 is night; `nightBackground` is the page color then. `sun`
sets the real sun in compass degrees and with it day and night; `weather` takes the fields
of `setWeather` (`BRIDGE.md`); `surroundings: "none"` removes the garden. Every
shot starts from the default view with all devices off, the house's own sun and clear, calm weather. `python tools/check_square.py <screenshots>`
measures in such images whether the rooms are right-angled.

The viewer source here is public code. What it displays (your artifacts) is private.
