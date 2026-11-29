# Design: device-control
Boards: claude-design/design/device-control.jsx (`dc-*`, 42)   Visual spec: claude-design/design/05-device-control-spec.md
Brief: claude-design/design/device-control-brief.md   Spec notes: delivery/Phase_1_Spec/device-control_Approved.md
Visual check config: delivery/Phase_2_Design/device-control.visual.json

Units: 1 board px = 1 dp, type in sp. Token names are the `tokens.css` names; `_system_Approved.md`
gives none of them a code name yet ("none yet", chosen in the foundation plan), so this mapping names
tokens and components by their design names. `_inventory.md` does not exist (`scripts/ds-inventory.sh`:
"design system directory not found: core/designsystem/src/commonMain"): every base component is "new".
Rendered and looked at (scale 1, `claude-design/preview/out/dc-map/`): all 42 boards, day boards in the
light theme, `-night` boards in the dark theme. The screens are house-view's frame (`02-house-view-spec.md`);
these boards supply the content of its room and device levels.

## Mapping summary
- Reused base components (`_system_Approved.md`, status new): Text, Icon (`lamp`, `radiator`, `speaker`,
  `vacuum`, `close`, `minus`, `plus`, `play`, `pause`, `previous`, `next`, `menu`, `mic`), IconButton (`fill`,
  `plain`, `float`), Switch (`over="light"`), Slider/LabeledSlider, ControlLabel, ColorPicker, Segmented,
  LightDot (light, tone, off, stale), Row (choice, check), SectionTitle, Button (primary, secondary,
  disabled), StateBlock (empty), Banner (`offline`, `reconnecting`, over canvas), Snackbar (over canvas),
  Sheet, SidePanel (`fit`), PanelHead (`light`), LightBands, HouseScreen (StatusBar, TopControls), Mic
  (`idle`, `disabled`), light()/swatch() (light.js).
- Reused shared domain components (outside `core:designsystem`; location: architect, system OQ-1):
  DeviceList (`lamps="tiles"`), DeviceRow, DeviceControl, LampTile, LampPanel, RadiatorPanel,
  SpeakerPanel, VacuumPanel.
- New components (local to the feature):
  - RoomPanel: the room level's content: PanelHead (room name, summary, close; `light` = the lights of
    the lamps that are on, none while not connected) + StateBlock empty | DeviceList tiles + SectionTitle
    "Not in the model yet" + DeviceList of the unplaced devices. Room panel screens.
  - PickPanel: the "Pick rooms" mode's content: PanelHead (no close) + Button row + one Row per room.
  - Not a component: `Picked` (the board's SVG stand-in for the viewer marking rooms; the app asks the
    viewer, see Notes for the plan).
- Missing tokens: none. Lengths are tokens or sums of tokens.
- Raw values kept literal: sample lights `#FFD9A8` warm, `#FFF4E8` neutral, `#FF9A6B` amber, `#8FC8FF` sky,
  `#B79CFF` violet, `#9BE0B0` leaf (device data; the six are also the fixed swatches, design spec 10);
  sample data in the constants `ROOMS`, `LAMPS`, `RADIATORS`, `SPEAKERS`, `ROBOTS`, `CHOICES`, `PICKED`,
  `TEMP`, `TRACK`, `COPY` (fixtures copy them); not design values: `VIEW`, `IMAGE`, `ISO`, `PLAN`, `MARK` 0.3.

## Screens

### Room panel (phone)
Boards: device-control/dc-room-rest (light, day), -rest-night (dark), -pulled-night (dark), -colour-night-b
(dark), -on (light, day), -fahrenheit-night (dark), -hall-night (dark), -empty (light), -offline-night (dark)
Spec: R-1, R-2, R-3, R-4, R-5, R-19.1, R-20.1, R-22, R-23, R-24, R-25; ha-connection R-11
Size: 412x915 dp, render scale 2
Layout (house-view's HouseScreen; device-control supplies the Sheet's content, RoomPanel):
- Sheet: `surface`, `shadow-2`, `radius-lg` top, `border` `hairline` top; handle zone `space-6` with the
  handle `size-handle-w`x`size-handle-h` `radius-full` `track` (on a lit head: `on-light` at `opacity-disabled`);
  at rest `sheet-peek` high (head + one row of tiles); pulled: as tall as the content; bottom: nav inset + `space-2`
- PanelHead: padding 0 `space-6` `space-4` (lit: top `space-4`), gap `space-4`; title `type-headline` `text`;
  summary `type-caption` `text-secondary`, top `space-1`; trailing IconButton `close` `fill`.
  Lit (R-24.1): LightBands of the lights in tile order fill the `space-6` zone above, top corners `radius-lg`
- Lamp grid (DeviceList lamps="tiles"): 2 columns, gap `space-2`, padding 0 `space-6`, `space-2` under it
  - LampTile: `radius-sm`, padding `space-3`, column gap `space-2`; name `type-label`, one line, ellipsis;
    line: [LightDot stale] + level `type-caption` (flex) + Switch. Lit: fill light([lamp]), inset
    `border` `hairline`, ink `on-light`, Switch `over="light"`. Off: `fill`, name `text`, "Off"
    `text-secondary` (R-23.3). Unreachable or not connected: `fill`, Switch disabled
- DeviceRow per other device (Row: min `size-row`, padding `space-2` `space-6`, gap `space-4`): leading
  Icon kind `text-secondary`; name `type-body`; summary `type-caption` `text-secondary` after LightDot
  (`size-dot`, gap `space-2`); detail (speaker) a second caption indented `size-dot`+`space-2`; `hairline`
  divider inset `space-6`, none under the last. Trailing: radiator target `type-body` `text` (R-3.3);
  speaker IconButton `play`/`pause` `fill`; robot none. Dots: `heat`, `sound`, `clean`, `danger`, off (`track`)
- Order: lamps, radiators, speakers, robot; then SectionTitle "Not in the model yet" (`type-caption`,
  padding `space-6` `space-6` `space-2`) and its devices (R-1.2, R-22)
States:
- empty (R-1.3): StateBlock (padding `space-6`, gap `space-2`): "No devices in this room yet" `type-title`,
  body line, Button secondary "Devices and model" `space-4` above; sheet one height, no handle
- not connected: Banner `offline`; model `opacity-stale`; summary "Last known states"; head not lit; tiles
  grey with LightDot `stale` before the last level; switches, controls and mic disabled
- °F (R-3.2): "67°", "70°", no unit letter. Unreachable device (R-20.1): "Unreachable", row `stale`
Interactions:
- tap a tile outside its switch, a row, or the device in the model -> DeviceOpened (R-19.1, R-25.3);
  an unplaced device opens without a camera move (R-22.1)
- tap a tile's Switch -> LampToggled, optimistic (R-25.1, R-25.2, R-13.1); speaker play/pause -> PlaybackToggled
- tap "Devices and model" -> graph lambda onOpenDevicesSettings (R-1.3); close -> house-view's
Motion: tile fill and head lights cross-fade `dur-state` on a new light (R-23.2); Switch `dur-state`;
buttons `dur-press`. Reduced motion: cross-fades `dur-state`.

### Room panel (tablet, width 840 and more)
Boards: device-control/dc-room-rest-tablet (light), dc-room-rest-night-tablet (dark)   Spec: R-1 to R-4, R-20.1, R-24
Size: 1280x800 dp, render scale 2
Layout:
- SidePanel (no `fit`): top status inset + `space-2`, right and bottom `space-4`, width `panel-width`,
  `radius-lg`, `shadow-2`, `border` `hairline`, top padding `space-6` (a lit head fills it with LightBands)
  - RoomPanel as on the phone, every device; the model fills the rest (right edge `panel-width` + 2x`space-4`)
- Mic bottom `space-6`, left of the panel by `space-2`
States: as the phone (not drawn on a tablet: empty, not connected; they follow the phone's look)
Interactions: as the phone. Motion: as the phone.

### Lamp controls
Boards: device-control/dc-lamp-rest (light), -rest-night, -colour-night, -white-night, -warmth-night,
-offline-night, -unplaced-night (dark); -unreachable, -failed (light); -colour-night-tablet,
-plain-night-tablet (dark, 1280x800)   Spec: R-6.1, R-7, R-8.1, R-13, R-14, R-19.1, R-20.2, R-22.1
Size: 412x915 dp (tablet 1280x800), render scale 2
Layout (LampPanel; padding bottom `space-6`):
- PanelHead: lamp name; summary the room ("Living room, not in the model yet" when unplaced); close
- Row "On"/"Off" + Switch, no divider (R-7.1, R-7.2, R-8.1)
- gutter `space-6`: LabeledSlider "Brightness" (ControlLabel `type-caption` `text-secondary`; value
  `type-label` `text-secondary`, "60%"); the thumb carries LightDot of the lamp's light (R-7.3)
- `space-4`, then by supported colour modes: ColorPicker with Segmented "Colour"/"White", colour field,
  "Warmth" track (`gradient-kelvin`, value "2700 K") and six swatches `size-swatch`, ring on the shown
  light (R-7.4, R-7.5); temperature only: the "Warmth" slider alone, no swatches (R-7.6); neither: nothing (R-7.7)
- Phone at rest: head, switch row, brightness; pulled: everything. Tablet: SidePanel `fit`
States:
- off: slider value hidden, slider and picker at `opacity-disabled`; the switch turns on with the last light
- unreachable (R-20.2): row says "Unreachable", switch off and disabled, no value
- failed (R-13.3, ha-connection R-13): state back to before; Snackbar over canvas in the mic's line,
  "Couldn't switch on Floor lamp"
- not connected: Banner `reconnecting`, summary "Last known state", controls disabled, value kept, mic disabled
Interactions:
- Switch -> LampToggled (R-7.1, R-7.2); brightness drag -> BrightnessChanged while dragging, final on
  release (R-14.1 to R-14.3); colour field, warmth, swatch -> ColourChanged, KelvinChanged (R-7.4, R-7.5)
- close -> back to the room (house-view); unplaced: the camera stays on the room (R-22.1)
Motion: Switch, Segmented, swatch ring `dur-state`; slider and colour thumb follow the finger, no easing;
a failed command goes back in `dur-state`, the snackbar cross-fades in `dur-state`. Reduced: `dur-state` fades.

### Radiator controls
Boards: device-control/dc-radiator-rest, -off, -fahrenheit (light); -rest-night, -max-night (dark);
-rest-night-tablet (dark)   Spec: R-9.1 to R-9.8
Size: 412x915 dp (tablet 1280x800), render scale 2
Layout (RadiatorPanel; bottom `space-1` with the off row, else `space-6`):
- PanelHead: "Window radiator", "Bedroom", close
- gutter `space-6`, Row gap `space-2`: target `type-display` (flex), IconButton `minus` `fill`, `plus` `fill`
- `space-2` lower: LightDot (`heat` while heating, else off) + caption `text-secondary` "Heating, now 19.5°"
- with an off mode (R-9.6): Row "On"/"Off" + Switch; without: no row (R-9.7)
- the phone sheet at rest holds all of it; tablet SidePanel `fit`
States:
- at maximum/minimum: that button disabled (R-9.4); off: figure `text-secondary`, minus and plus disabled,
  caption "Now 19.5°"; °F "70°" (R-9.3). Unreachable, failed, not connected: as the lamp
Interactions: minus/plus -> TargetStepped by the radiator's step, holding repeats (R-9.2, R-9.5);
Switch -> RadiatorSwitched (R-9.6)
Motion: the figure changes without animation; the dot cross-fades `dur-state`.

### Speaker controls
Boards: device-control/dc-speaker-rest (light); -rest-night, -pulled-night, -alone-night,
-rest-night-tablet (dark)   Spec: R-10.1 to R-10.8
Size: 412x915 dp (tablet 1280x800), render scale 2
Layout (SpeakerPanel; bottom `space-3` with the group row, else `space-4`):
- PanelHead: speaker name, room, close
- Row: title `type-body`; LightDot (`sound` playing, else off) + artist caption; trailing, gap `space-1`:
  IconButton `previous` (plain), `play`/`pause` `fill`, `next` (plain); without skip: only play/pause (R-10.7)
- gutter: LabeledSlider "Volume", "30%", no dot (R-10.4)
- grouped (pulled, tablet): Row "Plays with Kitchen speaker", subtitle "Change the group under Speakers
  in the menu", no control (R-10.8)
States: paused (play icon, off dot); unreachable, failed, not connected as the lamp; "Nothing playing"
not drawn (design spec 5)
Interactions: play/pause -> PlaybackToggled (R-10.2, R-10.3); previous/next -> TrackSkipped (R-10.5,
R-10.6); volume drag -> VolumeChanged while dragging and on release (R-10.4, R-14)
Motion: as the lamp.

### Robot vacuum controls
Boards: device-control/dc-vacuum-rest (light); -rest-night, -pulled-night, -basic-night,
-rest-night-tablet (dark)   Spec: R-5, R-11.4, R-11.7, R-12, R-21
Size: 412x915 dp (tablet 1280x800), render scale 2
Layout (VacuumPanel):
- PanelHead: "Robot vacuum", "Hall", close
- gutter `space-6`, bottom `space-6`: LightDot (`clean` cleaning/returning, `danger` error, else off) +
  state `type-body` (gap `space-2`); battery `type-caption` `text-secondary`
- `space-4`: one line, gap `space-2`, Button secondary full, each `flex 1 1 auto`: "Pick rooms", "Stop",
  "Dock"; without single rooms no "Pick rooms" and caption "This robot can't clean single rooms" `space-2`
  below (R-11.7)
- each `space-6` apart: ControlLabel (`space-2` below) + Segmented: "Mode", "Suction", "Water", only what
  the integration has, its levels in its order (R-12.4 to R-12.6)
- phone at rest: up to the buttons; pulled and tablet (SidePanel `fit`): everything
States: "Stop" disabled unless cleaning or returning, "Dock" disabled while docked (design open point 5)
Interactions: "Pick rooms" -> PickRoomsStarted (R-11.4); "Stop" -> RobotStopped (R-21.1); "Dock" ->
RobotDocked (R-21.2); a Segmented -> ModeChosen, SuctionChosen, WaterChosen (R-12.1 to R-12.3)
Motion: Segmented `dur-state`, buttons `dur-press`.

### Pick rooms (mode)
Boards: device-control/dc-vacuum-pick-night, -list-night (dark); dc-vacuum-picked (light);
dc-vacuum-picked-night-tablet (dark)   Spec: R-11.1 to R-11.6
Size: 412x915 dp (tablet 1280x800), render scale 2
Layout (PickPanel; the camera shows the whole house, the viewer marks picked rooms in `clean`):
- PanelHead "Pick rooms", no close; summary "Tap the rooms the robot should clean" or the picked names
  in pick order ("Living room, Bedroom")
- padding 0 `space-6` `space-2`, gap `space-2`: Button primary full (flex 1) "Clean 2 rooms" ("Clean
  rooms" disabled while none), Button secondary "Done" (R-11.5; OQ-1, resolved)
- one Row per room of the home, trailing `check` (picked) or `choice`, divider between rows
- phone at rest: head, buttons, one row with its divider; pulled (`dc-vacuum-list-night`) and tablet: all rows
Interactions:
- tap a room in the model or its row -> RoomPickToggled (R-11.1, R-11.2); gestures stay on
- "Clean n rooms" -> CleanPickedRooms, ends the mode, back to the robot (R-11.3)
- "Done" or back -> PickRoomsEnded, no cleaning, picks kept until the robot closes (R-11.5)
- outside the mode a room tap opens that room (R-11.6, house-view's)
Motion: camera to the whole house `dur-camera`; content cross-fade and sheet height `dur-panel`; a room's
mark fades `dur-state`. Reduced motion: cross-fades `dur-state`.

## Variants
Every board shows the 3D view (a WebView, not in the screenshot test): every check is `look`. The status
bar is masked: phone [0, 0, 824, 64], tablet [0, 0, 2560, 64] (32 dp at scale 2). One entry per board in
`device-control.visual.json`, name = board id without `dc-`, theme light for day boards and dark for `-night`.

## Notes for the plan
- Bridge gap (design open point 3): "Pick rooms" needs the viewer to mark several rooms and to frame the
  whole house; bridge 1.5 has neither (`focusRoom` takes one room). A renderer change, not drawn here.
- Not drawn (design spec 2, 3, 5, 6): a lamp with colour only, "Nothing playing", Returning and Error
  states, more than four levels (a Row that opens choice rows), unreachable/not connected for radiator,
  speaker and robot (they follow the lamp), the room panel's empty and offline states on a tablet.
- Design decisions for the owner to confirm (non-blocking): disabled "Stop"/"Dock" (open point 5); the
  room list as a second way to pick (open point 6); the six fixed swatches (open point 2).

## Open questions
- OQ-1 (resolved 2026-11-30): "Pick rooms" ends with "Done", the approved spec's R-11.5; the boards changed
  back from "Cancel" to "Done", no spec change. Source: decided by the orchestrator (owner delegated),
  recorded at the end of `delivery/Phase_1_Spec/notes/_app.md`; design spec 11.4.
