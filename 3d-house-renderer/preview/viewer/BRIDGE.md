# twinhaus viewer: JS bridge API (version 1.6)

The viewer is a self-contained web page (`viewer/index.html` + `viewer/viewer.js`, three.js
bundled, no network access). The host app loads it in a WebView and talks to it through
this bridge. All text and controls stay in the native UI; the viewer draws no text.

## Loading

```
viewer/index.html?manifest=../manifest.json
```

| Query parameter | Default | Meaning |
|---|---|---|
| `manifest` | `../manifest.json` | URL of the manifest, relative to `index.html`. Model paths are relative to the manifest |
| `background` | `#f4f1ec` | Hex color, or `transparent` to let the native UI show through |
| `nightBackground` | none | Hex color (write `#` as `%23`). The background turns into it as the daylight goes to 0. Without it the background stays as it is |
| `rotate` | `0` | `1` enables the camera gestures from the start: rotate, tilt and zoom (see [Gestures](#gestures)) |
| `autofocus` | `1` | `0`: tapping a room only emits `roomTapped`; the app calls `focusRoom` itself |
| `surroundings` | `grass` | `none`: no garden, only the plain background with the shadows on it |
| `weather` | `sunny` | A weather condition to start with (see [Sun, weather and garden](#sun-weather-and-garden)) |
| `wind` | `0` | Wind speed in km/h to start with |
| `lab` | `0` | `1`: the weather lab, a test panel over the viewer (`python tools/lab.py`). Development only |
| `demo` | `0` | `1`: standalone demo. Tapping a device switches it inside the viewer (a lamp on and off, a radiator heating, a speaker playing, the robot cleaning), tapping the background returns home |

The page must be served over `http(s)` or an app-asset scheme, because it uses `fetch`.
A plain `file://` URL does not work. On Android use `WebViewAssetLoader`; on iOS use a
`WKURLSchemeHandler`. Inside Jetpack Compose, give the Android `WebView` match-parent layout
parameters, or the page is laid out with zero height and stays blank.

## App to viewer

Call these on `window.twinhaus` (for example with `evaluateJavascript`), after the `ready` event.

| Call | Effect |
|---|---|
| `setDeviceState(deviceId, state)` | Merge a partial state into a device and update its look immediately. Returns `false` for an unknown id |
| `setDeviceStates({ deviceId: state, ... })` | Same, for many devices at once (initial sync) |
| `focusRoom(roomId)` | Smoothly move into the room: camera-facing walls fade, other rooms dim. `focusRoom(null)` returns to the home view |
| `resetCamera()` | Return to the default view: the default side, the default angle from above, not zoomed. Keeps the current room focus |
| `setView({ azimuth, elevation, zoom })` | Look from another side (`azimuth`, degrees), from another height (`elevation`: `0` is along the floor, `90` is straight above) or closer (`zoom`: `1` shows the whole house or room, larger is closer, up to `maxZoom`). Any value may be omitted |
| `setRotationEnabled(true \| false)` | Turn the camera gestures (rotate, tilt, zoom) on or off |
| `setBackground(color \| "transparent")` | Change the background |
| `setNightBackground(color \| null)` | The background at night: the page blends from the background to this color as the daylight goes to 0. `null` keeps one background |
| `setSun({ azimuth, elevation }, { animate })` | The real sun, as Home Assistant's `sun.sun` gives it: `azimuth` in compass degrees (0 = north, 90 = east), `elevation` in degrees above the horizon. Shadows fall away from it, and day, twilight and night follow its height (it calls `setDaylight` for you). `setSun(null)` returns to the house's own sun |
| `setWeather({ condition, windSpeed, windBearing, cloudCoverage, puddles, snowCover }, { animate })` | The weather, as a Home Assistant weather entity gives it: `condition` is its state, `windSpeed` in km/h, `windBearing` in compass degrees (where the wind comes from), `cloudCoverage` in percent. `puddles` and `snowCover` (0 to 1) say what lies on the ground. Every field may be missing; `setWeather(null)` is clear and calm |
| `setSurroundings("grass" \| "none")` | The garden around the house (default), or the plain background |
| `setOrientation(upBearing)` | Which compass bearing plan up points to, in degrees. Normally read from `manifest.site.upBearing`; a settings page can correct it with this call |
| `setDaylight(level, { animate })` | `1` = day (default), `0` = night, without a sun position: the sun keeps its place and fades. Lamps that are on stand out more the darker it is. The change fades over 0.6 s unless `animate` is `false`. `setSun` sets this by itself; call it directly only for a manual day/night switch |
| `setPadding({ top, right, bottom, left })` | Screen areas in CSS pixels that native UI covers (a bottom sheet, a top bar). The house or room is framed inside the remaining area |
| `getScreenPosition(deviceId)` | `{ x, y }`: where the device is on the canvas, in CSS pixels, or `null`. For native UI that points at a device |
| `getScreenPoint([x, y, z])` | `{ x, y }`: where a point of the model (glTF meters) is on the canvas, in CSS pixels |
| `getState()` | `{ focusedRoom, daylight, sun, upBearing, surroundings, weather, drops, windTrails, grassTufts, trees, background, frames, drawCalls, triangles, lampLights, shaderPrograms, hiddenDevices, animating, fadedWalls, azimuth, elevation, view, zoom, maxZoom, rooms, devices }` for debugging and tests. `sun`: `{ live, azimuth, elevation, direction, strength }`. `weather`: the condition and what is shown of it (`clouds`, `rain`, `snow`, `hail`, `fog`, `lightning`, `puddles`, `snowCover`, `windDirection`). `frames`: pictures drawn so far. `animating`: devices whose working animation runs. `fadedWalls`: walls, and the paint on them, that are see-through in the current view |
| `whenIdle()` | Promise that resolves when camera and fade animations have finished (used by tests) |

`deviceId` is the device `id` from `manifest.json`, not the Home Assistant entity ID.

### Device state

State objects are partial and merge with what the viewer already knows, so the app can
forward only what changed. Send the optimistic value first and the confirmed Home Assistant
state when it arrives.

| Device type | Fields | Visual |
|---|---|---|
| `light` | `on` (bool); `brightness` (0-255) or `brightnessPct` (0-100); one of `rgb` (`[r, g, b]`, 0-255), `color` (`"#rrggbb"`), `colorTempKelvin` | The lamp looks switched on: the emitter glows in exactly this color, scaled by brightness, and lights its surroundings with shadows. Up to 3 lit lamps cast shadows at once (those in the focused room first). Without a color the manifest's `emitter.defaultColor` is used |
| `climate` | `hvacAction` (`"heating"`, `"idle"`, `"off"`) | While heating the radiator glows faintly, thin wavy lines of heat rise from it and fade, and warm light lies on the floor in front of it |
| `media_player` | `state` (`"playing"`, `"paused"`, `"idle"`) | While playing, rings spread from the speaker and it swells very slightly on the beat |
| `vacuum` | `state` (`"cleaning"`, `"returning"`, `"docked"`) | While cleaning the robot drives out of its dock and works the floor in front of it, a little towards the middle of the room, on a soft pool of light. Any other state brings it back in |
| `switch` | `on` (bool) | Soft pulse while on |

Example:

```js
window.twinhaus.setDeviceState("floor_lamp", { on: true, brightness: 180, rgb: [255, 120, 60] });
```

## Viewer to app

Every event is delivered on all transports that exist:

| Transport | How to receive |
|---|---|
| Android WebView | `addJavascriptInterface(obj, "TwinhausNative")` with a `@JavascriptInterface fun postMessage(json: String)`. The argument is a JSON string `{ "event": "...", ...payload }` |
| iOS WKWebView | `userContentController.add(handler, name: "twinhaus")`. `message.body` is the object `{ event, ...payload }` |
| Browser / tests | Assign `window.twinhaus.onDeviceTapped = (payload) => ...`, or listen for the DOM event `twinhaus:<event>` (`event.detail` is the payload) |

| Event | Callback name | Payload |
|---|---|---|
| `ready` | `onReady` | `{ bridgeVersion, rooms: [{ id, name, haArea }], devices: [{ id, entityId, type, roomId }] }` |
| `deviceTapped` | `onDeviceTapped` | `{ deviceId, entityId, type, roomId }` |
| `roomTapped` | `onRoomTapped` | `{ roomId, wasFocused }`. `wasFocused` is true when the tapped room was already open |
| `backgroundTapped` | `onBackgroundTapped` | `{ focusedRoom }` |
| `cameraChanged` | `onCameraChanged` | `{ azimuth, elevation, zoom, view, isDefault, focusedRoom }`. Sent when a gesture ends and when a camera move comes to rest. `view` is `default`, `top` or `side` at exactly those angles, otherwise `free`. Use `isDefault` to show or hide the reset-camera button |
| `error` | `onError` | `{ message }`. Also sent when the phone takes the graphics context away; the picture comes back by itself when the context returns |

Tap rules:

- **Home view:** a tap selects the room under the finger (`roomTapped`). Devices are not tappable.
- **Room view:** a tap on a device of that room emits `deviceTapped`. A tap on another room
  emits `roomTapped` and moves there. A tap on the open room itself emits `roomTapped` with
  `wasFocused: true` and returns to the home view. A tap outside the house emits `backgroundTapped`.
- A tap up to 34 px beside a device still means the device, so a small lamp is easy to hit
  and a near miss does not leave the room.
- The viewer never changes device state on its own (except with `demo=1`). The app decides
  what a tap means, for example toggling a lamp, calls Home Assistant and reports the new
  state with `setDeviceState`.

## Lamps and ceiling devices

- **A lamp that is on lights the room, with baked light.** The build computes the light of
  every lamp once (`manifest.house.lampLight`): soft shadows and bounced light, kept inside
  the rooms. The viewer adds it in the lamp's color and brightness. Any number of lamps can
  be on; a lit lamp costs no more than an unlit one. Brightness and color changes fade over
  about 0.3 s.
- **A lamp without baked light** (a build without the bake, or a lamp that was moved since)
  gets its light at runtime from a fixed set of lights (at most 8, of which 2 cast shadows).
- **Devices are not lit by lamps.** A device looks the same whichever lamps are on.
- **A lit shade keeps the color of its material**, and shows a small bright core at every
  `glow_<n>` node of the device model.
- **Nothing of another room hides a device of the open room.** A wall that crosses the line
  from such a device to the camera is all but removed, also when it belongs to the next room.
  Furniture of another room that stands in that line turns into a faint ghost. A wall or a
  piece of furniture fades as a whole, with its trim, second finish and handles.
- **A faded wall takes no lamp light** and is half as visible at night, so it does not stand
  as a glowing pane in front of a lit room.
- **A ceiling device** (`mount: "ceiling"` in the manifest) is shown only while its room is
  open. In the home view a ceiling lamp that is on shows its light and shadows, not itself.

## Sun, weather and garden

The app passes on what Home Assistant knows; the viewer shows it. Nothing here needs the
location of the home: that stays in Home Assistant.

**The sun.** `setSun` takes the two attributes of the `sun.sun` entity. The viewer turns the
compass azimuth into a direction on the model with `manifest.site.upBearing` (the compass
bearing that plan up points to), so the light comes from the correct side of the real house.

- Shadows are live: they fall from where the sun stands, on the floors, the furniture and
  the garden. A wall that has faded out throws none.
- Day and night follow the height of the sun: full day above 4 degrees, night below -7
  degrees, a short twilight between. A low sun is warm and throws long shadows.
- The lightmap of the house holds the sky only (`manifest.house.sun` is present). A build
  from before schema 1.3 has a fixed sun in its lightmap: it gets day and night and the
  weather, but its shadows do not move. Rebuild it to get the live sun.
- Until the first `setSun` the viewer shows the sun of the house file (`manifest.house.sun`).

**The weather.** `condition` is one of the weather states of Home Assistant:

| Condition | Shown as |
|---|---|
| `sunny`, `clear-night` | Clear sky |
| `partlycloudy` | Cloud shadows drift over the garden and the house, with the wind |
| `cloudy`, `exceptional` | Closed cloud cover: soft, cooler light, hardly any shadows |
| `rainy`, `pouring` | Rain, splashes on the ground, puddles that fill |
| `snowy` | Snow falls and settles on the ground and the trees |
| `snowy-rainy` | Rain and snow together |
| `hail` | Hail |
| `fog` | Haze that thickens with the distance |
| `lightning`, `lightning-rainy` | Now and then a flash, with or without rain |
| `windy`, `windy-variant` | Wind of at least 40 km/h when the entity gives no speed |

- Wind bends the grass and the trees and sends light bands and white lines over the garden,
  stronger and faster with `windSpeed`. It slants the rain and carries the snow.
- `cloudCoverage`, when given, replaces the cloud cover of the condition.
- Rain and snow fall around the house, never into its rooms, and nothing is drawn in front
  of the rooms either.
- **What lies on the ground.** Puddles fill while it rains and stay for about a quarter of an
  hour after; snow stays for about twenty minutes. The viewer only remembers what it showed
  itself. An app that knows more (it rained this morning) sends `puddles` or `snowCover`,
  0 to 1; `null` hands the ground back to the viewer.
- An unknown condition is shown as cloudy and logged as a warning.
- The background takes a soft dusk tone in the twilight and turns greyer under clouds.

**The garden** is drawn in a soft, hand-painted look, on purpose: the realistic house stands
in a painted meadow with tufts of grass, flowers, leafy trees and round stones, in warm
sunlight with soft shadows. It reaches far enough to fill the screen of a phone or a tablet
and fades out softly. Trees throw their shadows on the meadow only, never into the rooms. A
tree that would hide the house turns see-through. `setSurroundings("none")` removes it.

**Cost.** Everything outdoors moves on a clock of 24 ticks a second. While nothing else
moves the viewer draws 24 pictures a second in wind, rain or snow, and none in calm, clear
weather; puddles that dry and snow that melts redraw every few seconds. Touching the view
draws at the full rate of the screen. The garden adds 8 draw calls and about 170 000
triangles, with no transparency to sort; switching the weather builds no shaders.

## Working animations

- They only say "this device is working". The viewer does not know where the real robot is
  or how loud a speaker plays.
- Each one fades in and out (about half a second; the robot takes a little over a second to
  drive out or back), and leaves the device exactly as it was.
- They are drawn a little in front of their device, towards the camera, so the wall or
  screen behind it does not cut through them. Things in front of the device still hide them.
- While any of them runs, the viewer draws every frame. With all devices at rest it draws
  only when something changes.
- Zoomed out, they are drawn larger, so they keep a readable size in the whole-house view.
- A robot vacuum model needs a node named `robot` for the driving. Without it the device
  gets the soft pulse of a switch.

## Gestures

Active with `rotate=1` or `setRotationEnabled(true)`.

| Gesture | Effect |
|---|---|
| One finger dragged sideways | Rotates around the vertical axis. The house keeps its size on screen while it turns |
| Two fingers dragged up or down | Tilts: up towards the view along the floor, down towards the view from straight above. The angle follows the fingers and stays where they stop |
| Pinch | Zooms towards the point between the fingers and moves the zoomed view with them. Never further out than the framing of the house or room; in until about 3 m fill the shorter side of the screen |
| Double tap while zoomed in | Returns to the framing, not zoomed |
| Mouse wheel (desktop) | Zooms towards the pointer |

- While zoomed in, a single tap acts after 0.3 s, because a second tap would mean "zoom back
  out". Not zoomed in, a tap acts at once.
- `focusRoom` and `resetCamera` end the zoom. `resetCamera` also undoes rotation and tilt.
- From an elevation of 70 degrees up no wall is faded: nothing stands in front of a room.

## Versions

| Version | Change |
|---|---|
| 1.6 | The live sun with shadows from the correct side (`setSun`, `setOrientation`, `manifest.site.upBearing`, `manifest.house.sun`), day and night from the height of the sun, the weather (`setWeather`: clouds, wind, rain, snow, hail, fog, lightning, puddles, snow cover), the garden (`setSurroundings`), `getScreenPoint`, the weather lab (`lab=1`). Faded walls throw no shadow |
| 1.5 | Working animations for radiators, speakers and the robot vacuum, fading in and out. `returning` brings the robot back. In the demo a tap switches every kind of device. Paint on a wall fades with its wall; walls and furniture of other rooms no longer hide a device of the open room; faded walls take no lamp light. `getState` reports `animating` and `fadedWalls` |
| 1.4 | Baked lamp light (`house.lampLight`), lamps fade on and off, `getScreenPosition`, a tap beside a device counts, the night has a cool tint |
| 1.3 | Day and night: `setDaylight` fades, `setNightBackground` and the `nightBackground` parameter. Ceiling devices are hidden outside their room. A fixed set of lamp lights; devices are no longer lit by lamps. Recovery from a lost graphics context |
| 1.2 | Tilt and zoom gestures, double tap. `setView` takes `zoom` and the full elevation range. `cameraChanged` and `getState` report elevation, zoom and view. The house is framed by its surrounding cylinder, so it keeps its size while rotating |
| 1.1 | `setView`. `roomTapped` carries `wasFocused`, and a tap on the open room returns to the home view |
| 1.0 | First version |

## Rendering notes for other engines

The viewer is one way to show the artifacts. `house.glb`, the device models and
`manifest.json` are engine-neutral:

- The house lightmap is a separate sRGB PNG (`manifest.house.lightmap`) that uses the UV set
  `texCoord` (TEXCOORD_1). It stores lighting without surface color: multiply the decoded
  linear texel by `intensity` and by the material's base color.
- `manifest.house.ground` names a plane that only carries the shadow of the house: multiply
  the background by `lightmap / light` (clamped at 1) instead of drawing it as a surface.
- With `manifest.house.sun` present the lightmap holds the sky only. Add the sun as a
  directional light with shadows: strength 2.3 times the cosine of the angle to the surface,
  divided by pi, in the units of the lightmap; color linear RGB (1.0, 0.93, 0.82). A compass
  bearing `b` is the floor direction `(sin(b - upBearing), 0, -cos(b - upBearing))`.
- The light of the lamps is in `manifest.house.lampLight.maps`: RGB PNGs that hold numbers,
  not colors (read them without color conversion), on the same UV set as the lightmap, one
  lamp per channel (`emitter.baked` of a device says which). Light of a lamp on a surface =
  `channel^2 * max * lamp color * brightness * emitter.intensity`, times the base color.
  The viewer limits softly what the surface sends back, and keeps its color:
  `sum * c * (1 - exp(-peak / c)) / peak`, with `peak` the largest channel of the sum times
  the largest channel of the base color, and `c` = 0.5. A white wall next to a lamp then
  ends up no brighter than the wood beside it. A wall that has faded to glass takes no lamp
  light.
- Device models are regular PBR glTF. The glowing part of a light is the node named in
  `emitter.node`.
