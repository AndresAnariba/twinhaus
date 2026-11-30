# Viewer acceptance criteria: what the app needs (bridge 1.7)

What the twinhaus app needs from the three.js viewer, written as acceptance criteria for the
next viewer versions. Work on the viewer is checked against this file. `BRIDGE.md` says what
the viewer does today; this file says what it must do for the app, and how to check it.

- **Source:** the app's handover of 2026-11-30, written against `BRIDGE.md` 1.6. It lists
  everything the app uses, not only what is missing. Section 6 was added by the renderer
  side and is marked as such.
- **Requirement ids** such as `house-view R-2.6` are the app's approved specs:
  `TwinhausCmp/delivery/Phase_1_Spec/<feature>_Approved.md`. "Design 02" and the like are the
  app's design specs: `TwinhausCmp/claude-design/design/02-house-view-spec.md`, and so on.
- **Only the example home** (`examples/example-home/`) appears here and in the checks. "Room
  A", "lamp A" and the like are placeholders: the checks use real ids of the example home.
- **Numbering** follows the handover, so the app's plan can refer to it: capabilities C-1 to
  C-24 (section 2), notes A to H (section 2), requests 3.1 to 3.11 (section 3).

## How an item is accepted

1. Every criterion of the item holds. Tick its boxes in this file in the same change that
   implements it.
2. Where a check is named, it exists in `tools/` and passes on the example home. New checks
   follow `tools/check_lamps.py`: a Python tool that drives a Node script in `preview/`. A
   check loads the example home with the app's query string (section 4), waits for `ready`,
   makes the call, awaits `whenIdle()` and asserts. Criteria marked "by hand" are looked at
   on a phone and the result is written into the change.
3. `BRIDGE.md` documents every new call, event, query parameter and `getState` field, and
   everything this file asks to be confirmed or documented.
4. `ready.capabilities` names each new call (3.11), so the app can use it as soon as it lands.
5. The existing checks still pass: `smoke_test.py`, `check_gestures.py`, `check_lamps.py`.
6. The version runs on the owner's phone (section 6.1).

All new calls are on `window.twinhaus`, are made after `ready`, and report their state in
`getState()`, so the browser checks can read it.

## 1 Context

- The app is Compose Multiplatform. The viewer runs in an Android WebView
  (`WebViewAssetLoader`), loaded as `index.html?...`. The app sends calls through
  `evaluateJavascript` and gets events through `TwinhausNative.postMessage`.
- The viewer only reports taps. The app decides what each tap means, calls Home Assistant and
  sends device states back (first optimistic, then confirmed). The app loads with
  `autofocus=0` and calls `focusRoom` itself.
- All text and controls are native UI drawn over the view. The viewer draws no text, ever.
- First version: no weather, no grass, no garden, no sky and no drawn sun in 3D (daylight R-6,
  R-7; weather R-3).
- Day and night change gradually, with a short twilight. The app sends `setDaylight(level)`
  and computes the level from the sun's height with the viewer's curve
  (`smoothstep(-7, 4, elevation)`). The light keeps its direction all day: no `setSun`.

## 2 Capabilities the app uses

Status: **exists**, **exists, note** (works in 1.6; the note says how the app uses it or what
to confirm), **partial**, **missing**. The status is the app's reading of 1.6. Update it here
when an item is done.

| # | Capability | Needed by | 1.6 provides | Status |
|---|---|---|---|---|
| C-1 | Load the viewer and get `ready`; the loading plan fades into the model | house-view R-1.1, R-8.1 to R-8.3 | query parameters, `ready` | exists, note A |
| C-2 | Rooms and devices of the manifest | house-view R-16.1; rooms R-13.1; device-linking R-5.1, R-16; quick-actions R-17 | `ready.rooms`, `ready.devices`; the app reads `manifest.json` itself for polygons and camera | exists, note B |
| C-3 | Tap events (room, device, background, 34 px slack) | house-view R-2.1 to R-2.6, R-3.1, R-3.5, R-5, R-14; device-control R-19; device-linking R-22 | `roomTapped`, `deviceTapped`, `backgroundTapped` | exists, note C |
| C-4 | Home and room levels, back one level | house-view R-2.2, R-4.1 to R-4.3, R-17.1; rooms R-24.1 | `focusRoom(id \| null)` | exists |
| C-5 | Device level (close-up) | house-view R-3.3, R-3.4, R-4.3; device-linking R-9.1 | none (`setView` zoom is not a device framing) | **missing** (3.1) |
| C-6 | Gestures at every level, rotation always on | house-view R-6.1 to R-6.10, R-10.3 | `rotate=1`, built-in gestures | exists |
| C-7 | Reset button (shown after a hand move; goes home, default view) | house-view R-7.1 to R-7.3 | `cameraChanged.isDefault`, `resetCamera()`, `focusRoom(null)` | exists, note D |
| C-8 | Free area beside sheets and panels; rotation of the screen | house-view R-10.3, R-11; foundation design 9 | `setPadding` | **partial** (3.2) |
| C-9 | Device states: lamp on, brightness, rgb, kelvin; radiator heating; speaker playing; robot cleaning, returning, docked | device-control R-13 to R-18, R-23; rooms R-17.1; scenes R-9.1, R-14.1; quick-actions R-12 | `setDeviceState(s)` | exists, note E |
| C-10 | Optimistic, confirmed and reverted state; scene preview and restore | device-control R-13; ha-connection R-13.1; quick-actions R-12, R-13; scenes R-9, R-15, R-25.2; assistant R-14 | `setDeviceState(s)` sent twice; revert = send the old state | exists, note E |
| C-11 | Live lamp while a slider is dragged | device-control R-14.1 | `setDeviceState` (0.3 s fade) | exists, note F |
| C-12 | Daylight level, twilight, night from the first frame | daylight R-1.1 to R-1.3, R-3, R-8, R-9, R-10, R-12, R-15.1 | `setDaylight(level, {animate})`, after `ready` only | **partial** (3.3) |
| C-13 | Ground colour follows daylight, not the theme | daylight R-13, R-14 | `background`, `nightBackground`, `setBackground`, `setNightBackground` | exists, note G |
| C-14 | Several rooms marked, camera still (zone open, zone being made, vacuum picks) | house-view R-18.3; zones R-2.5, R-12.3; vacuum R-2.4, R-2.5; device-control R-11.1, R-11.2 | none | **missing** (3.4) |
| C-15 | "Pick rooms": whole house in view, room taps do not open rooms | device-control R-11.1 to R-11.6; vacuum R-2.1 to R-2.3; zones R-2.1 to R-2.4, R-2.6 | `autofocus=0`, `focusRoom(null)`, `roomTapped` | exists (marks: C-14) |
| C-16 | The whole house framed | the same as C-15; house-view R-2.5, R-7 | `focusRoom(null)`, `resetCamera()` | exists |
| C-17 | "This device" ring during linking | device-linking R-9.1, R-22; design 04 sections 3, 4, 10 | none (`getScreenPosition` only, no live camera) | **missing** (3.5) |
| C-18 | Placed markers: tap a spot, show, drag, remove, tap to open | device-linking R-17.1 to R-17.3, R-17.9, R-24 | none (`getScreenPoint` only; no tap point) | **missing** (3.6) |
| C-19 | The assistant moves the view to what it changed | assistant R-13.1 to R-13.4 | `focusRoom` for room and home; a device needs C-5 | **partial** (3.1) |
| C-20 | Model faded while not connected (`opacity-stale` 0.5, ground not faded) | ha-connection R-11.1; design 00 section 9, 05, 09 | none | **missing** (3.7) |
| C-21 | Reduced motion (system setting) | design 00 section 7 (all house screens) | none | **missing** (3.8) |
| C-22 | Errors: graphics failure, context loss and its return | house-view R-9.1 to R-9.4 | `error { message }` | **partial** (3.9) |
| C-23 | Surroundings `none`, no weather, no sun drawn | daylight R-6.1, R-7.1 to R-7.5; weather R-3.1 to R-3.4 | `surroundings=none`, defaults | exists, note H |
| C-24 | Performance on a mid-range phone; several house screens | all house screens | idle draws nothing; cost notes in 1.6 | **partial** (3.10) |

### Notes on capabilities that exist

**A. Ready and the loading plan (C-1).** The plan is the app's own drawing of
`rooms[].polygon` under the manifest camera. It must sit exactly where the model will appear
(design 02, open point 6).

- [ ] A1: `ready` means that the house and its device models are drawn, so the loading plan
  can fade straight into the model. `BRIDGE.md` says so.
- [ ] A2: The app calls `setPadding` before `ready` arrives, so the model appears on the plan.
  That works, or `BRIDGE.md` says it is not allowed.
- [ ] A3: The default framing is documented (`ready.view`, 3.11), or `BRIDGE.md` confirms that
  `getScreenPoint` right after `ready` matches the first frame.

**B. Devices without a room (C-2).** `ready.devices[].roomId` may be null. The app handles
that case. No change asked.

**C. Double tap in the open room (C-3).** House-view R-2.6: a double tap in the open room,
while not zoomed in, goes home. With 1.6 the first tap emits `roomTapped {wasFocused: true}`
and the app goes home; the second tap then lands at home level and would open a room. The
app handles this natively: it ignores a `roomTapped` within 0.3 s of a `wasFocused` tap.

- [ ] C1: A double tap in the open room while not zoomed in arrives as two plain taps.
  `BRIDGE.md` says so.

**D. Reset (C-7).** Reset at room or device level means `focusRoom(null)` and then
`resetCamera()`.

- [ ] D1: The two calls in a row give one smooth move, not two moves that fight each other.
  `BRIDGE.md` says so.

**E. Device states (C-9, C-10).** The app sends only its four kinds: `light`, `climate`
(`heating`, `idle`, `off`), `media_player` (`playing`, `paused`, `idle`) and `vacuum`
(`cleaning`, `returning`, `docked`). It maps Home Assistant's `paused`, `idle` and `error` of
a robot to `docked`, unless the viewer documents another look for them.

- [ ] E1: `BRIDGE.md` documents what happens when a lamp switches colour mode: whether
  `colorTempKelvin` after `rgb` clears `rgb`, or the app has to send `rgb: null`.
- [ ] E2: After a scene preview the app restores the real states by sending a full state for
  every device in the preview. A full state restores the device completely, whatever partial
  states came before. (A partial state is not enough, and the app does not rely on one.)

**F. Live lamp while a slider is dragged (C-11).** While a slider is dragged the app sends
about 30 updates a second.

- [ ] F1: Each update retargets the 0.3 s fade from where the lamp is, without queueing, so
  the lamp follows the finger.

**G. Ground colour (C-13).** The app sets `background=%23F4F1EC` and
`nightBackground=%231E2028`, the same in the light and the dark theme. It computes the
current ground colour from the daylight level, to match the status-bar veil and the ink of
native text.

- [ ] G1: `BRIDGE.md` documents the mix: in linear light, between the two colours, by the same
  level as `setDaylight`.

**H. Surroundings none, no weather, no sun drawn (C-23).** See section 4.

## 3 Requests for partial and missing items

Each request lists the behaviour, then the acceptance criteria. The points the handover left
to the owner were answered on 2026-11-30 and are marked "confirmed by the owner".

### 3.1 Device close-up: `focusDevice(deviceId | null, { animate })` (C-5, C-19)

Behaviour:

- The camera moves to the device's room (with walls fading as in `focusRoom`) and comes close
  to the device. The device stands in the middle of the free area that `setPadding` gives.
  The move takes about as long as `focusRoom`; its duration is reported in `ready` (3.11).
- The closest view is the viewer's choice and must not look coarse on a phone (house-view
  R-3.4). For example, the device's bounding sphere fills about 40 % of the shorter free
  side, capped by `maxZoom`.
- `focusDevice(null)` returns to the framing of the open room. `focusRoom(...)` and
  `resetCamera()` also end the close-up. A ceiling device is shown, because its room is open.
- The close-up becomes the framing of the level: a double tap while zoomed in returns to it
  (R-6.7), pinch out may go back to the room framing but not further (R-6.5), gestures work
  as at room level (R-6.9), taps follow the room-level rules (R-14). Both framing rules
  (R-6.7 and R-6.5) were confirmed by the owner on 2026-11-30.
- `cameraChanged` gains `focusedDevice`. `isDefault` is true at the close-up framing.
- The app will not fake this with `setView`: `setView` does not know where the device is.

Acceptance, `tools/check_focus_device.py`:

- [ ] 3.1-a: After `focusDevice(lampA)`, `getState().focusedDevice == lampA` and
  `focusedRoom` is lamp A's room.
- [ ] 3.1-b: With padding `{bottom: 300}`, `getScreenPosition(lampA)` lies within 10 % of the
  centre of the free area.
- [ ] 3.1-c: `zoom > 1` and `zoom <= maxZoom`.
- [ ] 3.1-d: After `focusDevice(null)`, `zoom == 1` and the room stays focused.
- [ ] 3.1-e: An unknown id returns `false` and leaves the state unchanged.
- [ ] 3.1-f: `focusRoom(...)` and `resetCamera()` end the close-up (`focusedDevice` is null).
- [ ] 3.1-g: `cameraChanged` carries `focusedDevice`, and `isDefault` is true at the close-up.
- [ ] 3.1-h: By hand, on a phone: the close-up does not look coarse.
- [ ] 3.1-i: At the close-up, a double tap while zoomed in returns to the close-up framing,
  and pinching out goes back to the room framing but not further.

### 3.2 Padding that animates, and re-framing on resize (C-8)

Behaviour:

- `setPadding(padding, { animate })`: with `animate` (the default) the framing moves over
  about 0.3 s, as the sheet changes height. Without it, the framing jumps. The app sends
  padding only when the sheet comes to rest, never every frame of a drag.
- When the WebView is resized (the screen turns), the viewer keeps the level, the focused
  room or device, azimuth, elevation and zoom, and frames them again for the new shape
  (house-view R-10.3).

Acceptance, `tools/check_padding.py`:

- [ ] 3.2-a: Focus Room A and change padding from `{bottom: 100}` to `{bottom: 400}`. Room
  A's centre (by `getScreenPoint`) moves up and ends centred in the free area.
- [ ] 3.2-b: With `{animate: false}` the framing jumps; without it, it moves over about 0.3 s.
- [ ] 3.2-c: Resize the page from 412x915 to 915x412: `focusedRoom`, `azimuth` and
  `elevation` are unchanged, and the room is centred again.
- [ ] 3.2-d: `BRIDGE.md` documents what a resize keeps.

### 3.3 Daylight from the first frame; no dusk tone (C-12)

Behaviour:

- New query parameter `daylight=<0..1>` (default 1). The first frame already uses this level,
  with the background mixed to match (daylight R-1.3 and R-15.1: "night from the start, not
  day first").
- Without `setSun` and `setWeather`, the background is exactly the mix of note G. 1.6 adds "a
  soft dusk tone in the twilight". The app cannot reproduce that tone natively, so it must be
  off unless the live sun is used. If it cannot be off, add `setDuskTone(false)`.

Acceptance, `tools/check_daylight_start.py`:

- [ ] 3.3-a: Loaded with `daylight=0`, the first drawn frame (`frames == 1`) has
  `daylight == 0`, and the background pixel equals `#1E2028`.
- [ ] 3.3-b: `setDaylight(0.5, {animate: false})` gives a background pixel at the documented
  mix (G1).
- [ ] 3.3-c: Without `setSun` and `setWeather` there is no dusk tone: in the twilight the
  background pixel is the mix of note G.

### 3.4 Mark several rooms, camera still: `setRoomMarks(roomIds, style)` (C-14, C-15)

Behaviour:

- `style = { ink: { day, night }, fill: { day, night } | null, outline: "union" | "each" }`.
  Colours are hex or `rgba()` and are mixed by the daylight level like the background.
- Zones use the ground ink (`#1E2028` by day, `#F4F1EC` at night, fill at 14 to 18 % alpha)
  with `outline: "union"`: rooms that touch form one shape, with no line on the walls they
  share (design 13, section 2). Vacuum picks use the app's `clean` tone as ink and fill.
- How the mark looks is up to the renderer: an outline on the floor drawn above near walls,
  the marked rooms lifted, or the others dimmed (design 02, open point 10). Rules: no text;
  readable by day and at night; not to be mistaken for lamp light; not hidden by the near
  walls.
- The camera never moves. Marks stay through `focusRoom` and gestures until
  `setRoomMarks([])`. They fade in and out over about 0.2 s. Marked rooms stay tappable
  (`roomTapped` as usual). Unknown ids are ignored and returned in a `false` result.
- The app cannot do this natively: it cannot know which parts of a floor are hidden by walls.

Acceptance, `tools/check_room_marks.py`:

- [ ] 3.4-a: At home level, mark two rooms that touch, with a union outline.
  `getState().roomMarks` lists both, and `azimuth`, `zoom` and `focusedRoom` are unchanged.
- [ ] 3.4-b: A pixel at the centre of each marked floor differs from the unmarked render, and a
  pixel of an unmarked room does not.
- [ ] 3.4-c: A tap on a marked room emits `roomTapped`.
- [ ] 3.4-d: Clearing the marks restores the unmarked pixels within 0.3 s.
- [ ] 3.4-e: Unknown ids are ignored and reported in a `false` result.
- [ ] 3.4-f: By hand, by day and at night: the marks are readable, not mistaken for lamp
  light, not hidden by near walls, and a union outline draws no line on shared walls.

### 3.5 Ring for "this device": `setDeviceRing(deviceId | null, { ink: { day, night } })` (C-17)

Behaviour:

- A circle drawn over the device's on-screen centre: 48 CSS px wide, a 2 px line, no fill. It
  follows the device through camera moves and gestures, on top of the model. Taps pass
  through it. Used at device level and during the linking steps, together with
  `focusDevice`.
- Natively possible only with a live camera stream (see 3.6). The viewer drawing it is
  preferred.

Acceptance, `tools/check_ring.py`:

- [ ] 3.5-a: After `setDeviceRing(lampA)`, the ring pixels are centred on
  `getScreenPosition(lampA)`, within 2 px.
- [ ] 3.5-b: They stay so after a scripted rotate gesture.
- [ ] 3.5-c: `setDeviceRing(null)` removes it.
- [ ] 3.5-d: An unknown id returns `false`. A tap on the ring reaches what is under it.

### 3.6 Placed markers (C-18)

Behaviour:

- `roomTapped` gains `point: [x, y, z]`: where the tap hit the model, in glTF metres (also on
  the open room). That is all the app needs for "tap the spot" (device-linking R-17.1).
- `setMarkers([{ id, point }], { ink: { day, night }, editable })` draws each marker as a disc
  24 CSS px wide, with a 12 px centre in the ground colour and a soft shadow, at the point,
  following the house. Markers are shown and tappable where devices are: at room level, in
  their room.
- `markerTapped { markerId, roomId }` (R-17.9). With `editable: true`, a one-finger drag that
  starts within 24 px of a marker moves it along the surfaces instead of rotating the house.
  On release the viewer emits `markerMoved { markerId, point }` (R-17.2). A marker is removed
  by calling `setMarkers` without it (R-17.3).
- Native alternative, not recommended: the app draws markers itself from `getScreenPoint`.
  That needs a `cameraMoving { matrix }` event every frame during moves, and native drawing
  lags a frame behind and ignores walls. If the renderer prefers it, it says so and adds
  that event instead.

Acceptance, `tools/check_markers.py`:

- [ ] 3.6-a: Open Room A and tap its floor centre. `roomTapped.point` is within 0.05 m of the
  floor centre, and `y` is the floor height.
- [ ] 3.6-b: After `setMarkers([{id: "m1", point}], {editable: true})`, a tap on it emits
  `markerTapped` with `"m1"`.
- [ ] 3.6-c: A scripted drag of 80 px emits `markerMoved` with a new point and leaves
  `azimuth` unchanged.
- [ ] 3.6-d: `setMarkers([])` removes the marker.

### 3.7 Model faded while not connected: `setModelOpacity(alpha, { animate })` (C-20)

Behaviour:

- The house, devices, lamp light, working animations and marks are drawn at `alpha` (0.5 =
  `opacity-stale`) over an unchanged background. Fades over about 0.2 s. `1` restores. Taps
  still work.
- Native alternative: `alpha` on the WebView. That fades the ground too, unless the
  background is `transparent` and the app paints the ground. Possible, but it costs an
  off-screen layer each frame. The viewer doing it is preferred.

Acceptance, `tools/check_opacity.py`:

- [ ] 3.7-a: After `setModelOpacity(0.5)`, a wall pixel moves halfway towards the background
  colour, and a background pixel is unchanged.
- [ ] 3.7-b: `setModelOpacity(1)` restores the wall pixel. Taps work while faded.

### 3.8 Reduced motion: query `reducedMotion=1` and `setReducedMotion(bool)` (C-21)

Behaviour:

- Camera changes (`focusRoom`, `focusDevice`, `resetCamera`, padding) do not fly. The new view
  cross-fades in over about 0.2 s. Gestures follow the finger as usual.
- Working animations become a still glow instead of moving rings, rising lines or a driving
  robot (confirmed by the owner on 2026-11-30).

Acceptance, `tools/check_reduced_motion.py`:

- [ ] 3.8-a: With `reducedMotion=1`, `focusRoom(A)` is idle within 0.3 s, and no intermediate
  frame shows a camera between the two views.
- [ ] 3.8-b: `setReducedMotion(true)` after `ready` has the same effect; `false` brings the
  moves back.
- [ ] 3.8-c: With reduced motion, a heating radiator, a playing speaker and a cleaning robot
  show a still glow, and `whenIdle()` resolves while they work.

### 3.9 Errors (C-22)

Behaviour:

- `error { message, code, fatal }`, with `code` one of `webgl-unavailable`, `manifest`,
  `model`, `context-lost`, `unknown`. Any failure before `ready` emits exactly one fatal
  `error`: the viewer never hangs silently.
- New event `contextRestored {}` when the picture is back after `context-lost`.
- Native side, nothing for the viewer: the WebView renderer crash (`onRenderProcessGone`) and
  the retry by reloading.

Acceptance, `tools/check_errors.py`:

- [ ] 3.9-a: A bad `manifest` URL gives `error {code: "manifest", fatal: true}` and no
  `ready`.
- [ ] 3.9-b: A forced `WEBGL_lose_context` gives `context-lost`, then `contextRestored`, and
  frames continue.
- [ ] 3.9-c: Every failure before `ready` emits exactly one fatal `error`.

### 3.10 Performance (C-24)

There is no budget in the app's specs. The owner confirmed these rules on 2026-11-30. Time
limits (start time, smoothness) follow once they have been measured on the owner's phone.

Behaviour:

- With the app's query string, nothing outdoors may run: zero frames while idle, and no 24 Hz
  clock. Device pixel ratio capped at 2.
- The app pauses the WebView (`onPause`) when the house is not on screen or the app is in the
  background. The viewer then draws nothing and resumes cleanly.

Acceptance, `tools/check_perf.py`:

- [ ] 3.10-a: With the app's query string, no frame is drawn while idle, and no 24 Hz clock
  runs.
- [ ] 3.10-b: It reports time to `ready`, draw calls and triangles for the example home, on a
  throttled browser profile.
- [ ] 3.10-c: The device pixel ratio is capped at 2.
- [ ] 3.10-d: `BRIDGE.md` confirms that a paused WebView draws nothing and resumes cleanly.
- [ ] 3.10-e: After the first measurements on the owner's phone, time limits for the start
  and for smoothness are proposed to the owner, and added here once approved.

### 3.11 What `ready` should add

`{ bridgeVersion, rooms, devices, view: { azimuth, elevation, zoom, maxZoom }, cameraMoveMs,
daylight, capabilities: [ "focusDevice", "setRoomMarks", ... ] }`. With `capabilities` the
app can use each new call as it lands. Without one, the app keeps its fallback (marks shown
as checks in the panel, no close-up).

- [ ] 3.11-a: `ready` carries every field above.
- [ ] 3.11-b: `capabilities` names exactly the new calls that are implemented.

## 4 What the viewer must not do in the first version, and the app's load string

- No weather, rain, snow, clouds, wind or puddles. No grass, garden or trees. No drawn sun or
  sky. No shadows that turn with the time of day. No text. No change of device state by
  itself.
- The app never calls `setSun`, `setWeather`, `setSurroundings("grass")`, `setOrientation` or
  the lab.
- The app loads (through `WebViewAssetLoader`):

  ```
  index.html?manifest=../manifest.json&rotate=1&autofocus=0&surroundings=none&weather=sunny&wind=0&demo=0&lab=0&background=%23F4F1EC&nightBackground=%231E2028
  ```

  plus, once 1.7 exists, `&daylight=<level>&reducedMotion=<0|1>`. This overrides the 1.6
  defaults `surroundings=grass`, `rotate=0` and `autofocus=1`.

Acceptance:

- [ ] 4-a: With this load string, `weather=sunny&wind=0` and `surroundings=none` draw no
  cloud shadow, no sky and no sun disc, and the light on the house does not move. The first
  version's house has the sun baked in and no `manifest.house.sun` (6.2); with a house that
  has one, the house's own sun stays fixed. `BRIDGE.md` says so.
- [ ] 4-b: Nothing on the list above appears while the app uses only the calls of section 2
  and section 3.

## 5 Version

All requests are additive, so the next version is **1.7**. It adds `focusDevice`, the padding
`animate` option, re-framing on resize, `daylight`, `reducedMotion`, `setRoomMarks`,
`setDeviceRing`, `roomTapped.point`, `setMarkers`, `markerTapped`, `markerMoved`,
`setModelOpacity`, `setReducedMotion`, error `code` and `fatal`, `contextRestored`, the
`ready` fields of 3.11, and the `getState` fields `focusedDevice`, `roomMarks`, `ring`,
`markers`, `modelOpacity`, `reducedMotion`.

- [ ] 5-a: The version table in `BRIDGE.md` has one line per item, so the app's plan can map
  each one to its task (house-view T13, device-linking T16, vacuum VL2, zones Z11).
- [ ] 5-b: The bridge version is 1.7 in `src/bridge.js` and `tools/package.py`.

The items can land one at a time; `ready.capabilities` (3.11) tells the app which are there.

## 6 Added by the renderer side

Not part of the app's handover. Points the renderer knows from its own work that bear on
accepting a version for the app. The owner confirmed all three on 2026-11-30.

### 6.1 A version is accepted on the owner's phone, not only in the browser

Viewer 1.6 passed every browser check and still failed on the owner's phone (Pixel 10,
PowerVR graphics): the app closed, or the view went blank. One of those failures also hit the
older viewer, on and off, with nothing changed. The investigation is in
`wiki/guides/viewer-crash-on-powervr-phone.md`.

- [ ] 6.1-a: With the owner's go-ahead, the version runs on the owner's phone with the app's
  load string: several starts, and some time drawing continuously (gestures, lamp fades). The
  previous version is started as often, in turns, so a failure can be pinned on the change.

### 6.2 The first version ships the house with the sun baked in

In 1.6 a manifest with `house.sun` makes the viewer draw the sun's shadows live, from a fixed
position when nothing calls `setSun`. That live shadow map is the first suspect for the blank
view on the owner's phone (H2a in the investigation). A house built with the sun baked into
its lightmap (no `house.sun` in the manifest) has no live shadow map for the sun.

The owner decided on 2026-11-30: the first version uses the house with the sun baked in, like
the house files from before 1.6. Since 1.6 the build always bakes the sky only
(`renderer/build_house.py`), so this needs a build option again.

- [ ] 6.2-a: `tools/build.py` can build a house with the sun baked into the lightmap, and
  its manifest has no `house.sun`. The option is in the renderer's README.
- [ ] 6.2-b: With such a house the viewer creates no live shadow map for the sun.
- [ ] 6.2-c: By hand: the house looks as lit as with the house files from before 1.6, by
  day and at night.

### 6.3 A context loss that does not come back

1.3 already recovers from a lost graphics context in the browser (`check_lamps.py` forces
one). On the owner's phone a context loss caused by the driver left the view blank, and the
picture did not come back. A forced `WEBGL_lose_context` in a desktop browser does not show
this, so 3.9-b alone does not cover it.

- [ ] 6.3-a: If the picture is not back within a few seconds after `context-lost`, the viewer
  emits `error {code: "context-lost", fatal: true}`, so the app handles it as its spec says
  (house-view R-9). The delay is documented in `BRIDGE.md`.
