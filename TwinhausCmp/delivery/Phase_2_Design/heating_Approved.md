# Design: heating
Boards: claude-design/design/heating.jsx (`ht-*`, 16)   Visual spec: claude-design/design/07-heating-spec.md
Brief: claude-design/design/heating-brief.md   Spec notes: delivery/Phase_1_Spec/heating_Approved.md
Visual check config: delivery/Phase_2_Design/heating.visual.json

Units: 1 board px = 1 dp, type in sp. Token names are the `tokens.css` names; `_system_Approved.md`
gives none a code name yet ("none yet", chosen in the foundation plan), so tokens and components are
named by their design names. `_inventory.md` does not exist (`scripts/ds-inventory.sh`: "design system
directory not found"): every base component is "new". Rendered and looked at (scale 1,
`claude-design/preview/out/ht-map/`): all 16 boards in light and dark (32 renders).
Both screens are pages (`Page`): no house, the model is not moved (R-17.1).

## Mapping summary
- Reused base components (`_system_Approved.md`, status new): Text, Icon (`radiator`, `chevron`,
  `minus`, `plus`, `back`, `offline`), Button (`secondary`, `size-control`), IconButton (`plain`), Row
  (`divider=false`, `state="selected"`), LightDot (`tone=heat`, `off`), StateBlock (`empty`), Snackbar
  (`over=page`), Banner (`offline`, via Page), Page, AppBar, StatusBar.
- Reused shared domain components (outside `core:designsystem`, location: architect, system OQ-1):
  DeviceRow and DeviceControl (radiator: `target` in `body`), used through DeviceList one row per list
  so no hairline is drawn (see "New components").
- New components (local to the feature):
  - HeatingList: one group per room (Row: name, mode, chevron) + its radiators' DeviceRows; list, tablet.
  - Dial: the 270° ring (track, fill, marks of the measured temperatures, thumb), the centre slot,
    minus/plus and the foot in the ring's opening; dial screens, tablet.
  - Figure: the target in `type-display`, digits centred on the axis, the degree sign hanging outside
    the centred box; `instead` words keep the figure's height ("Unreachable").
  - Boost: secondary Button "Boost"; `active` adds a `border-focus` ring in `text` (radius-sm), the
    fill stays (the ring of an applied SceneTile).
  - RoomDial: mode + Dial + Figure + Boost + the radiator foot or rows.
  - Panes: the list and the room side by side on a tablet (the same arrangement as rooms.jsx `Panes`;
    the design spec asks to share it, rule of two: architect decides, section 6).
  - Shared changes the design asks for, not made (spec section 6): `DeviceList divider={false}`,
    `DeviceRow detail` with the trailing on the name's line, `Button state="on"` ring.
- Missing tokens: `size-dial` 304 dp, the dial's box (drawn as `panel-width` − 2×`space-12`;
  spec 7.1 proposes `size-dial: 304px`). Every other length is a token or a sum of tokens.
- Raw values kept literal: none in colours or sizes (spec section 8). Geometry, not tokens:
  `ARC` start −135° (from the top, clockwise), sweep 270°, mark from 47 % to 53 % of the ring's
  radius, `clear` 6.7° of ring (= (`size-thumb`/2 + `border-focus`) / ring radius 138 dp, in degrees).
  Sample data in `heating.jsx` constants `RANGE`, `MODE`, `RADIATOR`, `GONE`, `ROOMS`, `DIAL`, `COPY`
  (fixtures copy them; ranges 5–30 step 0.5 °C, 41–86 step 1 °F).

## Screens

### Heating (the list)
Boards: heating/ht-list-content, -empty, -offline, -unreachable (each light and dark)
Spec: R-1.1, R-2, R-6.1, R-7.1, R-7.2, R-8.4, R-12.1, R-12.2, R-13.1, R-14.1, R-15
Size: 412x915 dp, render scale 2
Layout (stateless HeatingContent; Page title "Heating", back, content in one column of `content-max`):
- Page: StatusBar, AppBar (back `size-control` in a `size-row` row, padding 0 `space-3`; title
  `type-headline` padding `space-2` `space-6` `space-4`), NavHandle (board frame)
- HeatingList: per room (alphabetical, R-2.2), groups `space-6` apart (margin-top), no hairlines:
  - Row: title room name `type-body` `text`; subtitle the mode `type-caption` `text-secondary`
    ("Weekdays" | "Manually" | "Holiday until 6 Dec"); trailing chevron `text-tertiary`;
    min height `size-row`, padding `space-2` `space-6`, gap `space-4`, `divider=false`
  - per radiator a DeviceRow: leading Icon `radiator` `text-secondary`; title name; subtitle
    LightDot (`heat` while heating, flat `off` otherwise; R-15) + "Heating, now 19.5°" / "Idle, now
    18.5°"; `detail` "Not in the model yet" (R-14.1); trailing target `type-body` `text` (R-2.4); no hairline
- Temperatures: decimals of the radiator's step, the Settings unit, no unit letter (R-6.1)
States:
- loading: none (built from linked devices and held states; spec section 1)
- empty (R-12): StateBlock `empty` (padding `space-6`, gap `space-2`, left-aligned): "No radiators
  yet" / "Link a radiator to a room and it shows up here" / secondary Button "Devices and model"
- not connected (R-7.1, R-7.2): Banner `offline` ("Not connected") at the end of the AppBar row;
  every DeviceRow `stale` (icon and dot `opacity-disabled`, words stay), targets `text-secondary`;
  room rows still open
- unreachable (R-13.1): that radiator's row `stale`, subtitle "Unreachable" after the off dot, no target
Interactions:
- tap a room's Row or one of its radiators -> RoomTapped(room) -> the room's dial (R-3.1)
- tap "Devices and model" -> graph lambda onOpenDevicesAndModel (Settings page; R-12.2)
- back -> graph lambda onBack
Motion: the heat dot and the mode text cross-fade in `dur-state` when they change; pages come and go
like every page; reduced motion: cross-fades only.

### A room's dial (phone)
Boards: heating/ht-dial-content, -manual, -boost, -noboost, -holiday, -several, -fahrenheit, -failed,
-offline, -unreachable (each light and dark)
Spec: R-3, R-4, R-5, R-6, R-7, R-8, R-9.1, R-9.2, R-10, R-11.2, R-13, R-15, R-16.1
Size: 412x915 dp, render scale 2
Layout (stateless RoomDialContent; Page title = room name, back):
- The block stands centred in the height between the AppBar's bottom (156 = `board-status` +
  `size-row` + `space-2` + `type-headline` line 36 + `space-4`) and the nav inset; column `content-max`
  - mode `type-body` `text`, centred, `space-4` above the dial
  - Dial box `size-dial` (missing; 304) square, centred; ring inset `size-thumb`/2 (ring radius 138):
    track arc 270° `size-track` `track` round caps; fill arc min->target `inverse`; marks (one per
    radiator's measured temperature) `border-focus` `text-secondary` round caps, from 47 % to 53 % of
    the radius, not drawn within `clear` of the thumb; thumb `size-thumb`, `radius-full`, `knob`,
    `border` `hairline`, `shadow-1`, LightDot `heat` inside while a radiator heats (R-15.1)
  - centre column, gap `space-2`: Figure `type-display` `text` (R-3.2); Boost (R-5.1) or nothing (R-5.4)
  - bottom row of the box, insets `space-8`, space-between: IconButton `minus` `plain`; foot (one
    radiator: LightDot + summary `type-caption` `text-secondary`, gap `space-2`; R-3.3); IconButton `plus`
  - several radiators (R-8.3, R-8.4): empty foot; under the dial one DeviceRow per radiator, no target
States:
- manual (R-11.2): mode "Manually", figure and thumb at 22.5° at once (R-4.2)
- boost (R-9.1): Boost with its `border-focus` ring in `text`; noboost: no button, plain thumb, off dot
- holiday (R-16.1): mode "Holiday until 6 Dec" (day, short month, no year)
- fahrenheit (R-6): "70°", "Heating, now 67°", range 41–86 step 1
- failed (R-4.4, R-5.3): dial back at 21.0°; Snackbar "Couldn't set Living room to 22.5°", left/right
  `space-4`, `space-4` above the nav inset (also "Couldn't start/stop Boost in Living room", not drawn)
- not connected (R-7): Banner `offline`; ring and marks `opacity-disabled`; thumb hollow (`page`, `border`
  `outline`, no shadow, no dot); figure `text-secondary`; Boost, minus, plus `disabled`; foot dot `opacity-disabled`
- unreachable (R-13): ring empty at `opacity-disabled`, no fill, thumb or mark; "Unreachable"
  `type-body` `text-secondary` in the figure's place (figure height kept); Boost, minus, plus disabled; foot empty
Interactions:
- drag the thumb or tap the ring -> TargetDragged(value, stepped, clamped to min..max; R-10) ->
  figure and thumb follow at once (R-4.2); on lift TargetSet(value) -> every radiator of the room
  (R-4.1, R-8.1), then shows what HA reports (R-4.3). Semantics: slider "Target temperature", step increment
- minus / plus -> TargetStepped(-1 | +1), one step, same command (R-10.2); disabled at min / max; holding repeats
- Boost -> BoostToggled -> start on every radiator (R-5.2, R-8.2) or stop (R-9.2); ring at once
- failed -> state reverts, Snackbar (R-4.4, R-5.3); back -> onBack
Motion: thumb and fill follow the finger, no easing; figure without animation; Boost ring, heat dot,
mode text and marks (move, fade in/out at the thumb) in `dur-state` `ease`; failed: thumb, fill and
figure go back in `dur-state`; Snackbar as `hc-command-failed`; reduced motion: cross-fades only.

### Tablet (width 840 and more): the list beside the dial
Boards: heating/ht-dial-content-tablet, ht-dial-several-tablet (each light and dark)   Spec: R-2, R-3.1, R-8.3, R-8.4
Size: 1280x800 dp, render scale 2
Layout (Panes, centred; no navigation handle):
- column `panel-width`: AppBar "Heating" with back + HeatingList; the open room Row `state="selected"`
  (band `fill`, `radius-sm`, inset `space-3`, no chevron); its radiators stay outside the band
- divider `border` wide, `hairline`, from under the status bar to the bottom
- column `panel-width`: AppBar room name, `back=false`; RoomDial centred in the height under it
  (the same block as the phone, `size-dial`)
- Opening Heating shows the first room; below 840 the phone layout in one `content-max` column
Interactions: tap a room -> RoomTapped -> the right pane shows that room; the rest as the phone.
Motion: as the phone (spec 5); the change of room in the right pane is not specified (see Notes).

### Variants
| name | board | theme | state | check | masks (px at scale 2) |
|---|---|---|---|---|---|
| list-content / -dark | heating/ht-list-content | light / dark | content | pixel | status, nav |
| list-empty / -dark | heating/ht-list-empty | light / dark | empty | pixel | status, nav |
| list-offline / -dark | heating/ht-list-offline | light / dark | not connected | pixel | status, nav |
| list-unreachable / -dark | heating/ht-list-unreachable | light / dark | unreachable | pixel | status, nav |
| dial-<state> / -dark (content, manual, boost, noboost, holiday, several, fahrenheit, failed, offline, unreachable) | heating/ht-dial-<state> | light / dark | as named | pixel | status, nav |
| dial-content-tablet / -dark | heating/ht-dial-content-tablet | light / dark | content | pixel | status |
| dial-several-tablet / -dark | heating/ht-dial-several-tablet | light / dark | several | pixel | status |
Masks: status bar [0, 0, W, 64] (`board-status` 32); phone navigation handle [0, 1782, 824, 1830]
(`board-nav` 24). Every board is a page with fixed data and no WebView, so every check is `pixel`.

## Notes for the plan
- Missing token `size-dial` (above); open for the foundation plan.
- Spec text vs board: section 2 says the hidden band is "about 1.2° of 25"; the board's rule
  (`clear` 6.7° of ring) is about 0.6 °C on 5–30. Implement the rule (half `size-thumb` +
  `border-focus` along the ring), not the number.
- Spec gaps kept from the design spec (7.4, 7.5, non-blocking): radiators of one room with
  different targets (drawn: nothing on the dial; the list shows each); a running boost in the list
  (drawn: no).
- Tablet (non-blocking): spec 3 says opening Heating shows the first room (Bedroom); both tablet
  boards show a room opened by a tap (Living room, Office). How the right pane changes room is not
  in spec 5; the plan uses the page transition of rooms' `Panes`, or asks.
- Design review round 2 finding 1 (mark half under the thumb) is already in the board (`clear`).
- Not drawn (spec 7.9): a list in °F, several radiators with one unreachable, the boost snackbars,
  minus or plus disabled at the end of the range.
