# 09 quick-actions: one-tap actions for the whole house and for one room

Boards: `qa-*` (20, `quick-actions.jsx`): home level 10, room panel 10.
Requirement ids: R-1 to R-27 of `quick-actions` (R-4 to R-7, R-10, R-11, R-16, R-20 to R-22,
R-25 and R-27 are what is sent and restored: they have nothing of their own to draw and
stand in the Interactions lines; R-26 is drawn with zones).
New tokens: none.
New components: none in the shared files. Local: `Actions`, `HomePanel`, `RoomPanel`.
Asked of the shared files (section 8): a two-line label in `ActionTile`, and a switched tile
that is disabled.
Status: drawn 2026-11-29; waits for the design review and the owner.

Sections: 1 The action tile, 2 Words, 3 Home level, 4 Room panel, 5 Failed and not
connected, 6 Interactions, 7 Motion, 8 Local compositions and gaps, 9 Raw values,
10 Decisions and open points.

The frame (menu button, mic, sheet and panel, the close button) is `02-house-view-spec.md`;
the device rows are `05-device-control-spec.md`, section 1. These boards replace the sample
actions of `hv-home-*` and put the room's actions into the room panel of `dc-room-*`.

## 1 The action tile

The shared `ActionTile` (`00-foundation-spec.md`, section 8), unchanged: `size-tile` high,
`fill`, `radius-sm`, the icon of the device kind in `icon-sm`, the words in `label`.

| State | Look | Scenario |
|---|---|---|
| default | `fill`, icon and words in `text` | R-1.1, R-2.1 |
| pressed | `fill-pressed` (`cp-buttons-states`) | R-3.1 |
| switched | `inverse`, words in `text-on-inverse`, the icon becomes `undo`: the action has acted and the next tap brings the devices back | R-9.1 |
| disabled | `fill`, icon and words in `text-tertiary` | R-14.1 |

- The words do not change when a tile is switched. "All lights off" on the ink tile reads as
  what is the case, and the arrow says what the tap does.
- The tiles stand in a grid of two columns, gap `space-2`, inside the panel's gutter
  (`space-6`), in a fixed order: lights, radiators, speakers, robot vacuum. A kind the scope
  has no device for has no tile and the others move up (R-18); an odd last tile keeps its
  column and the cell beside it stays empty.
- The words stay on one line where they fit. Where they do not ("All radiators to lowest" on
  a phone, "Pause all speakers" in the tablet's panel) they take a second line inside the same
  tile; the tile keeps `size-tile` (two lines of `label` are 40 of its 56). Nothing is cut and
  no wording is shortened to fit (R-8, R-23).
- There is no colour on a tile: the state of the home stays with the light dots of the rows
  and with the model.

## 2 Words (R-8, R-23)

| Action | Whole house | Room | When |
|---|---|---|---|
| lights | "All lights off" | "Lights off" | always |
| radiators | "All radiators off" | "Radiators off" | every radiator in scope has an off mode (R-23.1, R-23.4) |
| radiators | "All radiators to lowest" | "Radiators to lowest" | none has (R-8.2, R-23.2) |
| radiators | "Turn radiators down" | "Turn radiators down" | some have, some have not (R-23.3) |
| speakers | "Pause all speakers" | "Pause speakers" | always; never "off" (R-8.1) |
| robot vacuum | "Vacuum to dock" | "Vacuum to dock" | the home has one; in a room only where it is placed or cleaning (R-17) |

A room with one radiator still says "Radiators off": the spec fixes the wording.

Messages (`Snackbar`), one per action, with the number of devices (R-24.2):
"Couldn't switch off 2 lights", "Couldn't turn down 2 radiators", "Couldn't pause 1 speaker",
"Couldn't send the vacuum to its dock"; when switching back: "Couldn't bring back 2 lights"
(radiators, speakers), "Couldn't start the vacuum again".

## 3 Home level (`qa-home-*`)

`PanelHead` "Home" with one line about the house, then the grid. On a phone the sheet at rest
holds exactly this: head (74) and two rows of tiles (120) are 194 of the 212 the sheet at
rest shows, so the block is whole and nothing is cut (OQ-14 of the app notes; foundation
11.2). On a tablet the same block opens the panel beside the model, and the rooms (house-view)
follow under the caption "Rooms" (R-15.1).

| Board | What is shown | Scenario |
|---|---|---|
| `qa-home-rest`, `-night` | the four actions, none switched | R-1.1, R-3.1, R-8.1, R-23.1 |
| `qa-home-switched` | "All lights off" switched, by day: the model has its lamps off | R-9.1, R-12.1, R-19.1, R-21.2 |
| `qa-home-switched-night` | radiators and speakers switched, the lamps still on; the line says "heating off, speakers paused" | R-1.2, R-9.1, R-9.2 |
| `qa-home-lowest` | "All radiators to lowest" on two lines | R-8.2, R-23.2 |
| `qa-home-mixed-night` | "Turn radiators down"; a home without a robot vacuum: three tiles | R-18, R-23.3 |
| `qa-home-failed-night`, `qa-home-offline-night` | section 5 | R-13, R-14, R-24 |
| `qa-home-rest-tablet`, `qa-home-switched-night-tablet` | the panel beside the model, the rooms under the actions | R-15.1, R-9.1 |

The line under "Home" follows the state of the house, so it is the second place that shows
an action has acted. The weather on the ground (house-view, weather) is not on these boards.

## 4 Room panel (`qa-room-*`)

`PanelHead` (the room, one line, the close button), the room's grid, `space-2`, then the
device rows of device-control. The actions stand above the devices because they are the
shortest way to the commonest wish, and because a row tapped by mistake only opens a device
while a tile acts.

Phone, the sheet at rest (the rule of the foundation, section 9: whole blocks only):
- one row of tiles (one or two actions): head, tiles and one whole device row with its
  hairline (74 + 56 + 8 + 64 = 202 of 212): `qa-room-hall-night`, `qa-room-lowest`;
- two rows of tiles (three or four actions): head and tiles (194), no device row; the
  devices show when the sheet is pulled up, and they stay tappable in the model:
  `qa-room-rest`.

| Board | What is shown | Scenario |
|---|---|---|
| `qa-room-rest`, `-night` | Living room: lights, radiators, speakers; no vacuum tile | R-2.1, R-17.3, R-23.4 |
| `qa-room-switched` | "Lights off" switched | R-9.1, R-19.1 |
| `qa-room-pulled-night` | pulled up: "Pause speakers" switched, both speakers "Paused", lamps and radiator untouched | R-2.2, R-6.1, R-9.1, R-12.1 |
| `qa-room-hall-night` | Hall: "Lights off" and "Vacuum to dock"; no radiator, no speaker | R-17.1, R-17.2, R-18.1 |
| `qa-room-lowest` | Bedroom: "Radiators to lowest" | R-5.2, R-8.2, R-18.1, R-23.2 |
| `qa-room-failed-night`, `qa-room-offline-night` | section 5 | R-13, R-14, R-24 |
| `qa-room-rest-tablet`, `qa-room-switched-night-tablet` | the panel beside the model: actions, then every device | R-2.1, R-2.2, R-9.1 |

A room without devices has no tiles (`dc-room-empty` stays as drawn). A zone has none either
(R-26.1); "Whole home" is the home level.

## 5 Failed and not connected

- Some commands fail (`qa-home-failed-night`, `qa-room-failed-night`): the tile stays
  switched (R-24.1); the devices that failed go back in the model and in their rows (R-13.1);
  one `Snackbar over="canvas"` in the mic's line says how many (R-13.2, R-24.2). No action in
  the snackbar: the tile itself is the way back (R-24.3).
- Not connected (`qa-home-offline-night`, `qa-room-offline-night`): every tile disabled, the
  line under the name says "Last known states", the model at `opacity-stale`, the quiet banner,
  the mic stepped back (R-14.1, ha-connection R-11). Enabled again on reconnect (R-14.2).

## 6 Interactions

- A tap on a tile acts at once, no question (R-3.1). The app saves the state of every device
  in scope first (R-10.1), then sends: lamps off (R-4.1), radiators to off or to their lowest
  temperature (R-5.1, R-5.2), speakers pause (R-6.1), the vacuum to its dock (R-7.1). The tile
  is switched and the model and the rows show the new states before Home Assistant confirms,
  then what it confirms (R-9.1, R-12.1, R-12.2).
- Whole-house actions cover every linked device of the kind, also those not in the model yet;
  room actions only the room's own (R-1.2, R-2.2, R-25).
- A tap on a switched tile switches back (R-9.2): each device that was on comes back with its
  colour, brightness, temperature and mode, or plays again; what was off stays off
  (R-11, R-27.1); the vacuum cleans again only if it was cleaning (R-16). A device changed in
  between is left alone (R-20).
- Nothing was on: the tile is switched all the same and switching back changes nothing (R-19).
- A tile stops being switched when every device in its scope was changed by other means; it
  stays switched across a restart (R-21). A room tile and the whole-house tile of one kind are
  two switches, each with its own saved states (R-22).

## 7 Motion

- Press: `fill-pressed` in `dur-press`. Switched and back: fill, ink and icon cross-fade in
  `dur-state`; the line under the name and the rows' dots and controls change with it.
- A tile that appears or leaves (the vacuum starts cleaning this room, R-17.2): the grid
  cross-fades in `dur-state`; the sheet at rest does not change height.
- A failed command: the rows go back in `dur-state`, the snackbar comes and leaves as in
  `hc-command-failed` (`01-ha-connection-spec.md`, 6).
- What the model shows (lamps going dark, the vacuum driving home) is the viewer's.
- Reduced motion: cross-fades in `dur-state` only.

## 8 Local compositions and gaps

Local in `quick-actions.jsx`: `Actions` (the grid of `ActionTile`s for a scope), `HomePanel`,
`RoomPanel`. They belong to this feature; the rooms under the actions on a tablet and the
device rows are sample content of house-view and device-control with the same values.

Shared changes asked for (not made: the shared files were not edited in this pass):

| Change | Why |
|---|---|
| `ActionTile`: the label may take two lines | it sets `nowrap`; these boards pass the label as a node that wraps. Other words and larger system fonts need it too |
| `ActionTile` switched and disabled at once | not connected while an action is switched (R-14, R-21.2); the tile has one state. Proposal: `fill`, `text-tertiary`, the `undo` icon. Not drawn |
| `hv-home-*`, `ly-home-*`, `hc-*`, `dl-*`: the sample tile words | "Radiators to low", "Pause speakers" at home level differ from section 2 |
| `dc-room-rest*`, `hv-room-rest*` | the room sheet at rest now starts with the actions (section 4) |

## 9 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `quick-actions.jsx` | sample lamp light (device data), warm white |
| `#FFF4E8` | `quick-actions.jsx` | sample lamp light, neutral white |
| `#FF9A6B` | `quick-actions.jsx` | sample lamp light, amber |

Also raw, and not design values: `VIEW` (stand-ins for the viewer's room cameras).

## 10 Decisions and open points

1. Phone, home level: the actions are the sheet at rest (OQ-14). Nothing else stands there.
2. Room panel: actions above the devices; with three or four actions the sheet at rest shows
   no device row. The other way (devices first, actions at the end) keeps two rows at rest
   and hides the actions until the sheet is pulled. For the owner to confirm.
3. Two lines instead of shorter words. In the tablet's panel "Pause all speakers" is 2 px too
   wide for one line and wraps on the default board (`qa-home-rest-tablet`). The spec gives it
   as an example only: "Pause speakers" at home level would fit, at the price of the "All"
   that tells house from room. For the owner.
4. "Vacuum to dock" is this design's wording; the spec fixes none.
5. Open (spec gap): every command of an action fails. R-24 covers "some". Proposal: the tile
   goes back, the message says "Couldn't switch off the lights". Not drawn.
6. Open: the night render shows lamps on and speakers playing, so the boards with lights
   switched are by day and the paused speakers still have their rings in the model. A
   limit of the two committed renders, not of the design.
7. Not drawn: pressed (`cp-buttons-states`), failed and not connected on a tablet (the same
   parts), the vacuum tile switched, a room and the house switched together (two tiles on two
   levels, no look of their own).
