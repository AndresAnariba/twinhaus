# Design: quick-actions
Boards: claude-design/design/quick-actions.jsx (21 boards, `qa-*`)   Visual spec: claude-design/design/10-quick-actions-spec.md
Brief: claude-design/design/quick-actions-brief.md   Visual check config: delivery/Phase_2_Design/quick-actions.visual.json
Spec: delivery/Phase_1_Spec/quick-actions_Approved.md (R-1 to R-27)   System: delivery/Phase_2_Design/_system_Approved.md
Design review: delivery/Phase_2_Design/quick-actions_design-review.md (round 2, Verdict: pass)

Units: 1 board px = 1 dp, type sizes in sp; `board-status` (32) and `board-nav` (24) are the board frame, the app
uses the system insets. Inventory: `_inventory.md` does not exist (`scripts/ds-inventory.sh`: "design system
directory not found: core/designsystem/src/commonMain"), so no token or `App*` composable has a code name yet;
every name below is the one in `_system_Approved.md`. All 21 boards rendered (scale 1) and looked at: light
theme over the day house, dark theme over the night house. Reopened 2026-11-30 (house-view and weather spec update,
owner: house-view R-11.6, R-20, R-21.3): `qa-home-rest-tablet` and `qa-home-switched-night-tablet` redrawn as
`hv-home-rest-tablet` (weather on the ground top left, rooms then zones in the panel), rendered and looked at; no id changed.

## Mapping summary
- Reused components (base, `_system_Approved.md`): ActionTile (states default, pressed, switched, disabled;
  `active` is not used by this feature), PanelHead, IconButton (`close`, kind `fill`), SectionTitle, Snackbar (`over="canvas"`), Banner (`offline`), HouseScreen (StatusBar, TopControls), Sheet,
  SidePanel, Mic (`disabled` when not connected), Text, Icon (`lamp`, `radiator`, `speaker`, `vacuum`, `undo`).
- Reused components (shared domain, outside `core:designsystem`, placed by the architect, system OQ-1):
  DeviceList (with DeviceRow; `more` hairline), Place (rooms with Switch, zones with chevron, tablet home panel),
  Now (the weather on the ground of the tablet). `NowHead` is no longer used (removed from the shared file).
- New components (feature-local, `feature:quick-actions`):
  - Actions: the grid of ActionTiles for one scope (house or room): 2 columns `minmax(0, 1fr)`, gap `space-2`,
    side padding `space-6`; fixed order lights, radiators, speakers, robot vacuum; a kind without devices in
    scope has no tile, the others move up, an odd last tile keeps its column (R-18). Input: scope, the kinds
    present, the radiator wording (off, lowest, mixed), the switched kinds, connected or not.
  - HomePanel and RoomPanel are house-view's (`house-view_Approved.md`) and device-control's room panel; these
    boards fill their action slot with Actions. The rooms and zones and the device rows on these boards are sample
    content.
- Changes to a base component (planned in phase 3, not drawn in the shared file yet, spec 8):
  - ActionTile label up to two lines, balanced (the board passes a wrapping node; the shared tile sets `nowrap`).
    Needed for "All radiators to lowest" and "Turn radiators down" on a phone, and for large system fonts.
- Missing tokens: none beyond `_system_Approved.md` (all still "missing" in code). Tokens used: colors `fill`,
  `fill-pressed`, `hairline-strong`, `hairline`, `text`, `text-secondary`, `text-tertiary`, `surface`, `on-canvas`,
  `canvas`, `canvas-veil`; type `headline`, `label`, `caption`, `body`; space 2, 3, 4, 6; `radius-sm`,
  `radius-lg`; sizes `size-tile`, `size-row`, `size-icon-sm`, `size-control`, `size-mic`, `border`, `panel-width`,
  `sheet-peek`; `shadow-2`; `opacity-stale` (model only); motion `ease`, `dur-press`, `dur-state`, `dur-panel`.
- Raw values kept literal (spec 9): sample lights `#FFD9A8`, `#FFF4E8`, `#FF9A6B` (device data, fixtures).
  Not design values: `VIEW` (stand-ins for the viewer's room cameras).
- Fixtures: `WORDS`, `ICON`, `COPY`, `HOME`, `WEATHER`, `ROOM_LIST`, `ZONES`, `ROOMS` at the top of the board file are the
  values for `QuickActionsFixtures` (night: Living room 4 lights, Bedroom 1, Hall 1, house 6; speakers 2 + 1).

## Screens

### Home level (whole-house actions)
Boards: `qa-home-rest` (light), `-rest-night`, `-switched`, `-switched-night`, `-all-night`, `-lowest`,
`-mixed-night`, `-failed-night`, `-offline-night`, `-rest-tablet`, `-switched-night-tablet`
Spec: R-1, R-3.1, R-8, R-9, R-12.1, R-13.2, R-14.1, R-15.1, R-18, R-19.1, R-21.2, R-23, R-24
Size: phone 412x915, tablet 1280x800 dp, render scale 2
Layout (the actions block inside house-view's HomePanel; the 3D view is a slot, architecture section 14):
- PanelHead: headline "Home", caption line in `text-secondary` = the state of the house ("6 lights on, heating
  off, speakers paused"); no trailing, no weather in the panel (house-view R-11.6).
- Actions (scope house) under the head: 4 tiles in 2 rows; three when the home has no robot vacuum (`-mixed-night`).
- ActionTile: height `size-tile` 56, `radius-sm`, padding 0 `space-3`, gap `space-2`, Icon `size-icon-sm` of the
  device kind, words `label`. Default `fill`/`text`; pressed `fill-pressed`; switched `fill-pressed` + inset
  `border` in `hairline-strong`, icon `undo`, words unchanged; disabled `fill`, icon and words `text-tertiary`.
- Words (spec 2): "All lights off"; radiators "All radiators off" (all have off mode), "All radiators to lowest"
  (none), "Turn radiators down" (mixed); "Pause speakers"; "Robot to dock". Long radiator words: two balanced lines
  inside 56 (`-lowest`, `-mixed-night`).
- Phone: Sheet at rest (`sheet-peek` 264) holds exactly head + 2 tile rows (74 + 120 = 194); nothing else (OQ-14).
- Tablet: SidePanel (`panel-width` 400); after the actions house-view's entries (R-20): SectionTitle "Rooms", Place
  tiles A to Z stacked, gap `space-2`, Switch trailing (`over="light"` when lit); then at the bottom SectionTitle
  "Zones", Place tiles in 2 columns (chevron); `space-4` under the last. Entries keep their light while an action acts.
- Tablet: Now on the ground at left `space-6`, `space-4` under the menu button's row (house-view R-21.3).
States:
- loading: none of its own; the panel shows from the first frame (house-view loading).
- empty: a kind with no device in the home has no tile (R-18); no devices at all: no tiles.
- switched: tile switched; the head line follows the house (`-switched-night`, `-all-night`; `-switched`: nothing
  was on, only the tile differs, R-19.1). Kept across a restart (R-21.2).
- error (failed commands, `-failed-night`): tile stays switched (R-24.1); Snackbar `over="canvas"` in the mic's
  line, left `space-4`, ending `space-2` before the Mic, text in the tile's verb with the count ("Couldn't switch
  off 2 radiators"; table in spec 2); no action in the snackbar (R-24.3); failed devices revert (R-13).
- error (not connected, `-offline-night`): every tile disabled, head line "Last known states", Banner offline,
  model at `opacity-stale`, Mic disabled (R-14.1); enabled again on reconnect (R-14.2).
Interactions:
- tap a default tile -> QuickAction(scope = house, kind): save every device state in scope (R-10.1), send at once,
  no question (R-3.1, R-4.1, R-5, R-6.1, R-7.1); tile switched and model optimistic, then confirmed (R-9.1, R-12)
- whole-house scope: every linked device of the kind, also those not in the model (R-1.2, R-25)
- tap a switched tile -> UndoQuickAction(scope, kind): restore only devices still as the action left them, with
  colour, brightness, temperature, mode or playback (R-9.2, R-11, R-20, R-27.1); robot cleans again only if it was (R-16)
- every device in scope changed elsewhere -> tile back to default (R-21.1); house and room tiles are separate (R-22)
Motion: press `fill-pressed` in `dur-press`; switched: edge and `undo` icon cross-fade over `dur-state`, back the
same; head line and rows change with it; snackbar in and out `dur-state`; reduced motion: cross-fades in `dur-state`.

### Room panel (room actions)
Boards: `qa-room-rest` (light), `-rest-night`, `-switched`, `-pulled-night`, `-hall-night`, `-lowest`,
`-failed-night`, `-offline-night`, `-rest-tablet`, `-switched-night-tablet`
Spec: R-2, R-5.2, R-6.1, R-8.2, R-9.1, R-12.1, R-13, R-14.1, R-17, R-18.1, R-19.1, R-23.2, R-23.4, R-24
Size: phone 412x915, tablet 1280x800 dp, render scale 2
Layout (the room panel of device-control / house-view, 3D view on the room via `focusRoom`):
- PanelHead: headline room name, caption line, trailing IconButton `close` (kind `fill`).
- Actions (scope room) directly under the head, then `space-2`, then DeviceList (device-control's rows).
- Words drop "All": "Lights off", "Radiators off" / "Radiators to lowest" / "Turn radiators down", "Pause
  speakers", "Robot to dock". A room with one radiator still says "Radiators off".
- Kinds shown only where the room has the device (R-18.1); "Robot to dock" only where the robot is placed or
  cleaning (R-17; `-hall-night`).
- Phone, sheet at rest (`sheet-peek` 264): head + first row of tiles + one whole device row with its hairline
  (74 + 56 + 8 + 64 = 202); the second row of tiles and other devices on pull (`-pulled-night`).
- Tablet: SidePanel, every action then every device (`-rest-tablet`, `-switched-night-tablet`).
States:
- loading: none of its own (device-control).
- empty: a room without devices has no tiles (`dc-room-empty`); zones have no actions (R-26.1).
- switched: as home level (`-switched`: nothing was on, R-19.1; `-pulled-night`: speakers paused, rows show it).
- error (failed, `-failed-night`, pulled up): tile switched, Snackbar "Couldn't pause 1 speaker" in the mic's line
  above the sheet, the failed speaker row still "Playing" (R-13.1, R-13.2, R-24).
- error (not connected, `-offline-night`): tiles disabled, "Last known states", rows stale, Banner, Mic disabled.
Interactions:
- tap a default tile -> QuickAction(scope = room, kind): only the room's devices (R-2.2); as home level otherwise
- tap a switched tile -> UndoQuickAction(scope = room, kind) (R-9.2, R-22)
- the robot starts cleaning this room -> its tile appears (R-17.2); close, ground, back -> house-view
Motion: pulling the sheet up: second tile row fades in over `dur-state` while the sheet rises in `dur-panel`;
a tile appearing or leaving: grid cross-fades in `dur-state`, sheet at rest keeps its height; press and switched as
home level; reduced motion: cross-fades only.

## Visual check
Pixel where the 3D view can be masked (the screenshot renders the slot empty on `canvas`). Masks at scale 2:
status [0,0,W,64], phone navigation handle [0,1782,824,1830]. Home phone: the house image box y 215-524 dp
[0,430,824,1048], as `house-view.visual.json`; the failed snackbar (y about 580-628) stays outside it. Home tablet:
the model area x 0-848, y 98-712 dp less the weather's corner x 0-240, y 98-168 dp (no house pixel there; stays
checked), as `house-view.visual.json`: [480,196,1696,336] and [0,336,1696,1424]. Room phone at rest: the model fills the window, so
everything above the sheet including its rounded corners, y 0-679 dp [0,0,824,1358] (sheet top 651 + `radius-lg`);
the menu button and Mic go with it (checked on house-view). Room tablet: everything outside the SidePanel (top
40, left 864, right 1264, bottom 784 dp); the four panel corners and shadow over the model stay in, under 0.1%.
Look: the two pulled-up room boards (sheet height content-driven, the model shows above it; `-failed-night` has its
snackbar over the model).

| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| home-rest, home-switched, home-lowest | quick-actions/qa-home-* | light | content, switched | pixel | status, model, nav |
| home-rest-night, -switched-night, -all-night, -mixed-night | quick-actions/qa-home-* | dark | content, switched | pixel | status, model, nav |
| home-failed-night, home-offline-night | quick-actions/qa-home-* | dark | error | pixel | status, model, nav |
| home-rest-tablet / home-switched-night-tablet | quick-actions/qa-home-* | light / dark | content | pixel | status, model (2 rects, weather left open) |
| room-rest, room-switched, room-lowest | quick-actions/qa-room-* | light | content | pixel | above sheet, nav |
| room-rest-night, room-hall-night, room-offline-night | quick-actions/qa-room-* | dark | content, error | pixel | above sheet, nav |
| room-pulled-night, room-failed-night | quick-actions/qa-room-* | dark | content, error | look | - |
| room-rest-tablet / room-switched-night-tablet | quick-actions/qa-room-* | light / dark | content | pixel | outside panel |

## Open points (none blocks the plan)
1. Spec gap (spec 10.5): every command of an action fails; R-24 covers "some". Proposal, not drawn: the tile goes
   back, the message says "Couldn't switch off the lights".
2. Not drawn (spec 8): a tile that is switched and disabled at once (not connected while switched, R-14 with
   R-21.2). Proposal: the switched look with icon and words in `text-tertiary`.
3. For the owner (spec 10.3, 10.4): "Pause speakers" at home level (the spec's example "Pause all speakers" does
   not fit one line in the tablet panel); "Robot to dock" is the design's wording.
4. Cross-feature (spec 8): the lamps in the room panel are rows with a Switch on these boards and LampTiles
   (`lamps="tiles"`) on `hv-room-*` and `dc-room-*`; the sheet at rest of those boards still shows no actions.
   The device list is device-control's; it should follow its approved boards, and the at-rest rule here
   (one row of tiles, one device) needs the same update there.
5. Shared samples (spec 8): `hv-home-*`, `ly-home-*`, `hc-*`, `dl-*` still use "Radiators to low", "Vacuum to
   dock"; spec section 2 is the source for the words. `ActionTile active` is unused by any quick action.
6. Spec 10.6: the night render shows lamps on under "Lights off" on `qa-home-all-night` (limit of the two
   committed renders; looked at by eye only, the model is masked).

## Changed in draw mode (2026-11-30), after this mapping
- Open point 4 is fixed on the boards: the room panel's lamps are LampTiles (`DeviceList lamps="tiles"`), and
  the head is lit with the lights of the lamps that are on (`PanelHead light`, `HouseScreen light`; none while
  not connected). The devices stand `space-4` under the actions (was `space-2`).
- The phone sheet at rest now holds the head and one row of actions only (74 + 56 of 212): a line of lamp
  tiles (84) does not fit whole under them. This changes spec 10.2 and the at-rest line of "Layout" above;
  for the owner to confirm. Checks and masks unchanged (the sheet is not masked).
