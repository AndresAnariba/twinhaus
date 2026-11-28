# twinhaus viewer: JS bridge API (version 1.5)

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
| `setDaylight(level, { animate })` | `1` = the baked daylight (default), `0` = night. Lamps that are on stand out more the darker it is. The change fades over 0.6 s unless `animate` is `false`. The app can drive this from a day/night switch, the sun or the time of day |
| `setPadding({ top, right, bottom, left })` | Screen areas in CSS pixels that native UI covers (a bottom sheet, a top bar). The house or room is framed inside the remaining area |
| `getScreenPosition(deviceId)` | `{ x, y }`: where the device is on the canvas, in CSS pixels, or `null`. For native UI that points at a device |
| `getState()` | `{ focusedRoom, daylight, lampLights, shaderPrograms, hiddenDevices, animating, fadedWalls, azimuth, elevation, view, zoom, maxZoom, rooms, devices }` for debugging and tests. `animating`: devices whose working animation runs. `fadedWalls`: walls, and the paint on them, that are see-through in the current view |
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
- The light of the lamps is in `manifest.house.lampLight.maps`: RGB PNGs that hold numbers,
  not colors (read them without color conversion), on the same UV set as the lightmap, one
  lamp per channel (`emitter.baked` of a device says which). Light of a lamp on a surface =
  `channel^2 * max * lamp color * brightness * emitter.intensity`, times the base color.
  The viewer limits softly what the surface sends back, and keeps its color:
  `sum * c * (1 - exp(-peak / c)) / peak`, with `peak` the largest channel of the sum times
  the largest channel of the base color, and `c` = 0.62. A white wall next to a lamp then
  ends up no brighter than the wood beside it. A wall that has faded to glass takes no lamp
  light.
- Device models are regular PBR glTF. The glowing part of a light is the node named in
  `emitter.node`.
