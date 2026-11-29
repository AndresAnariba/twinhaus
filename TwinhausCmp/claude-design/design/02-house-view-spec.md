# 02 house-view: home, room and device level, loading, 3D error

Boards: `hv-*` (24, `house-view.jsx`): home 5, room 7, device 3, loading 5, error 3, menu 1.
Requirement ids: R-1 to R-14 of `house-view` (R-2.3 to R-2.6, R-3.4, R-3.5, R-4.3 to R-4.5,
R-6.2, R-6.3, R-6.5 to R-6.10 are gestures and camera moves with nothing still to draw; they
are in the Interactions lines).
New tokens: none.
New components: none in the shared files. Asked of the shared files (section 9): `House`
with a camera (`view`), a `Sheet` that carries the mic and can be narrower than the window.
Status: drawn 2026-11-29; design review round 1 worked in; waits for the owner.

Sections: 1 Frame at every level, 2 Home level, 3 Room level, 4 Device level, 5 Phone and
tablet, both ways, 6 Loading animation (with its motion), 7 The 3D house can't be shown,
8 Motion, 9 Local compositions and gaps, 10 Raw values, 11 Decisions and open points.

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
| `hv-home-rest`, `-night` | the whole house in the default view, weather as text on the ground, sheet at rest with "Home" and the whole-house actions, mic, no reset button | R-1.1, R-1.2, R-5.3, R-12.1, R-13.1 |
| `hv-home-rest-tablet` | the panel beside the model, with the rooms as a list under the actions | R-11.3 |
| `hv-home-zoomed` | pinched in: the model runs under the buttons and the sheet, the reset button is there; the weather has left, because text never stands on the model (it is back with the default framing, cross-fade in `dur-state`). The button looks and stands the same at room and device level | R-6.1, R-6.4, R-7.1, R-7.2, R-7.3 |
| `hv-home-micoff` | assistant off | R-12.4 |

Interactions:
- The app always opens here, in the default isometric view (R-1.1, R-1.2).
- Tap a room, or a device, in the model: that room opens (R-2.1, R-2.3). Tap the ground:
  nothing happens (R-5.3).
- One finger sideways rotates, two fingers up or down tilt, pinch zooms towards the point
  between the fingers and carries the zoomed view; a double tap while zoomed in returns to
  the framing; a single tap while zoomed in acts after 0.3 s (R-6.1 to R-6.8). There is no
  setting for rotation (R-6.10). The limits are the viewer's (R-6.5, R-6.6).
- Reset: back to the default view; the button leaves in `dur-state` when the camera is there (R-7.1).
- Back with the menu or the pulled-up sheet open closes it; otherwise the app is left (R-4.4, R-4.5).

## 3 Room level (`hv-room-*`)

The camera stands on the open room (the viewer's own room camera, R-2.2). The panel shows
the room: name, one line, close button, then its devices as `DeviceRow`. The viewer sets
the open room apart from its neighbours; the boards cannot (they crop the one home render),
so the sample camera puts the living room alone in the free area and lets the edges cut the rest.

| Board | What is shown | Scenario |
|---|---|---|
| `hv-room-rest`, `-night` | sheet at rest: head, two devices and the third cut by the edge; mic; no reset button | R-2.1, R-2.2, R-4.2, R-5.2, R-11.1, R-12.2, R-13.2 |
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
- A list that goes on is never ended by the panel: it runs to the edge and the edge cuts the
  next row (the sheet at rest: the third row). Where the edge falls exactly between two rows,
  as in `hv-room-landscape` (412 high: four rows end 2 dp above the edge), the divider under
  the last row is what says so; a list that ends has no divider under its last row.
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
| `Weather` | `CanvasText` | the weather feature draws it (the foundation's `layouts.jsx` has the same lines) |
| `Phone`, `Tablet` | the frame parts, with the mic on the sheet's edge | a second feature draws a house screen: a shared frame with a `Sheet` that carries the mic and a notice |
| `HomePanel`, `RoomPanel`, `DevicePanel` | `PanelHead`, `ActionTile`, `Row`, `DeviceRow`, `Switch`, `LabeledSlider` | never; sample content of other features |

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
