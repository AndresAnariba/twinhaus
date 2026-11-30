# 10 quick-actions: one-tap actions for the whole house and for one room

Boards: `qa-*` (21, `quick-actions.jsx`): home level 11, room panel 10.
Requirement ids: R-1 to R-27 of `quick-actions` (R-4 to R-7, R-10, R-11, R-16, R-20 to R-22,
R-25 and R-27 are what is sent and restored: they have nothing of their own to draw and
stand in the Interactions lines; R-26 is drawn with zones).
New tokens: none.
New components: none. Shared, added with the design review: `ActionTile state="switched"`
(`00-foundation-spec.md`, section 8). Local: `Actions`, `HomePanel`, `RoomPanel`.
Still asked of the shared files (section 8): a two-line label in `ActionTile`, and a switched
tile that is disabled.
Status: drawn 2026-11-29; design review round 1 worked in (section 10, point 8). Spec update
of house-view and weather 2026-11-30: the two home tablet boards redrawn (section 10, point 9),
no id changed; waits for the owner.

Sections: 1 The action tile, 2 Words, 3 Home level, 4 Room panel, 5 Failed and not
connected, 6 Interactions, 7 Motion, 8 Local compositions and gaps, 9 Raw values,
10 Decisions and open points.

The frame (menu button, mic, sheet and panel, the close button) is `02-house-view-spec.md`;
the device rows are `05-device-control-spec.md`, section 1. These boards replace the sample
actions of `hv-home-*` and put the room's actions into the room panel of `dc-room-*`.

## 1 The action tile

The shared `ActionTile` (`00-foundation-spec.md`, section 8): `size-tile` high, `fill`,
`radius-sm`, the icon of the device kind in `icon-sm`, the words in `label`.

| State | Look | Scenario |
|---|---|---|
| default | `fill`, icon and words in `text` | R-1.1, R-2.1 |
| pressed | `fill-pressed` (`cp-buttons-states`) | R-3.1 |
| switched | `fill-pressed`, an inset edge of `border` in `hairline-strong`, words in `text`, the icon becomes `undo`: the action has acted and the next tap brings the devices back | R-9.1 |
| disabled | `fill`, icon and words in `text-tertiary` | R-14.1 |

- Switched is never ink. In the rows under the tiles ink is a switch that is on; a switched
  action has turned things off, so it is a tile that stays pressed in, with an edge and the
  arrow back (`qa-room-pulled-night`: one pressed tile over four ink switches). With all four
  switched the sheet stays as quiet as at rest (`qa-home-all-night`).
- The words do not change when a tile is switched; the arrow says what the tap does. What is
  the case stands in the line under the name and in the rows.
- The tiles stand in a grid of two columns, gap `space-2`, inside the panel's gutter
  (`space-6`), in a fixed order: lights, radiators, speakers, robot vacuum. A kind the scope
  has no device for has no tile and the others move up (R-18); an odd last tile keeps its
  column and the cell beside it stays empty.
- The default wordings fit one line at every width drawn (phone 412, the tablet's panel).
  Only the long radiator wordings take a second line, and only where they do not fit ("All
  radiators to lowest" on a phone, "Turn radiators down" at home level). The two lines are
  balanced where the words allow it ("All radiators / to lowest"; "Turn radiators / down"
  keeps the verb with its noun); the tile keeps `size-tile`. Nothing is cut (R-8, R-23).
- There is no colour on a tile: the state of the home stays with the light dots of the rows
  and with the model.

## 2 Words (R-8, R-23)

| Action | Whole house | Room | When | Message when devices fail |
|---|---|---|---|---|
| lights | "All lights off" | "Lights off" | always | "Couldn't switch off 2 lights" |
| radiators | "All radiators off" | "Radiators off" | every radiator in scope has an off mode (R-23.1, R-23.4) | "Couldn't switch off 2 radiators" |
| radiators | "All radiators to lowest" | "Radiators to lowest" | none has (R-8.2, R-23.2) | "Couldn't turn down 2 radiators" |
| radiators | "Turn radiators down" | "Turn radiators down" | some have, some have not (R-23.3) | "Couldn't turn down 2 radiators" |
| speakers | "Pause speakers" | "Pause speakers" | always; never "off" (R-8.1) | "Couldn't pause 1 speaker" |
| robot vacuum | "Robot to dock" | "Robot to dock" | the home has one; in a room only where it is placed or cleaning (R-17) | "Couldn't send the robot to its dock" |

- The message takes the verb of the tile it belongs to and the number of devices (R-24.2).
  When switching back: "Couldn't bring back 2 lights" (radiators, speakers), "Couldn't start
  the robot again".
- One noun: "robot" in the tile, the line under the name ("robot cleaning") and the messages,
  as in the lines of device-control. "Robot vacuum" is only the device's own name in its row.
- A room with one radiator still says "Radiators off": the spec fixes the wording.

## 3 Home level (`qa-home-*`)

`PanelHead` "Home" with one line about the house, then the grid. On a phone the sheet at rest
holds exactly this: head (74) and two rows of tiles (120) are 194 of the 212 the sheet at
rest shows, so the block is whole and nothing is cut (OQ-14 of the app notes; foundation
11.2). On a tablet the same block opens the panel beside the model, and house-view's entries
follow (R-15.1): "Rooms", the rooms A to Z as `Place` tiles with their switch, then at the
bottom "Zones", the zones as `Place` tiles in two columns (house-view R-20).

| Board | What is shown | Scenario |
|---|---|---|
| `qa-home-rest`, `-night` | the four actions, none switched | R-1.1, R-3.1, R-8.1, R-23.1 |
| `qa-home-switched-night` | the reference for "switched": radiators and speakers switched, the lamps still on; the line says "heating off, speakers paused" | R-1.2, R-9.1, R-9.2, R-12.1 |
| `qa-home-switched` | the "nothing was on" case, by day: only the tile differs from `qa-home-rest`, and that is the point | R-19.1 |
| `qa-home-all-night` | leaving the house: all four switched; the same after a restart | R-9.1, R-21.2 |
| `qa-home-lowest` | "All radiators / to lowest" on two balanced lines | R-8.2, R-23.2 |
| `qa-home-mixed-night` | "Turn radiators down"; a home without a robot vacuum: three tiles | R-18, R-23.3 |
| `qa-home-failed-night`, `qa-home-offline-night` | section 5 | R-13, R-14, R-24 |
| `qa-home-rest-tablet`, `qa-home-switched-night-tablet` | the panel beside the model: the actions, the rooms, the zones at the bottom; the weather now on the ground top left (`Now`) | R-15.1, R-9.1 |

The line under "Home" follows the state of the house, so it is the second place that shows
an action has acted. On a tablet the weather stands on the ground top left, as on a phone,
never in the panel (house-view R-11.6, R-21.3; `02-house-view-spec.md`, section 2b; the values
of `WEATHER` are weather's). The phone boards here leave it out: they show the sheet.
The entries keep their light while an action acts: the actions leave the lamps alone, so
`qa-home-switched-night-tablet` has the same lit entries as the night house.

## 4 Room panel (`qa-room-*`)

`PanelHead` (the room, one line, the close button), the room's grid, `space-4`, then the
devices as in the shared room panel of `dc-room-*` and `hv-room-*` (`DeviceList
lamps="tiles"`: the lamps as `LampTile`s in two columns, then the other devices as rows). The
head is lit with the lights of the lamps that are on (`PanelHead light`, system OQ-3); none
while not connected. `space-4`, not `space-2`, so the action tiles and the lamp tiles read as
two blocks. The actions stand above the devices because they are the shortest way to the
commonest wish.

Phone, the sheet at rest: in every room the head and **one row of action tiles** (74 + 56 =
130 of 212). A line of lamp tiles (84) does not fit whole under them, and the sheet at rest
ends on a whole block (2026-11-30; this replaces "one row of tiles and one device row", decided
by the orchestrator 2026-11-29, for the owner to confirm). A room with three or four actions
shows its first two at rest (lights, then the next kind it has); the second row of actions
and the devices come when the sheet is pulled up.

| Board | What is shown | Scenario |
|---|---|---|
| `qa-room-rest`, `-night` | Living room at rest: "Lights off", "Radiators off"; at night the head in the lamps' light | R-2.1, R-17.3, R-23.4 |
| `qa-room-switched` | "Lights off" switched while nothing was on | R-19.1 |
| `qa-room-pulled-night` | pulled up: the third tile "Pause speakers", switched; both speakers "Paused", lamps and radiator untouched | R-2.2, R-6.1, R-9.1, R-12.1 |
| `qa-room-hall-night` | Hall: "Lights off" and "Robot to dock"; no radiator, no speaker | R-17.1, R-17.2, R-18.1 |
| `qa-room-lowest` | Bedroom: "Radiators to lowest" | R-5.2, R-8.2, R-18.1, R-23.2 |
| `qa-room-failed-night`, `qa-room-offline-night` | section 5 | R-13, R-14, R-24 |
| `qa-room-rest-tablet`, `qa-room-switched-night-tablet` | the panel beside the model: every action, then every device | R-2.1, R-2.2, R-9.1 |

A room without devices has no tiles (`dc-room-empty` stays as drawn). A zone has none either
(R-26.1); "Whole home" is the home level.

## 5 Failed and not connected

- Some commands fail: the tile stays switched (R-24.1); the devices that failed go back in
  the model and in their rows (R-13.1); one `Snackbar over="canvas"` in the mic's line says
  how many, in the tile's verb (R-13.2, R-24.2). No action in the snackbar: the tile itself is
  the way back (R-24.3). `qa-home-failed-night`: "All radiators off" switched, "Couldn't
  switch off 2 radiators", the line says "heating in 2 rooms". `qa-room-failed-night` is
  pulled up, so the row shows it: "Soundbar" paused, "Kitchen speaker" still "Playing".
- Not connected (`qa-home-offline-night`, `qa-room-offline-night`): every tile disabled, the
  line under the name says "Last known states", the model at `opacity-stale`, the quiet banner,
  the mic stepped back (R-14.1, ha-connection R-11). Enabled again on reconnect (R-14.2).

## 6 Interactions

- A tap on a tile acts at once, no question (R-3.1). The app saves the state of every device
  in scope first (R-10.1), then sends: lamps off (R-4.1), radiators to off or to their lowest
  temperature (R-5.1, R-5.2), speakers pause (R-6.1), the robot to its dock (R-7.1). The tile
  is switched and the model and the rows show the new states before Home Assistant confirms,
  then what it confirms (R-9.1, R-12.1, R-12.2).
- Whole-house actions cover every linked device of the kind, also those not in the model yet;
  room actions only the room's own (R-1.2, R-2.2, R-25).
- A tap on a switched tile switches back (R-9.2): each device that was on comes back with its
  colour, brightness, temperature and mode, or plays again; what was off stays off
  (R-11, R-27.1); the robot cleans again only if it was cleaning (R-16). A device changed in
  between is left alone (R-20).
- Nothing was on: the tile is switched all the same and switching back changes nothing (R-19).
- A tile stops being switched when every device in its scope was changed by other means; it
  stays switched across a restart (R-21). A room tile and the whole-house tile of one kind are
  two switches, each with its own saved states (R-22).

## 7 Motion

- Press: `fill-pressed` in `dur-press`. Switched: the tile stays at `fill-pressed`, the edge
  and the arrow cross-fade in over `dur-state`; back the same way. The line under the name and
  the rows' dots and controls change with it.
- Pulling a room's sheet up: the second row of tiles fades in over `dur-state` while the
  sheet rises in `dur-panel`; the device rows move with the sheet.
- A tile that appears or leaves (the robot starts cleaning this room, R-17.2): the grid
  cross-fades in `dur-state`; the sheet at rest does not change height.
- A failed command: the rows go back in `dur-state`, the snackbar comes and leaves as in
  `hc-command-failed` (`01-ha-connection-spec.md`, 6).
- What the model shows (lamps going dark, the robot driving home) is the viewer's.
- Reduced motion: cross-fades in `dur-state` only.

## 8 Local compositions and gaps

Local in `quick-actions.jsx`: `Actions` (the grid of `ActionTile`s for a scope), `HomePanel`,
`RoomPanel`. They belong to this feature; the rooms and zones under the actions on a tablet
(`Place`) and the device rows are sample content of house-view and device-control. The numbers
agree across `HOME`, `ROOM_LIST`, `ZONES` and `ROOMS` (at night Living room 4 lights, Bedroom 1,
Hall 1, the house 6; an entry's light is the lamps of `ROOMS` that are on).

Shared change made with the review: `ActionTile state="switched"`, specimen on
`cp-buttons-states`; `active` (ink) is unchanged and no longer used by a quick action.

Shared changes still asked for:

| Change | Why |
|---|---|
| `ActionTile`: the label may take two balanced lines | it sets `nowrap`; these boards pass the label as a node that wraps. Larger system fonts need it too |
| `ActionTile` switched and disabled at once | not connected while an action is switched (R-14, R-21.2). Proposal: the switched look with icon and words in `text-tertiary`. Not drawn |
| `ActionTile active` | after this review no board needs the ink look for a quick action; the specimen "Lights back on" on `cp-buttons-states` and the sentence in `SceneTile`'s rule can go when the owner agrees |
| `hv-home-*`, `ly-home-*`, `hc-*`, `dl-*`: the sample tile words | "Radiators to low", "Vacuum to dock" differ from section 2 |
| `dc-room-rest*`, `hv-room-rest*` | the room sheet at rest now holds the head and one row of actions (section 4) |

## 9 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `quick-actions.jsx` | sample lamp light (device data), warm white |
| `#FFF4E8` | `quick-actions.jsx` | sample lamp light, neutral white |
| `#FF9A6B` | `quick-actions.jsx` | sample lamp light, amber |

Also raw, and not design values: `VIEW` (stand-ins for the viewer's room cameras).

## 10 Decisions and open points

1. Phone, home level: the actions are the sheet at rest (OQ-14). Nothing else stands there.
2. Room panel (decided by the orchestrator, for the owner to confirm): actions above the
   devices; at rest the head and one row of actions, the rest on pull (2026-11-30: the lamps
   are tiles as in the shared room panel, and a line of them does not fit whole at rest).
3. For the owner: the speakers action reads "Pause speakers" at home level too. The spec's
   example "Pause all speakers" does not fit one line in the tablet's panel, and the default
   board must not wrap. The price: this tile no longer tells house from room by its words
   (the head above it does).
4. For the owner: "Robot to dock" is this design's wording; the spec fixes none.
5. Open (spec gap): every command of an action fails. R-24 covers "some". Proposal: the tile
   goes back, the message says "Couldn't switch off the lights". Not drawn.
6. Open: the night render shows lamps on and speakers playing, so `qa-home-all-night` says
   "Lights off" under a lit model and paused speakers keep their rings. A limit of the two
   committed renders, not of the design.
7. Not drawn: pressed (`cp-buttons-states`), failed and not connected on a tablet (the same
   parts), a room and the house switched together (two tiles on two levels, no look of their
   own).
8. Design review round 1 (2026-11-29), all ten findings worked in: 1 the switched look
   (section 1); 2 the room sheet at rest (section 4); 3 and 9 one verb and one noun
   (section 2); 4 one set of numbers; 5 the default wording on one line (point 3); 6 balanced
   lines; 7 `qa-room-failed-night` pulled up; 8 `qa-home-all-night` (the id the review
   proposed, `qa-home-switched-all-night`, does not pass the id rule of `check.py`); 10 the
   titles and the reference board for R-9.1.
9. Spec update of house-view and weather (2026-11-30, owner; house-view R-11.6, R-20, R-21.3):
   `qa-home-rest-tablet` and `qa-home-switched-night-tablet` redrawn as `hv-home-rest-tablet`:
   no weather in the panel's head, the weather (`Now`) on the ground top left; under the
   actions the rooms as `Place` tiles (they were rows with a line each), then the zones at the
   bottom. The shared `NowHead` lost its last user and left `shared-house.jsx`.
