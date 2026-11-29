# 02 house-view: home, room and device level, loading, 3D error

Boards: `hv-*` (24, `house-view.jsx`): home 5, room 7, device 3, loading 5, error 3, menu 1.
Requirement ids: R-1 to R-14 of `house-view` (R-2.3 to R-2.6, R-3.4, R-3.5, R-4.3 to R-4.5,
R-6.2, R-6.3, R-6.5 to R-6.10 are gestures and camera moves with nothing still to draw; they
are in the Interactions lines).
New tokens: none.
New components: none in the shared files. Asked of the shared files (section 9): `House`
with a camera (`view`), a `Sheet` that carries the mic, `Snackbar` over the ground.
Status: drawn 2026-11-29 on the foundation that passed design review; waits for the owner.

Sections: 1 Frame at every level, 2 Home level, 3 Room level, 4 Device level, 5 Phone and
tablet, both ways, 6 Loading animation (with its motion), 7 The 3D house can't be shown,
8 Motion, 9 Local compositions and gaps, 10 Raw values, 11 Decisions and open points.

## 1 Frame at every level

The frame is the foundation's (`00-foundation-spec.md`, section 9). What this feature fixes:

- Top left: the menu button, at the same place at home, room and device level (R-13.1 to R-13.3).
- Top right: the reset-camera button. At home level it is there only while the view differs
  from the default (after a rotation, a tilt or a zoom, R-7.1). At room and device level it
  is always there, because there it also leads home (R-7.2, R-7.3).
- The mic rides on the edge of the sheet, `space-4` above it, right; on a tablet it stands
  at the bottom right of the model's area. Assistant off: no mic, and nothing takes its
  place (R-12.1 to R-12.4, `hv-home-micoff`).
- The panel names the level: "Home", the room's name, the device's name. At room and device
  level its head carries a close button (`IconButton` close, `fill`), which leaves that
  level: device to room, room to home (R-4.1, R-4.2). The system's back does the same.
- No text and no control is drawn on the model; the 3D view fills the window and runs on
  under the buttons, the sheet and the panel. The app gives the free area with `setPadding`.

## 2 Home level (`hv-home-*`)

| Board | What is shown | Scenario |
|---|---|---|
| `hv-home-rest`, `-night` | the whole house in the default view, weather as text on the ground, sheet at rest with "Home" and the whole-house actions, mic, no reset button | R-1.1, R-1.2, R-5.3, R-12.1, R-13.1 |
| `hv-home-rest-tablet` | the panel beside the model, with the rooms as a list under the actions | R-11.3 |
| `hv-home-zoomed` | pinched in: the model runs under the buttons and the sheet, the reset button is there; the weather has left, because text never stands on the model (it is back with the default framing, cross-fade in `dur-state`) | R-6.1, R-6.4, R-7.1 |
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
the room: name, one line, close button, then its devices as `DeviceRow`.

| Board | What is shown | Scenario |
|---|---|---|
| `hv-room-rest`, `-night` | sheet at rest: head and the first two devices; reset button; mic | R-2.1, R-2.2, R-4.2, R-5.2, R-7.2, R-11.1, R-12.2, R-13.2 |
| `hv-room-pulled` | the sheet pulled up to all its devices; it covers the model, the framing does not change, the mic rides up with it | R-11.2 |
| `hv-room-rest-tablet`, `-night-tablet` | the panel beside the model, all devices | R-11.3 |
| `hv-room-portrait-tablet`, `hv-room-landscape` | section 5 | R-10, R-11 |

Interactions:
- Tap another room: it opens (R-2.4). Tap the open room outside its devices, double tap it
  while not zoomed in, tap the ground, the close button or back: home level, zoomed all the
  way out (R-2.5, R-2.6, R-5.2, R-4.2, R-4.3).
- Tap a device in the model (up to 34 px beside it counts) or its row: device level (R-3.1, R-3.2, R-3.5).
- The sheet has two stops: at rest (`sheet-peek`: the head and two rows) and pulled up (as
  tall as its content, at most up to under the floating buttons; longer content scrolls).
- Gestures as at home level (R-6.9).

## 4 Device level (`hv-device-*`)

The camera comes close to the device, limited by the viewer (R-3.3, R-3.4). The panel shows
the device: its name, the room's name as the line under it, the close button, then its
controls. The controls on the boards (a switch, a brightness slider) are sample content;
`device-control` draws them.

| Board | Scenario |
|---|---|
| `hv-device-rest`, `-night` | R-3.1, R-3.2, R-3.3, R-4.1, R-5.1, R-7.3, R-12.3, R-13.3, R-14 |
| `hv-device-rest-tablet` | R-11.3 |

Interactions: tap another device of the open room: that device (R-14.1). Tap another room:
that room (R-14.2). Tap the open room outside its devices: home (R-14.3). Tap the ground,
the close button or back: the room (R-5.1, R-4.1). Reset: home, default view (R-7.3).

## 5 Phone and tablet, both ways

The layout follows the window's width, as the foundation says, not the kind of device (R-10.1, R-10.2):

| Window | Layout | Board |
|---|---|---|
| under 840 wide: a phone upright, a tablet upright | sheet at the bottom | `hv-room-rest`, `hv-room-portrait-tablet` |
| 840 and wider: a tablet in landscape, a phone in landscape | panel of `panel-width` beside the model | `hv-room-rest-tablet`, `hv-room-landscape` |

- Tablet in portrait (OQ-18, the designer's decision): the sheet, because a panel of 400
  beside the model would leave the house a strip of 368. The sheet spans the window; its
  content keeps to one column of `content-max`, centred, like every list on a tablet.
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
| `hv-loading-reveal` | 3: the model comes in over the plan | R-8.2 |

Motion, all in `ease` unless said:

| Step | When | What moves | Duration |
|---|---|---|---|
| 0 | start, and "Try again" (R-8.3) | nothing for the first `dur-state`: a house that is ready by then is shown without the drawing | `dur-state` |
| 1 | then | the outer wall is drawn as one line, from the front door once round the house | `dur-camera` |
| 2 | after step 1 | the inner walls, one line after the other in the order of the manifest's rooms; each is drawn in `dur-panel` and starts `dur-state` after the one before | `dur-panel`, stagger `dur-state` |
| 3 | while the house still loads | the rooms take turns: a room's floor fades to `on-canvas-fill` in `dur-panel`, stays for `dur-camera`, fades out in `dur-panel` while the next one fades in; in the manifest's order, round and round | per room `dur-panel` + `dur-camera` |
| 4 | the viewer reports `ready` (R-8.2) | the model fades in over the plan while the lines and the lit room fade out | `dur-camera` |

- Step 1 always finishes once it has begun, so the drawing never flashes; step 4 may start
  from any point of step 2 or 3.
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
of the model's area, `panel-width` wide.

- "Try again": the snackbar leaves, the animation of section 6 starts at step 0 (R-9.2,
  R-8.3). Failing again brings the same screen (R-9.4).
- Menu, panel, weather and mic work as always (R-9.3). The plan is a drawing: it takes no taps.

## 8 Motion

- Between levels: the camera moves in `dur-camera` (the viewer's own move); the panel's
  content cross-fades during it and the sheet changes height in `dur-panel`. Back zooms out
  the same way (R-2.2, R-3.3, R-4.3).
- Reset button and mic come and go with a cross-fade in `dur-state`.
- Sheet between its two stops: `dur-panel`, following the finger while it is dragged.
- Menu on a tablet: the panel slides in from the left in `dur-panel`, the scrim fades with it.
- Loading: section 6. It is the one thing in the app that moves on its own besides the
  spinner and the model, and it replaces a spinner here.
- Reduced motion: no slide; cross-fades in `dur-state`.

## 9 Local compositions and gaps

Made in `house-view.jsx` from shared parts; nothing was copied.

| Name | Made of | Move to the shared file when |
|---|---|---|
| `Model` | `House` inside a scaled box | `House` gets a `view` (a camera): room-level boards of every later feature need it |
| `Plan` | inline SVG lines from tokens | never; it belongs to this feature |
| `Weather` | `CanvasText` | the weather feature draws it (the foundation's `layouts.jsx` has the same lines) |
| `Phone`, `Tablet` | the frame parts, with the mic on the sheet's edge | a second feature draws a house screen: a shared frame with a `Sheet` that carries the mic and a notice |
| `HomePanel`, `RoomPanel`, `DevicePanel` | `PanelHead`, `ActionTile`, `Row`, `DeviceRow`, `Switch`, `LabeledSlider` | never; sample content of other features |

Gaps in the shared components, worked around here:
- `Snackbar` takes the theme (`inverse`). On the ground it should take the house, as
  `Banner` does with `over="canvas"`: with the light theme at night it is slate on slate.
  This waits for the owner's choice in `00-foundation-spec.md`, 11.6.
- `PanelHead` has a `trailing` but no rule for what stands there; this feature puts the
  close button there. `device-control` may need the place for a switch (open point 4).
- `TH.SIZE` has no tablet in portrait and no phone in landscape; the two boards turn the
  existing sizes.

## 10 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `house-view.jsx` | sample lamp light (device data), warm white, as in `components.jsx` |
| `#FFF4E8` | `house-view.jsx` | sample lamp light, neutral white |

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
5. Open: at room level the reset button also leads home. Its icon says "reset"; whether a
   user reads it as "home" is worth a look on the phone.
6. Open (viewer): the model has to appear exactly on the plan, so the app's projection of
   the polygons must match the viewer's camera and padding; the plan checks it.
7. The room and device views on the boards are crops of the one home render, so the open
   room is not set apart as the viewer does it, and the close-up is softer than the model.
8. The mixed combinations (light theme at night, dark theme by day) follow the foundation's
   open choice (`00-foundation-spec.md`, 11.6).
