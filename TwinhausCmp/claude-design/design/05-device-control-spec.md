# 05 device-control: the room panel and the controls of a lamp, a radiator, a speaker and the robot vacuum

Boards: `dc-*` (43, `device-control.jsx`): room panel 11, lamp 11, radiator 6, speaker 5, robot vacuum 9.
Requirement ids: R-1 to R-25 of `device-control` (R-15 to R-18 are what the 3D model shows and
have nothing native to draw; R-8, R-13, R-14 and R-19 are behaviour and stand in the
Interactions lines), plus the states of `ha-connection` R-11 and R-13 on these panels.
Spec update 2026-11-29 (R-23 to R-25): section 1 redrawn, `dc-room-colour-night` added, no id changed.
Variant chosen 2026-11-30 (orchestrator, owner delegated): `dc-room-colour-night-b` stays with its id,
`dc-room-colour-night` is deleted (section 1, 11.13).
New tokens: `on-light`, `on-light-fill` (shared; `00-foundation-spec.md`, section 8, "Light as a surface").
New components: shared `LampTile`, `LightBands`, `PanelHead light` (the same section). Everything
this feature asked of the shared files earlier is in them (section 9). Local: `RoomPanel`,
`PickPanel`, `Picked`.
Status: design review round 3 (owner change) worked in, all 7 findings (sections 1, 2, 6
and 9); the head's variant chosen (2026-11-30, 11.13); 42 boards.

Sections: 1 Room panel, 2 What every device panel shares, 3 Lamp, 4 Radiator, 5 Speaker,
6 Robot vacuum, 7 Unreachable, failed, not connected, 8 Motion, 9 Local compositions and
gaps, 10 Raw values, 11 Decisions and open points.

The frame (menu button, mic, sheet and panel, the close button in the head, what a tap in the
model does) is `02-house-view-spec.md`; these boards replace the sample content of its
`hv-room-*` and `hv-device-*` boards.

## 1 Room panel (`dc-room-*`)

`PanelHead`: the room's name, one line about it, the close button. Then the room's lamps as
tiles and one `DeviceRow` per other device, `size-row` high, with a `hairline` between rows
and none under the last.

Redrawn 2026-11-29 with the spec update (R-23 to R-25; the lamp app's idea in our look). The
parts are shared: `00-foundation-spec.md`, section 8, "Light as a surface".

- Lamps (R-23, R-25): the lamps of the room come first, as `LampTile` in two columns
  (`DeviceList lamps="tiles"`). A lamp that is on is a tile in its current light: its colour
  (R-23.1), the white of its colour temperature (R-23.4), warm white when it reports neither
  (R-23.5, "Kitchen spots"); the name, the level ("60%") and the switch are `on-light`. A lamp
  that is off is a grey tile (`fill`) that says "Off" (R-23.3). The tile follows Home
  Assistant: a new colour is the new fill, cross-faded in `dur-state` (R-23.2).
- Each tile ends in its own `Switch`, which acts at once and shows the new state before Home
  Assistant confirms it (R-25.1, R-25.2, section 2); a tap anywhere else on the tile opens the
  lamp at device level (R-25.3). The switch's touch target is `size-touch`.
- The head (R-24): with lamps on, `PanelHead light`: the lights only in the panel's top zone
  (the handle's zone of the sheet, the top padding of the side panel), side by side as
  `LightBands`; the name and the summary on `surface` in `text` and `text-secondary`,
  `space-4` under the zone; the close button keeps its plain look; the handle stands on the
  lights. The order of the lights is the order of the tiles under them, and lamps that are not
  in the model yet count and come last (R-24 names the room's lamps): at rest the zone may show
  a light whose tile is under the edge ("Shelf light", amber); pulled up the eye finds it in
  the same order. With no lamp on, and while not connected, the head keeps its normal look
  (R-24.2). Chosen 2026-11-30 (11.13; `dc-room-colour-night-b`).
- A lamp's own panel shows the light its tile shows: "Kitchen spots" is warm white in both
  (`dc-lamp-plain-night-tablet`).
- "Unreachable" (R-20.1) on a tile: grey, the summary says "Unreachable", the switch is
  disabled. Not connected: grey tiles, the last known level with the last light as a dot
  before it (`LightDot stale`: its edge in `hairline-strong` at full strength, its fill at
  `opacity-disabled`, so a white is still a mark).
- The sheet at rest: the head and the first row of tiles (two lamps), a whole block.

| Kind | Summary (caption, after the light dot) | Dot | Trailing |
|---|---|---|---|
| lamp (a tile, see above; this row is its look where a list still shows lamps as rows) | "On, 60%" or "Off" (R-2.1, R-2.2); on the tile "60%" or "Off" | the lamp's own light; the flat off dot when off | `Switch` |
| radiator | "Heating, now 19.5°" or "Idle, now 21.0°": the measured temperature (R-3.1) | `heat` while Home Assistant reports heating, else the flat off dot | the target temperature in `body`, `text` (R-3.3): a value in a row is never heavier than the names around it |
| speaker | "Playing, 30%, with Kitchen speaker" or "Paused, 30%": state, volume, group (R-4.2 to R-4.4); a second line while playing: "Paper Lanterns, The Low Tide", title then artist (R-4.1) | `sound` while playing, else the flat off dot | `IconButton` pause or play, `fill` |
| robot vacuum | "Cleaning, 62% battery"; the states are Cleaning, Docked, Returning, Error (R-5.1, R-5.2) | `clean` while cleaning or returning, `danger` on error, else the flat off dot | none |

- Order (OQ-18): lamps, radiators, speakers, the robot; inside a kind the order of the home's
  device list. Devices that are "not in the model yet" come last under the caption "Not in
  the model yet" (`SectionTitle`), because a tap on them does not move the camera (R-1.2, R-22).
- Colour in words: whites by colour temperature (warm white up to 3000 K, neutral white up to
  4500 K, cool white above), colours by the nearest of eight plain names (red, amber, yellow,
  green, turquoise, blue, violet, pink). Since 2026-11-29 the words are not drawn in the
  room's panel (the tile shows the exact light); they are what a screen reader says for the
  tile ("Floor lamp, on, 60%, warm white").
- Temperatures have as many decimals as the radiator's step has, in the unit chosen in
  Settings, without the unit letter (R-3.2, `dc-room-fahrenheit-night`).
- A speaker's second line makes its row taller (two caption lines); the first line keeps the
  dot, the second starts under the first word. Both lines end in an ellipsis when too long.
  The order stays as drawn (design review, finding 9): the first line holds what is the
  speaker's own (state, volume, group), the second what plays. Moving the group behind the
  track would put it where the ellipsis falls at 412 wide ("Paper Lanterns, The Low Tide,
  with Kitchen speaker" needs more than the 240 the line has), and R-4.4 asks for the group;
  a long title may lose its end, the group may not. Two grouped speakers repeat the track
  because each row has to stand alone.
- `dc-room-on` shows lamps that are on in the light theme beside a lamp that is off: a white
  light is a pale tile with a `hairline` edge and an ink switch, off is a grey tile with the
  switch off.
- "Unreachable" (R-20.1) on a row (other kinds): the row in `stale` (name and summary at full
  contrast, the icon and the dot step back), the summary says "Unreachable", the control is disabled.

| Board | What is shown | Scenario |
|---|---|---|
| `dc-room-rest` | sheet at rest, everything off: a plain head, two grey lamp tiles | R-1.1, R-2.2, R-19.1, R-23.3, R-24.2 |
| `dc-room-rest-night` | sheet at rest, lamps on: the head tinted, two tiles in their white | R-1.1, R-2.1, R-23.4, R-24.1, R-25 |
| `dc-room-pulled-night` | every device: lamps on (two whites, one without a temperature) and unreachable, radiator, two grouped speakers, one lamp not in the model yet | R-1.1, R-1.2, R-2 to R-4, R-20.1, R-23.3 to R-23.5, R-25 |
| `dc-room-colour-night-b` | the same room after lamps got a colour: tiles in amber and sky, the four lights in the head's top zone | R-23.1, R-23.2, R-24.1 |
| `dc-room-on` | the same list in the light theme over the day house, lamps on | R-2.1, R-2.2, R-23.4, R-24.1 |
| `dc-room-rest-tablet`, `-night-tablet` | the panel beside the model, the whole height | R-1 to R-4 |
| `dc-room-fahrenheit-night` | the same room with °F chosen | R-3.2 |
| `dc-room-hall-night` | a room with the robot vacuum | R-5.1, R-5.2, R-1.2 |
| `dc-room-empty` | "No devices in this room yet", one line, the button "Devices and model" (Settings > Devices and model); the sheet has one height and no handle | R-1.3 |
| `dc-room-offline-night` | not connected: section 7 | ha-connection R-11 |

Interactions:
- Tap a row or a lamp's tile outside its switch, or the device in the model: device level; the
  state does not change (R-19.1, R-25.3).
  A row of a device that is not in the model yet: its controls, the camera stays (R-22.1).
- The switch, the play button: the command at once, section 2 (R-13.1).
- The button of the empty room opens Settings > Devices and model (R-1.3).

## 2 What every device panel shares

- `PanelHead`: the device's name, the room's name under it, the close button. The switch is
  not in the head (house-view open point 4): the head stays the same at every level.
- Phone, the sheet at rest. One rule, the foundation's (section 9) and house-view's (its
  section 3): **the sheet at rest ends on a whole block and cuts nothing.** A list gives it
  only the rows that fit whole (the room: the head and one row of lamp tiles; "Pick rooms":
  the head, the buttons and one room row, which keeps its hairline because the list goes
  on); the handle says there is more. A device's controls end on the first block, the first
  one (lamp: switch and brightness; speaker: what plays and volume; robot: state and
  buttons; radiator: everything), with empty card under it; the handle alone says there is
  more. Pulled up, the sheet is as tall as its content. Tablet: `SidePanel fit`, as tall as
  its content.
- Every change shows at once in the panel and in the model, before Home Assistant confirms
  it; the confirmed state then replaces it (R-13.1, R-13.2, R-15.4). There is no pending
  look: no spinner, no dimming.
- A slider sends its value while the finger moves, at the rate set in the plan, and the final
  value on release; the model follows the finger (R-14.1 to R-14.3).
- Only the controls the device has are shown; nothing is shown disabled for a function the
  device lacks (R-7.6, R-7.7, R-9.7, R-10.7, R-12.4).

## 3 Lamp (`dc-lamp-*`)

Top to bottom, `space-6` at the sides:
1. `Row` "On" or "Off" with the `Switch` (R-7.1, R-7.2). A lamp of several bulbs is one lamp:
   one row, the command goes to every bulb, and it is on when any bulb is on (R-8.1).
2. `LabeledSlider` "Brightness" with the value in percent; the thumb carries the lamp's light
   as a dot (R-7.3).
3. `space-4`, then by the lamp's supported colour modes:
   - colour and colour temperature: `ColorPicker` with "Colour" and "White" (R-7.4, R-7.5);
   - colour temperature only: the "Warmth" slider alone, value in kelvin, within the lamp's
     own range (R-7.6, `dc-lamp-warmth-night`);
   - colour only: the colour field and the swatches without the `Segmented` (R-7.7; not
     drawn, section 9);
   - neither: nothing (`dc-lamp-plain-night-tablet`).
4. Swatches: six fixed lights (warm white, neutral white, amber, sky, violet, leaf); a tap
   sets that light. The one the lamp shows has the ring.

Off: brightness and colour stay in place at `opacity-disabled` and the slider shows no value;
the switch turns the lamp on with its last light.

| Board | What is shown | Scenario |
|---|---|---|
| `dc-lamp-rest` | off; at rest: switch and brightness | R-6.1, R-7.1, R-19.1 |
| `dc-lamp-rest-night` | on, 60%, warm white | R-7.2, R-7.3, R-13.1, R-14.1 |
| `dc-lamp-colour-night`, `dc-lamp-white-night` | pulled up: colour, colour temperature | R-7.4, R-7.5 |
| `dc-lamp-warmth-night` | a lamp without colour | R-7.6 |
| `dc-lamp-colour-night-tablet`, `dc-lamp-plain-night-tablet` | tablet: every control; a lamp with brightness only | R-7, R-8.1, R-7.6, R-7.7 |
| `dc-lamp-unreachable`, `dc-lamp-failed`, `dc-lamp-offline-night` | section 7 | R-20.2, R-13.3 |
| `dc-lamp-unplaced-night` | not in the model yet: the room stays in view, the line under the name says so | R-22.1 |

## 4 Radiator (`dc-radiator-*`)

The target temperature is the one large figure of the screen (`display`), left; minus and
plus (`IconButton` `fill`) right, `space-2` apart. Under it, `space-2` lower, the light dot
and one caption: "Heating, now 19.5°" or "Idle, now 21.0°". No label: the caption's "now"
says which number is which; the figure is announced as "Target temperature".

- Minus and plus change the target by the radiator's own step (R-9.2, R-9.5); at its minimum
  or maximum that button is disabled (R-9.4, `dc-radiator-max-night`). Holding a button repeats.
- A radiator with an off mode has a `Row` "On" or "Off" with a `Switch` under the caption
  (R-9.6); one without has no row (R-9.7). Switched off, the figure keeps the last target in
  `text-secondary`, minus and plus are disabled, the caption says "Now 19.5°" and only the
  row says "Off" (`dc-radiator-off`).
- No Boost (R-9.8). °F: `dc-radiator-fahrenheit` (R-9.3).

At rest the phone sheet holds all of it. Boards: `dc-radiator-rest` (idle), `-rest-night`
(heating, R-9.1, R-9.2, R-9.5, R-9.6), `-max-night`, `-off`, `-fahrenheit`, `-rest-night-tablet`.

## 5 Speaker (`dc-speaker-*`)

1. `Row`: the title, under it the dot (`sound` while playing, the flat off dot when paused) and the
   artist; trailing previous, play or pause (`fill`), next, `space-1` apart (R-10.1 to
   R-10.3, R-10.5, R-10.6). A speaker that does not offer previous and next shows the one
   button (R-10.7, `dc-speaker-alone-night`). Nothing to play: "Nothing playing", no second
   line, play disabled (not drawn).
2. `LabeledSlider` "Volume", value in percent, no dot in the thumb (R-10.4).
3. Grouped: a `Row` without a control, "Plays with Kitchen speaker", and under it "Change the
   group under Speakers in the menu" (R-10.8). Not grouped: no row.

Boards: `dc-speaker-rest` (paused), `-rest-night` (playing), `-pulled-night` (the group),
`-alone-night`, `-rest-night-tablet`.

## 6 Robot vacuum (`dc-vacuum-*`)

1. The state in `body` after its dot ("Cleaning", "Docked", "Returning", "Error"), under it
   the battery in caption.
2. `space-4`, then one line of `Button` secondary: "Pick rooms", "Stop", "Dock" (R-11.4,
   R-21.1, R-21.2). The buttons share the line: each grows from its own width, so three or
   two always fill it. "Stop" is disabled unless the robot cleans or returns, "Dock" while
   it is docked (open point 5). A robot that cannot clean single rooms has no "Pick rooms"
   and the caption "This robot can't clean single rooms" under the buttons (R-11.7).
3. `space-6` apart, each a `label` and a `Segmented`: "Mode" (Vacuum, Mop, Both), "Suction",
   "Water", each only where the integration has it, with its levels in its order (R-12).
   `Segmented` holds up to four; a longer list becomes a `Row` with the value that opens the
   levels as choice rows (not drawn).

"Pick rooms" (`dc-vacuum-pick-night`, `dc-vacuum-picked`, `dc-vacuum-list-night`, `-picked-night-tablet`):
- The camera goes to the whole house so every room can be tapped; the panel is replaced by
  the mode's: head "Pick rooms" without a close button, under it "Tap the rooms the robot
  should clean" and, once rooms are picked, their names in the order picked; then the two
  buttons; then every room of the home as a choice row (`Row trailing="check"` when picked,
  `"choice"` when not), in the order of the home's room list.
- Two ways to pick, with the same result: a tap on a room in the model, or a tap on its row.
  A second tap unpicks (R-11.1, R-11.2). The model is the first way; the list is the sure
  one, because a small room is smaller than `size-touch` on a phone with the whole house in
  view, and it is the way a screen reader has. The model marks the picked rooms in `clean`.
- Pinch, pan, rotate and tilt stay on in the mode, as at home level, so a small room can be
  brought closer; a tap picks, and nothing else in the model reacts to a tap.
- Phone: the sheet at rest shows the head, the buttons and one whole room row with its
  hairline (section 2); pulled up, all rooms (`dc-vacuum-list-night`). Tablet: the whole list.
- "Clean 2 rooms" (primary; "Clean rooms", disabled, while none is picked) asks Home
  Assistant, ends the mode and returns to the robot (R-11.3). "Cancel" ends the mode without
  cleaning; back does the same (R-11.5; the approved spec calls this button "Done", open
  point 4). The picks are kept until the robot's panel is closed.
- Outside the mode a tap on a room opens that room (R-11.6).

Boards: `dc-vacuum-rest` (docked: "Stop" and "Dock" disabled), `-rest-night` (cleaning),
`-pulled-night` (mode and levels), `dc-vacuum-basic-night` (cleaning; suction only, no single
rooms: R-11.7, R-12.4), `-rest-night-tablet`, and the four of the mode: nothing picked at
night, two rooms picked by day and at night (the list, the tablet).

## 7 Unreachable, failed, not connected

| State | Board | What changes |
|---|---|---|
| Unreachable (R-20.2) | `dc-lamp-unreachable` | the first line says "Unreachable" where the state stood (lamp: the switch row; radiator and robot: the caption; speaker: the line under the title); every control at `opacity-disabled`; no value is shown |
| A command failed or was not confirmed in time (R-13.3, ha-connection R-13) | `dc-lamp-failed` | panel and model are back in the state before; `Snackbar over="canvas"` in the line of the mic: "Couldn't switch on Floor lamp" (the verb of the command, the device's name) |
| Not connected (ha-connection R-11) | `dc-room-offline-night`, `dc-lamp-offline-night` | the banner; the model at `opacity-stale`; the line under the name says "Last known states" (room) or "Last known state" (device); values stay readable, controls and the mic are disabled; the room's head is not tinted and its lamp tiles are grey, each with its last light as a stepped-back dot |

The other kinds follow the lamp; they are not drawn again.

## 8 Motion

- Switch, selection in a `Segmented`, a swatch's ring: `dur-state`. Buttons: `dur-press`.
- A slider and the colour thumb follow the finger with no easing; the model follows at once.
- The figure of the radiator changes without animation; the dot cross-fades in `dur-state`
  when heating starts or stops.
- A failed command: panel and model go back in `dur-state`; the snackbar comes with a
  cross-fade in `dur-state` and leaves as in `hc-command-failed` (`01-ha-connection-spec.md`, 6).
- "Pick rooms": the camera moves to the whole house in `dur-camera` while the panel's content
  cross-fades and the sheet changes height in `dur-panel`; a room's mark fades in `dur-state`.
- What the model shows (glow, heat, sound, the robot) is the viewer's (R-15 to R-18).
- Reduced motion: cross-fades in `dur-state` only.

## 9 Local compositions and gaps

Made in `device-control.jsx` from shared parts.

Shared pass (2026-11-29): everything the third column asks for is in the shared files now
(`00-foundation-spec.md`, section 8, "Shared pass"). `Model`, `Phone`, `Tablet` are
`HouseScreen`; `Skip` is `IconButton icon="previous"` / `"next"`; `twoLines` is `DeviceRow
detail=`; the room's device rows are `DeviceList`; `LampPanel`, `RadiatorPanel`,
`SpeakerPanel` and `VacuumPanel` moved to `shared-house.jsx` with their words, because rooms
and house-view show them too. Local now: `RoomPanel`, `PickPanel`, `Picked`. The table is kept
as the record of what was asked.

The robot's "Pick rooms", "Stop" and "Dock" share one line and each grows from its own width:
three equal columns of the 364 a phone gives would be 116 each, less than "Pick rooms" needs
with the button's padding. At rest the "Pick rooms" sheet shows the head, the buttons and one
whole room row (`PickPanel rest`): the sheet at rest ends on a whole block (section 2).

| Name | Made of | Asked of the shared files |
|---|---|---|
| `Model`, `Phone`, `Tablet` | `House`, `Sheet`, `SidePanel`, `TopControls`, `Mic`, as in `house-view.jsx` | a shared frame of the house screen and `House view=`; this is the third file that builds it |
| `Skip` | `IconButton` with an empty icon and a glyph laid over it | icons `previous` and `next` in `icons.jsx` |
| `twoLines` | a node in `DeviceRow summary` | `DeviceRow detail=`: a second caption line under the summary |
| lamp with colour only | not drawn | `ColorPicker modes=` (the field without the `Segmented`) |
| `Picked` | inline SVG over the render | none: the viewer marks the rooms (open point 3) |
| the dot of a white lamp in the light theme (`dc-room-on`) | `LightDot` as it is | an off state that cannot be taken for white, from existing tokens: a ring in `text-tertiary`, or a filled dot in `track` |
| slider labels | `LabeledSlider` as it is | the label in `text-secondary`, so "Brightness" and "Volume" (`label`, 500) do not outweigh "On" and the track's title (`body`, 400) above them; and for the foundation: `type-title` at 500 as "a value in a row" |
| the panels | `PanelHead`, `Row`, `DeviceRow`, `Switch`, `LabeledSlider`, `ColorPicker`, `Segmented`, `Button`, `IconButton`, `StateBlock`, `SectionTitle`, `Text`, `LightDot` | none |

`Stepper` (foundation open point 5) is not needed here: the radiator uses the large figure
with two `IconButton`s. `heating` may still want it in a row.

## 10 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `device-control.jsx` | sample lamp light (device data), warm white; also a swatch |
| `#FFF4E8` | `device-control.jsx` | sample lamp light, neutral white; also a swatch |
| `#FF9A6B` | `device-control.jsx` | sample lamp light, amber; also a swatch |
| `#8FC8FF` | `device-control.jsx` | swatch, sky; also a sample lamp light on `dc-room-colour-night-b` |
| `#B79CFF` | `device-control.jsx` | swatch, violet |
| `#9BE0B0` | `device-control.jsx` | swatch, leaf |

Also raw, and not design values: `VIEW` (stand-ins for the viewer's room and device
cameras), `IMAGE`, `ISO` and `PLAN` (two rooms of the example home and where a metre lands in
its render), `MARK` (how strongly the stand-in tints a picked room), `SKIP` (path data).

## 11 Decisions and open points

1. The switch stays out of the panel's head; a lamp's first row is its switch. The head is
   the same at every level and the close button never moves.
2. For the owner: the six swatches are fixed lights, the foundation's sample set. The spec
   has no requirement for presets; they can go, or become the user's own later.
3. For the plan and the renderer: "Pick rooms" needs the whole house in view and a way to
   mark rooms in the model. The bridge (1.5) has `focusRoom` and `roomTapped` but nothing
   that marks several rooms; the look of the mark on the boards is a stand-in.
4. Decided 2026-11-29 (orchestrator, for the owner to confirm): the button that leaves the
   mode is "Cancel", as the boards now show. The approved spec still says "Done" (R-11.5):
   a wording change to the spec is needed (a change request). What was open before:
   in the mode "Clean n rooms" starts
   the cleaning and "Done" leaves without it. The approved spec names "Done" (R-11.5), so
   the word is kept; the reviewer's point is that "Done" beside "Clean 2 rooms" reads as a
   confirmation and discards. The owner picks one: keep it; call the leaving button
   something else (a spec change); or let "Done" keep the picks and start the cleaning from
   the robot's panel.
5. For the owner to confirm: "Stop" is disabled unless the robot cleans or returns, "Dock"
   while it is docked. R-21.1 speaks of stop "when the robot is cleaning"; the rest is the
   design's. A docked robot that cannot clean single rooms then has two disabled buttons
   and a note at device level: starting it is on the Vacuum page by the approved scope.
6. Closed with the review: the mode's panel lists the rooms as choice rows, a second way to
   pick beside the model. The spec says rooms are "picked by tapping them in the 3D house";
   the list adds to that and takes nothing away. For the owner to confirm.
7. The summary's volume and brightness are a bare percentage ("Playing, 30%", "On, 60%") so
   state, volume and group fit one line at 412 wide; `house-view` and `components` samples
   still say "volume 30%".
8. The device views are crops of the one home render: the floor lamp shows its warm light
   whatever the panel says, and the close-up is softer than the model.
9. The mixed combinations (light theme at night, dark theme by day) follow the foundation's
   choice: panels and floating buttons follow the theme (`00-foundation-spec.md`, 11.6).
10. Design review round 1, fixed in the boards: 1 (the sheet at rest ends on a whole block,
    section 2), 3 (room list and gestures in the mode), 4 (disabled "Stop" and "Dock", one
    rule for the line of buttons), 5 in this file (row target and robot state in `body`),
    6 (the radiator says "Off" once), 8 (rooms picked by day), 10 (the bedroom's radiator is
    "Window radiator", another device than the living room's "Radiator").
11. Round 1, asked of the shared files (not edited here): 5 (`LabeledSlider` label,
    `type-title`), 7 (`LightDot` off state; `dc-room-on` shows the case).
12. Round 1, stays with a reason: 2 (the owner's, point 4), 9 (the order of the speaker's
    two lines, section 1).
13. Decided (orchestrator, owner delegated, 2026-11-30; design review round 3, finding 3, the
    reviewer's recommendation): the room's head is `dc-room-colour-night-b`, the lights in the
    top zone only. The board keeps its id; `dc-room-colour-night` and the prop `PanelHead band`
    are deleted. The rule "words stand on one light" is no longer needed: no word stands on
    light in the head. The same head is drawn on every board with lamps on (section 1).
