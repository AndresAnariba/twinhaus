# 02 house-view: home, room and device level, loading, 3D error

Boards: `hv-*` (33, `house-view.jsx`): home 10, zone 4, room 7, device 3, loading 5, error 3, menu 1.
Requirement ids: R-1 to R-21 of `house-view` (R-2.3 to R-2.6, R-3.4, R-3.5, R-4.3 to R-4.5,
R-6.2, R-6.3, R-6.5 to R-6.10 are gestures and camera moves with nothing still to draw; they
are in the Interactions lines).
New tokens: `on-light`, `on-light-fill` (shared, `00-foundation-spec.md`, section 8, "Light as a surface").
New components: shared `LampTile`, `TH.light`, `PanelHead light` (same section), and `Place`
(a room or a zone in the home panel, shared since 2026-11-29). Local: `ZonePanel`, `Highlight` (section 9).
Status: drawn 2026-11-29; design review round 1 worked in. Spec update 2026-11-29 (home
panel, R-15 to R-20, R-11.4): sections 2, 2a and 3 redrawn, 9 boards added, no id changed;
design review round 3 worked in, all 7 findings (point 14). Spec update 2026-11-29 (R-11.5,
R-21): no weather page in the home sheet, the weather text opens the next 24 hours (section
2b, point 15), no id changed. Spec update 2026-11-30 (R-11.6, R-20, R-21.2 to R-21.7): rooms
first and the zones at the bottom; the weather text top left over the house on a tablet too,
out of the panel's head; hidden with a zone open (point 16), no id changed; waits for the owner.

Sections: 1 Frame at every level, 2 Home level, 2a A zone open in the home panel, 2b The
weather text, 3 Room
level, 4 Device level, 5 Phone and tablet, both ways, 6 Loading animation (with its motion),
7 The 3D house can't be shown, 8 Motion, 9 Local compositions and gaps, 10 Raw values,
11 Decisions and open points.

## 1 Frame at every level

The frame is the foundation's (`00-foundation-spec.md`, section 9). What this feature fixes:

- Top left: the menu button, at the same place at home, room and device level (R-13.1 to R-13.3).
- Top right: the reset-camera button, by one rule at every level: it is there only while
  the user has moved the camera by hand (a rotation, a tilt or a zoom) and the view differs
  from that level's own framing. A tap leads to home level in the default view (R-7.1 to
  R-7.3). At rest no level shows it, so at room and device level the close button is the
  one way out that is drawn (decision 5).
- The status bar is the system's. Its ink follows the house (`on-canvas`), not the theme.
  At device level, and whenever the user zooms in, the model runs under it; this was looked
  at on `hv-device-rest`, `-night` and `-tablet`. If the clock does not read on the phone,
  the viewer's top padding grows by the real inset of the status bar; no token changes.
- The mic rides on the edge of the sheet, `space-4` above it, right; on a tablet it stands
  at the bottom right of the model's area. Assistant off: no mic, and nothing takes its
  place (R-12.1 to R-12.4, `hv-home-micoff`).
- The panel names the level: "Home", the room's name, the device's name. At room and device
  level its head carries a close button (`IconButton` close, `fill`), which leaves that
  level: device to room, room to home (R-4.1, R-4.2). The system's back does the same.
- The app draws no text and no control on the model; the 3D view fills the window and runs on
  under the buttons, the sheet and the panel. The app gives the free area with `setPadding`.

## 2 Home level (`hv-home-*`)

| Board | What is shown | Scenario |
|---|---|---|
| `hv-home-rest`, `-night` | the whole house in the default view, weather as text on the ground top left with its chevron (section 2b), sheet at rest with "Home" and the whole-house actions, mic, no reset button | R-1.1, R-1.2, R-5.3, R-11.4, R-12.1, R-13.1, R-21.1, R-21.2 |
| `hv-home-pulled` | the sheet pulled up: under the actions the rooms, then the zones at the bottom, and nothing after them: no weather page; no lamp is on, every entry is grey | R-11.4, R-11.5, R-15.1, R-16.1, R-17.1, R-19.1, R-19.4, R-20 |
| `hv-home-pulled-night` | the same with lamps on: an entry lies on the light of its lamps, a room's switch is on | R-15.1, R-15.2, R-16.1, R-19.2, R-19.3, R-20 |
| `hv-home-nozones-night` | no zone made: no "Zones" group, the rooms only | R-15.3, R-16.1, R-20.3 |
| `hv-home-offline-night` | not connected, pulled up: grey entries, disabled switches and actions, the banner | R-15.1, R-16.1, ha-connection R-11 |
| `hv-home-rest-tablet`, `-night-tablet` | the weather text on the ground top left, as on a phone (section 2b); the panel beside the model: head without weather, actions, rooms, zones, all in view | R-21.1, R-21.3, R-11.3, R-11.6, R-15.1, R-16.1, R-19, R-20 |
| `hv-home-zoomed` | pinched in: the model runs under the buttons and the sheet, the reset button is there; the weather has left, because text never stands on the model (it is back with the default framing, cross-fade in `dur-state`). The button looks and stands the same at room and device level | R-6.1, R-6.4, R-7.1, R-7.2, R-7.3 |
| `hv-home-micoff` | assistant off | R-12.4 |

The home panel (R-15 to R-20; "something similar" to the lamp app's home, in our look). On a
phone it is the bottom sheet (R-11.4): at rest the head and the four actions, as before;
pulled up, and always on a tablet, the places follow, rooms first and the zones at the
bottom (R-20.1):

- "Rooms" (`SectionTitle`), then every room of the model, A to Z (R-16.1, R-20.3), as `Place`
  tiles one under the other, gap `space-2`.
- "Zones" (`SectionTitle`), then the zones the user made, in the order they were made
  (R-20.2), as `Place` tiles in two columns, gap `space-2`; `space-4` under the last row.
  "Whole home" is not among them (R-15.3). No zone made: the title and the grid are not
  there and the rooms end the panel, `space-4` under the last one (`hv-home-nozones-night`).
- `Place` is a tile: `size-tile` high, `radius-sm`, padding `space-4` left and `space-3`
  right, the name in `label` on one line, as on every tile (`ActionTile`, `SceneTile`,
  `LampTile`; a row's title is `body`). With lamps on it lies on their light (`LightBands`:
  the name stands on the first light, which is as wide as the name plus `space-4`; the other
  lights share the rest, in the order of the lamps), an inset edge of `border` in `hairline`,
  the name in `on-light` (R-19.2); with none on it is `fill` with the name in `text`. A zone
  takes the lights of all its rooms. A room ends in one `Switch` for all its lamps (R-19.3),
  on while any of them is on (on light: `Switch over="light"`). A zone ends in the `chevron`
  (`text-tertiary`, `on-light` on light), in the place a room's switch has: it opens, where
  the action tiles above it act. The chevron is the sign of a row that opens, not a picture
  of the place: R-19.4's "no icon" is kept (no room or zone icon, no brightness, no second line).
- Pressed: `fill-pressed` (on light the fill stays, the tile scales to `press-scale`). Not
  connected (`hv-home-offline-night`): every entry is grey, the switches show the last known
  state and are disabled, the actions are disabled, the head says "Last known states".
- Pulled up, the sheet reaches the weather on the ground; the weather leaves in `dur-state`
  when the sheet's edge meets it and is back when the sheet is at rest.
- The pulled-up sheet ends with the zones. It has no page for the weather and the next 24
  hours are not in it (R-11.5): they open from the weather text (section 2b).

Interactions:
- A tap on a room's tile outside its switch opens the room at room level, as a tap on the
  room in the model does (R-17.1). The switch acts as the room's lights action of
  quick-actions, at once (R-19.3). A tap on a zone's tile opens the zone in the panel (section 2a).
- The app always opens here, in the default isometric view (R-1.1, R-1.2).
- Tap a room, or a device, in the model: that room opens (R-2.1, R-2.3). Tap the ground:
  nothing happens (R-5.3).
- One finger sideways rotates, two fingers up or down tilt, pinch zooms towards the point
  between the fingers and carries the zoomed view; a double tap while zoomed in returns to
  the framing; a single tap while zoomed in acts after 0.3 s (R-6.1 to R-6.8). There is no
  setting for rotation (R-6.10). The limits are the viewer's (R-6.5, R-6.6).
- Reset: back to the default view; the button leaves in `dur-state` when the camera is there (R-7.1).
- Back with the menu or the pulled-up sheet open closes it; otherwise the app is left (R-4.4, R-4.5).

## 2a A zone open in the home panel (`hv-zone-*`)

The camera stays at home level and no room opens (R-18.4); the menu button and the mic stay
where they are. The weather text leaves while a zone is open, cross-fade `dur-state`, and is
back when the zone closes (R-21.6, R-21.7). The panel changes from "Home" to the zone:

- Head: the zone's name, its rooms as the line under it, the close button; tinted with the
  light of the lamps that are on in its rooms (`PanelHead light`), plain when none is on.
- Its scenes as `SceneTile` in two columns, to apply with one tap; the one applied last has
  the ring (R-18.1). Then the devices of its rooms, room by room in the order of the home
  panel: the room's name as `SectionTitle`, its lamps as tiles, its other devices as rows
  (`DeviceList lamps="tiles"`) (R-18.2).
- In the model the zone's rooms are set apart (R-18.3). That is the viewer's work; the boards
  stand in for it with the outline of each room's floor in `on-canvas` (`border-focus`) over
  `on-canvas-fill`. How the viewer does it (lifting the rooms, dimming the others) is open: point 10.
- Phone at rest: the head and the scenes. Pulled up: everything; longer content scrolls.

| Board | What is shown | Scenario |
|---|---|---|
| `hv-zone-rest` | by day, no lamp on: plain head, scenes, the rooms set apart, no weather text | R-18.1, R-18.3 to R-18.6, R-21.6 |
| `hv-zone-rest-night` | lamps on: the head on their light | R-18.1, R-18.3, R-18.4 |
| `hv-zone-pulled-night` | the devices of the zone's rooms | R-18.1, R-18.2 |
| `hv-zone-rest-night-tablet` | the panel beside the model, all of it | R-18.1 to R-18.4, R-11.3 |

Interactions: the close button, back, or a tap on the empty ground returns to the home panel
(R-18.5, R-18.6); the highlight leaves with it. A tap on a room in the model opens that room
(R-2.1). A scene tile applies the scene; a lamp's switch and a device row act as in a room's panel.
The content is sample content: `zones` and `scenes` draw their own boards.

## 2b The weather text (R-21)

The weather is the `weather` feature's (`11-weather-spec.md`); this feature gives it its
place and makes it a way in. A tap on the weather text opens the next 24 hours (R-21.1) in a
sheet of their own over the home view, drawn as `wt-forecast-*`; the home sheet stays as it
was under the scrim, and close, back or a tap on the scrim return to it.

- Where: on the ground top left, at left `space-6`, `space-4` under the row of the menu
  button (under the banner's line when there is one), on a phone and on a tablet alike
  (R-21.2, R-21.3). Never in the control panel (R-11.6). On a tablet it stands in the model's
  area, clear of the house at the default framing (`hv-home-rest-tablet`).
- When: only while the whole house is shown (home level, the loading plan, the 3D error).
  It leaves in `dur-state` when a room, a device or a zone opens and is back when the whole
  house is (R-21.4 to R-21.7); also when the camera is moved off the framing (section 2).
- The sign that it opens: the shared `chevron` at `size-icon-sm`, `space-2` after the words,
  centred on them, `on-canvas-secondary`. Nothing else changes: no pill, no underline, no
  button. The weather stays text, the chevron says the same as on a row.
- Touch target: the whole weather block, at least `size-touch` high (on the ground it is
  `size-row`). Pressed: the block scales to `press-scale` in `dur-press`.
- On a tablet the hours open in the control panel: a panel in the home panel's place over
  the scrim (`wt-forecast-*-tablet`, R-21.1).
- The weather is the shared `Now`, with the condition icon, on the words and values of
  `weather.jsx` (section 9). House-view no longer uses `NowHead`.

## 3 Room level (`hv-room-*`)

The camera stands on the open room (the viewer's own room camera, R-2.2). The panel shows
the room: name, one line, close button, then its devices: the lamps as tiles in their light,
the others as `DeviceRow`, and the head tinted with the lamps that are on (device-control
R-23 to R-25, `05-device-control-spec.md`, section 1). The viewer sets
the open room apart from its neighbours; the boards cannot (they crop the one home render),
so the sample camera puts the living room alone in the free area and lets the edges cut the rest.

| Board | What is shown | Scenario |
|---|---|---|
| `hv-room-rest`, `-night` | sheet at rest: head and the first row of lamp tiles, a whole block; mic; no reset button | R-2.1, R-2.2, R-4.2, R-5.2, R-11.1, R-12.2, R-13.2 |
| `hv-room-pulled` | the sheet pulled up to all its devices; it covers the model, the framing does not change, the mic rides up with it | R-11.2 |
| `hv-room-rest-tablet`, `-night-tablet` | the panel beside the model, all devices | R-11.3 |
| `hv-room-portrait-tablet`, `hv-room-landscape` | section 5 | R-10, R-11 |

Interactions:
- Tap another room: it opens (R-2.4). Tap the open room outside its devices, double tap it
  while not zoomed in, tap the ground, the close button or back: home level, zoomed all the
  way out (R-2.5, R-2.6, R-5.2, R-4.2, R-4.3).
- Tap a device in the model (up to 34 px beside it counts) or its row: device level (R-3.1, R-3.2, R-3.5).
- The sheet has two stops: at rest (`sheet-peek`) and pulled up (as tall as its content, at
  most up to under the floating buttons; longer content scrolls).
- The sheet at rest ends on a whole block (the foundation's rule): the head and one row of
  lamp tiles. In a panel of the full height a list that goes on is never ended by the panel:
  it runs to the edge and the edge cuts the next row, as in `hv-room-landscape` (412 high:
  the first row after the tiles is cut); a list that ends has no divider under its last row.
- Reset, when it is there: home level, default view (R-7.2).
- Gestures as at home level (R-6.9).

## 4 Device level (`hv-device-*`)

The camera comes close to the device, limited by the viewer (R-3.3, R-3.4). The panel shows
the device: its name, the room's name as the line under it, the close button, then its
controls. The controls on the boards (a switch, a brightness slider) are sample content;
`device-control` draws them.

| Board | Scenario |
|---|---|
| `hv-device-rest`, `-night` | R-3.1, R-3.2, R-3.3, R-4.1, R-5.1, R-12.3, R-13.3, R-14 |
| `hv-device-rest-tablet` | R-11.3 |

On a tablet the device's panel is as tall as its content (`SidePanel fit`), anchored at the
top: a head and two controls do not get a card of the whole height beside the close-up. A
slider that is off shows no value; the switch and its word say it.

Interactions: tap another device of the open room: that device (R-14.1). Tap another room:
that room (R-14.2). Tap the open room outside its devices: home (R-14.3). Tap the ground,
the close button or back: the room (R-5.1, R-4.1). Reset, when it is there: home, default view (R-7.3).

## 5 Phone and tablet, both ways

The layout follows the window's width, as the foundation says, not the kind of device (R-10.1, R-10.2):

| Window | Layout | Board |
|---|---|---|
| under 840 wide: a phone upright, a tablet upright | sheet at the bottom | `hv-room-rest`, `hv-room-portrait-tablet` |
| 840 and wider: a tablet in landscape, a phone in landscape | panel of `panel-width` beside the model | `hv-room-rest-tablet`, `hv-room-landscape` |

- Tablet in portrait (OQ-18, the designer's decision): the sheet, because a panel of 400
  beside the model would leave the house a strip of 368. The sheet is `content-max` plus
  twice `space-6` wide and centred, the ground shows beside it, and the mic rides on its
  edge as on a phone.
- Phone in landscape: the panel is 356 high and scrolls; the model keeps 483 by 380.
- Turning the screen keeps the level, the open room or device and the view; the viewer
  frames it again for the new free area in `dur-camera` (R-10.3).

## 6 Loading animation (`hv-loading-*`)

The idea: **the house is drawn before it is built.** While the 3D house loads, the plan of
the user's own home is drawn in ink on the ground, in the isometric view and at the place
where the model will stand. When the model is ready it takes the place of its plan: the
walls stand on the lines that were drawn. It is how an architect's model begins, and it is
how twinhaus makes a home: from its floor plan. No spinner, no logo, no words.

What the app needs for it: the room polygons and the camera of `manifest.json` (both are
there: `rooms[].polygon`, `camera`), read before the viewer starts; it projects them itself.

The lines: `icon-stroke`, round caps, the outer wall in `on-canvas`, inner walls in
`on-canvas-secondary`; a door is a gap. The room whose turn it is lies in `on-canvas-fill`.
There is no colour: nothing about the home is known yet.

The rest of the screen (OQ-3): no skeleton. Menu, weather, panel and mic are there from the
first frame and work, because they do not wait for the 3D house; each shows its own content
as soon as it has it. Only the reset button is missing: there is no camera yet.

| Board | Frame | Scenario |
|---|---|---|
| `hv-loading-outline` | 1: the outer wall is being drawn, from the front door once round the house | R-8.1 |
| `hv-loading-plan`, `-night`, `-tablet` | 2: the plan is complete and waits; one room after the other is lit | R-8.1, R-8.3 |
| `hv-loading-reveal` | 3: the middle of step 4: the lines half gone (drawn in `on-canvas-secondary`, no lit room), the model half there | R-8.2 |

Motion, all in `ease` unless said:

| Step | When | What moves | Duration |
|---|---|---|---|
| 0 | start, and "Try again" (R-8.3) | nothing for the first `dur-state`: a house that is ready by then is shown without the drawing | `dur-state` |
| 1 | then | the outer wall is drawn as one line, from the front door once round the house | `dur-camera` |
| 2 | after step 1 | the inner walls, one line after the other in the order of the manifest's rooms; each is drawn in `dur-panel` and starts `dur-state` after the one before | `dur-panel`, stagger `dur-state` |
| 3 | while the house still loads | the rooms take turns: a room's floor fades to `on-canvas-fill` in `dur-panel`, stays for `dur-camera`, fades out in `dur-panel` while the next one fades in; in the manifest's order, round and round | per room `dur-panel` + `dur-camera` |
| 4 | the viewer reports `ready` (R-8.2) | the model fades in over the plan while the lines and the lit room fade out | `dur-panel` during step 1, `dur-camera` after it |

- The drawing fills a wait and never causes one. Step 4 starts the moment `ready` comes,
  from any point of steps 1 to 3; a line that is still being drawn keeps drawing while it
  fades, so nothing flashes and nothing is waited for.
- The longest the animation adds to a house that is ready: the cross-fade of step 4, that is
  `dur-panel` while the outer wall is still being drawn and `dur-camera` once the plan
  stands. Ready within step 0: nothing is added, the model fades in in `dur-state`.
- The viewer is told the padding before step 4, so the model appears on its plan.
- An error instead of `ready`: section 7; the plan stays.
- Reduced motion: the complete plan cross-fades in in `dur-state` and stands still (no
  drawing, no turns); the model cross-fades in in `dur-state`.
- Screen readers: the ground is announced as "Loading the house" once, and the house when it is there.
- No plan (the manifest could not be read): the ground stays empty; the app goes to section 7.

## 7 The 3D house can't be shown (`hv-error-shown`, `-night`, `-tablet`)

The plan stays on the ground, all of it in `on-canvas-secondary`, without a lit room: the
home is still there as a drawing. One `Snackbar` says the sentence and offers the action:
"The 3D house couldn't be shown on this device", "Try again" (R-9.1). It stays until the
house is shown. Phone: in the line of the mic, above the sheet, from `space-4` at the left
to `space-2` before the mic (the place of `hc-command-failed`). Tablet: at the bottom left
of the model's area, as wide as the sentence in one line and the action, at least
`panel-width` and at most `content-max`.

- "Try again": the snackbar leaves, the animation of section 6 starts at step 0 (R-9.2,
  R-8.3). Failing again brings the same screen (R-9.4).
- Menu, panel, weather and mic work as always (R-9.3). The plan is a drawing: it takes no taps.

## 8 Motion

- Between levels: the camera moves in `dur-camera` (the viewer's own move); the panel's
  content cross-fades during it and the sheet changes height in `dur-panel`; so does the
  panel on a tablet between a level with a list (full height) and the device (as tall as its
  content). Back zooms out the same way (R-2.2, R-3.3, R-4.3).
- Reset button and mic come and go with a cross-fade in `dur-state`.
- Home panel to a zone and back: the camera does not move; the panel's content cross-fades
  and the sheet changes height in `dur-panel`, the highlight in the model fades with it.
- A lamp goes on or off, or changes its light: the fill of its tile, of its room's entry and
  of a tinted head cross-fades in `dur-state`, the ink with it; bands do not slide.
- Sheet between its two stops: `dur-panel`, following the finger while it is dragged.
- Menu on a tablet: the panel slides in from the left in `dur-panel`, the scrim fades with it.
- Loading: section 6. It is the one thing in the app that moves on its own besides the
  spinner and the model, and it replaces a spinner here.
- Reduced motion: no slide; cross-fades in `dur-state`.

## 9 Local compositions and gaps

Made in `house-view.jsx` from shared parts; nothing was copied.

Shared pass (2026-11-29): `Model` is `House view=`, `Phone` and `Tablet` are `HouseScreen`
(the sheet carries the mic and the notice), `RoomPanel`'s rows are `DeviceList` and
`DevicePanel` is the shared `LampPanel` (`00-foundation-spec.md`, section 8, "Shared pass").
With it: the radiator's target is `body` (closes 11.8), the zoomed model has `canvas-veil`
behind the status bar, off dots are flat. The table is kept as the record.

| Name | Made of | Move to the shared file when |
|---|---|---|
| `Model` | `House` inside a scaled box | `House` gets a `view` (a camera): room-level boards of every later feature need it |
| `Plan` | inline SVG lines from tokens | never; it belongs to this feature |
| `Weather` | the shared `Now`, placed on the ground top left, phone and tablet | moved 2026-11-29: `Now`, `NowHead` in `shared-house.jsx`, the condition icons in `icons.jsx`. Since 2026-11-30 the tablet's weather is on the ground too (R-21.3); `NowHead` is no longer used here |
| `Phone`, `Tablet` | the frame parts, with the mic on the sheet's edge | a second feature draws a house screen: a shared frame with a `Sheet` that carries the mic and a notice |
| `HomePanel`, `RoomPanel`, `DevicePanel` | `PanelHead`, `ActionTile`, `Row`, `DeviceRow`, `Switch`, `LabeledSlider` | never; sample content of other features |
| `Place` (2026-11-29) | `Text`, `Switch`, `TH.light`, `LightBands` | moved 2026-11-29: weather's tablet boards draw the home panel's entries too (rule of two). Now `Place` in `shared-ui.jsx` beside the other tiles (`00-foundation-spec.md`, section 8); the look of section 2 did not change |
| `ZonePanel` (2026-11-29) | `PanelHead light`, `SceneTile`, `SectionTitle`, `DeviceList lamps="tiles"` | never; sample content of zones and scenes |
| `Highlight` (2026-11-29) | inline SVG over the render, from `PLAN` | never; a stand-in for the viewer |

Gaps in the shared components, worked around here:
- Closed: the error uses `Snackbar` with `over="canvas"`, so its ink follows the house like
  the `Banner` over the house does (light theme at night: paper on slate).
- `PanelHead` has a `trailing` but no rule for what stands there; this feature puts the
  close button there. `device-control` may need the place for a switch (open point 4).
- `TH.SIZE` has no tablet in portrait and no phone in landscape; the two boards turn the
  existing sizes.

## 10 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `house-view.jsx` | sample lamp light (device data), warm white, as in `components.jsx` |
| `#FFF4E8` | `house-view.jsx` | sample lamp light, neutral white |
| `#FF9A6B` | `house-view.jsx` | sample lamp light, amber (the bedroom's lamp, a scene), as in `components.jsx` |
| `0.5` | `house-view.jsx` | `FRAME.reveal.model`: the model's opacity on the still `hv-loading-reveal`, the middle of a cross-fade from 0 to 1. Not `opacity-stale`, which means "not connected" |

Also raw, and not design values: `VIEW` (which point of the example home's render stands in
the middle and how close, a stand-in for the viewer's room and device cameras), `IMAGE`,
`ISO` and `PLAN` (the example home's plan in metres and where a metre lands in its render;
the app takes both from the manifest), `FRAME` (how far the drawing is on a still board).

## 11 Decisions and open points

1. The loading animation draws the home's own plan (section 6). The owner asked for
   something original; this one cannot belong to another app, and it needs no asset.
2. No skeleton while loading: the panel does not depend on the 3D house.
3. The error is one snackbar over the plan, not a page: the spec asks for short, and for
   menu and panels that still work. Spec wording "error screen" is kept in the board names.
4. Open: leaving a level is a close button in the panel's head, within the thumb's reach,
   and the menu button never moves. The foundation named a floating back button top left
   as an option; it is not drawn. `device-control` decides whether a device's head needs
   that place for its switch.
5. Decided here, for the owner to confirm (design review, finding 5): the reset button shows
   at room and device level only while the user has moved the camera by hand, as at home
   level. Before, it was always there and stood beside the close button with the same
   result at room level. Now a level at rest has one way out that is drawn (close), and the
   reset button, when it appears, undoes what the hand did and leads home as R-7 says. The
   other option, not drawn: keep it always visible at room and device level as a "home" button.
6. Open (viewer): the model has to appear exactly on the plan, so the app's projection of
   the polygons must match the viewer's camera and padding; the plan checks it.
7. The room and device views on the boards are crops of the one home render, so the open
   room is not set apart as the viewer does it, and the close-up is softer than the model.
8. Open, for `heating` and `device-control` (design review, finding 11): a radiator's target
   in a row is `type-title` (500), the foundation's role for "a value in a row", and is the
   heaviest mark in a list under a headline at 400. Proposal: `type-body` in `text`, or the
   token at 400. Not changed here: it is the foundation's token and the content is theirs.
9. The mixed combinations (light theme at night, dark theme by day) follow the foundation's
   open choice (`00-foundation-spec.md`, 11.6).
10. Open (viewer, 2026-11-29): setting a zone's rooms apart in the model at home level
    (R-18.3) needs a bridge call the viewer does not have yet (`focusRoom` moves the camera to
    one room); the look of the highlight is the renderer's. The boards show an outline.
11. Open (cross-feature, 2026-11-29): the pulled-up home sheet now holds the zones and the
    rooms (R-11.4); `weather` put the next 24 hours into the same pulled-up sheet and
    `quick-actions` its actions, and `scenes` will add the whole-home scenes (scenes R-12).
    Proposed order, top to bottom: actions, scenes, rooms, zones (rooms before zones since
    2026-11-30, R-20). Their boards were not changed here. The weather's hours left the sheet
    (2026-11-29, point 15).
12. Spec gap (2026-11-29): a room without a lamp has a switch too on the boards (R-19.3 says
    every room entry has one); whether it is hidden or disabled there is not in the spec.
13. The spec and the foundation pull apart here, and the spec was followed: R-19.2 asks for
    entries "tinted with the colours" of the lamps, the foundation for one rich element (the
    house) and quiet controls. The tint is drawn at the lamp's full light, flat, as bands;
    by day with every lamp off the panel is as quiet as before.
14. Design review round 3 (owner change, 2026-11-29), all fixed: 1 words stand on one light
    (`LightBands`, foundation section 8); 2 a hairline ends the tinted head; 3 a zone's tile
    ends in the chevron; 4 `Place` is a tile and its name is `label`, `LampTile` stays `label`
    for the same reason (tiles and rows are two forms; foundation section 8); 5 board
    `hv-home-offline-night` and the pressed look (section 2); 6 the zone's scene "Evening"
    sets the lights its lamps show; 7 speaker summaries read "Playing, 30%" as in device-control.
    The head of a room or zone is the top-zone look of `dc-room-colour-night-b` (chosen
    2026-11-30, owner delegated; foundation 11.12): the lights in the handle's zone, the
    words and the close button on `surface`, on `hv-room-*` and `hv-zone-*` too.
15. Spec update 2026-11-29 (R-11.5, R-21, owner: "too much for the hourly weather"): the
    home sheet keeps the zones and the rooms and has no weather page; the weather text
    carries a quiet chevron and opens the next 24 hours (section 2b, `wt-forecast-*`). On a
    tablet the weather moved from the ground into the panel's head, as weather R-5 draws it
    (undone 2026-11-30, point 16).
16. Spec update 2026-11-30 (R-11.6, R-20, R-21.2 to R-21.7; owner: "zones should be displayed
    at the bottom of the control panel, below rooms"; "in tablet, the weather should also look
    like in phone"): the home panel lists the rooms, then the zones at the bottom; on a tablet
    the weather text left the panel's head for the ground top left, as on a phone; it is hidden
    while a zone is open (the zone boards lost it). The forecast boards did not change. Still
    drawn with the weather in a tablet panel's head, outside this feature: `ly-home-rest-tablet`,
    `-night-tablet` (layouts) and `qa-home-*-tablet` (quick-actions), redrawn the same day;
    the shared `NowHead` then had no user and was removed. Weather R-5 still says the tablet panel shows the weather:
    against R-11.6, a spec gap for the owner.
