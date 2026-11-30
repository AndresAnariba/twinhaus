# Design: house-view
Boards: claude-design/design/house-view.jsx (33 boards, `hv-*`)   Visual spec: claude-design/design/02-house-view-spec.md
Brief: claude-design/design/house-view-brief.md   Visual check config: delivery/Phase_2_Design/house-view.visual.json
Spec: delivery/Phase_1_Spec/house-view_Approved.md (R-1 to R-21)   System: delivery/Phase_2_Design/_system_Approved.md

Units: 1 board px = 1 dp, type sizes in sp. `board-status` (32) and `board-nav` (24) are the board's frame:
the app uses the system insets, edge to edge, and the 3D view runs under the bars. Inventory: `_inventory.md`
does not exist (`scripts/ds-inventory.sh`: "design system directory not found"), so no token and no `App*`
composable has a code name yet; every name below is the one in `_system_Approved.md`, created by the
foundation plan. Every board rendered and looked at (light for the day house, dark for the night house).
Reopened 2026-11-30 (owner: rooms before zones, the tablet's weather on the ground, hidden with a zone open;
spec R-11.6, R-20, R-21.2 to R-21.7): the changed boards rendered again and looked at; no board id changed.

## Mapping summary
- Reused components (base, `_system_Approved.md`): HouseScreen (StatusBar, TopControls), Sheet, SidePanel,
  PanelHead (with `light`), IconButton (float, fill), ActionTile, SectionTitle, Switch, Snackbar
  (`over="canvas"`), Scrim, Menu, Mic, Banner, Text, Icon, LightBands/`light()`, swatch.
- Reused components (shared domain, outside `core:designsystem`, placed by the architect, system OQ-1):
  Place, SceneTile, DeviceList (`lamps="tiles"`: LampTile, DeviceRow), LampPanel, Now. The tablet's
  weather is the shared `Now` on the ground too (2026-11-30); `NowHead` lost its last user and was removed.
- New components (feature-local, in `feature:house-view`):
  - HousePlan: the example plan in ink on the ground: outer wall, inner walls (doors are gaps), one lit
    room; draws a still at any progress. Loading (all `hv-loading-*`) and error (`hv-error-*`). Input: the
    room polygons and camera of `manifest.json`, projected by the app (spec 6). No taps.
  - HomePanel: PanelHead "Home" (no trailing) + 4 ActionTiles + Rooms + Zones (Place). Home boards, loading, error.
  - ZonePanel: PanelHead (zone, its rooms, close, `light`) + SceneTiles + DeviceList per room. `hv-zone-*`.
  - RoomPanel: PanelHead (room, summary, close, `light`) + DeviceList `lamps="tiles"`. `hv-room-*`.
  - ZoneHighlight: on the boards only, a stand-in for the viewer (floor outline in `on-canvas`,
    `border-focus`, over `on-canvas-fill`). Not built in the app: the viewer sets the rooms apart (open point 2).
- Missing tokens: none beyond `_system_Approved.md` (all of them are still "missing" in code). Tokens used:
  colors `canvas`, `on-canvas`, `on-canvas-secondary`, `on-canvas-fill`, `canvas-veil`, `surface`, `fill`,
  `fill-pressed`, `hairline`, `track`, `text`, `text-secondary`, `text-tertiary`, `on-light`, `scrim`,
  `inverse`; type `display`, `headline`, `body`, `label`, `caption`; space 1, 2, 3, 4, 6, 8; `radius-sm`,
  `radius-lg`, `radius-full`; sizes `size-control`, `size-mic`, `size-tile`, `size-row`, `size-touch`,
  `size-icon`, `size-icon-sm`, `icon-stroke`, `size-dot`, `size-handle-w/h`, `border`, `border-focus`,
  `panel-width`, `sheet-peek`, `menu-width`, `content-max`; `shadow-1`, `shadow-2`; `opacity-disabled`,
  `opacity-stale`; motion `ease`, `dur-press`, `dur-state`, `dur-panel`, `dur-camera`, `press-scale`.
- Raw values kept literal (spec 10): sample lights `#FFD9A8`, `#FFF4E8`, `#FF9A6B` (device data, fixtures);
  `0.5` model opacity on `hv-loading-reveal` (a still of a cross-fade). Not design values: `VIEW`,
  `IMAGE`, `ISO`, `PLAN`, `FRAME` (stand-ins for the viewer's cameras and the manifest's geometry).
- Viewer calls (bridge 1.5, `core:houseviewer`): `focusRoom`, `resetCamera`, `setPadding`,
  `setBackground`/`setNightBackground` (= `canvas` day/night); events `ready`, `error`, `roomTapped`,
  `deviceTapped`, `backgroundTapped`, `cameraChanged`. Missing in the bridge: focus on a device (R-3.3),
  set a zone's rooms apart (R-18.3); both are renderer work (spec 11.6, 11.10).

## Screens

### Home level
Boards: `hv-home-rest` (light), `-rest-night`, `-pulled`, `-pulled-night`, `-nozones-night`, `-offline-night`,
`-rest-tablet`, `-rest-night-tablet`, `-zoomed`, `-micoff`   Spec: R-1, R-5.3, R-6, R-7.1, R-11.3 to R-11.6,
R-12, R-13.1, R-15 to R-17, R-19, R-20, R-21.1 to R-21.3, R-21.7
Size: phone 412x915, tablet 1280x800 dp, render scale 2
Layout (stateless `HouseViewContent`; the 3D view is a slot, architecture section 14):
- Ground `canvas`; `setPadding`: phone top = status inset + `space-2` + `size-control`, bottom = `sheet-peek`; tablet right = `panel-width` + 2x `space-4`.
- TopControls at status inset + `space-2`, left/right `space-4`: IconButton menu (`float`) left; IconButton
  reset (`float`) right, only while the camera was moved by hand (`hv-home-zoomed`; spec 1, decision 11.5).
- Phone and tablet: Now on the ground at left `space-6`, `space-4` under the controls (display figure, icon-sm
  + body word, caption wind, chevron icon-sm in `on-canvas-secondary`); whole block is the touch target
  (>= `size-row`). Tablet: in the model's area, clear of the house at the default framing (R-21.2, R-21.3).
- Phone: Sheet (`surface`, `radius-lg` top, `shadow-2`, hairline top edge, handle `size-handle-w/h` in
  `track`), at rest `sheet-peek` = 264: HomePanel head + 2x2 ActionTiles. Mic (`size-mic`, `on-canvas`
  disc, `canvas` icon) `space-4` above the sheet edge, right `space-4`.
- Tablet: SidePanel (`panel-width` 400, top status + `space-2`, right/bottom `space-4`, `radius-lg`,
  `shadow-2`, hairline, top padding `space-6`); no weather in it (R-11.6). Mic bottom `space-6`, right of
  the model's area.
- HomePanel: PanelHead (headline "Home", caption summary, padding `space-6` sides, `space-4` below);
  grid 2 columns, gap `space-2`, gutters `space-6`: ActionTile x4; pulled up / tablet (R-20): SectionTitle
  "Rooms", Place tiles A to Z stacked, gap `space-2` (Switch trailing, `over="light"` when lit); then at the
  bottom SectionTitle "Zones", Place tiles in 2 columns in order of creation (chevron trailing); `space-4` under the last.
- Place (spec 2): `size-tile`, `radius-sm`, padding `space-4` left / `space-3` right, name `label` one line;
  lit: LightBands (first light as wide as the name + `space-4`), inset `border` `hairline`, ink `on-light`;
  unlit: `fill`, ink `text`; zone takes all its rooms' lights.
States:
- loading: see Loading animation; HomePanel, menu, weather and mic show their own content from the first frame (no skeleton).
- empty: no zone made: no "Zones" title and grid, the rooms end the panel (`hv-home-nozones-night`, R-15.3).
- error: not connected (`hv-home-offline-night`): Banner `offline` on its own line under the controls,
  summary "Last known states", ActionTiles `disabled`, Place `stale` (grey, no light), Switches disabled in
  their last position, Mic `disabled`. 3D error: see Error screen.
- content: day all lamps off (grey entries); night lit entries; micoff: no Mic, nothing in its place (R-12.4).
Interactions:
- tap room or device in model -> OpenRoom (R-2.1, R-2.3); Place room -> OpenRoom (R-17.1); ground -> nothing (R-5.3)
- Place room's Switch -> room lights action (R-19.3); Place zone -> OpenZone (R-18.1); ActionTile -> quick-actions
- tap weather block -> onOpenForecast: the next 24 hours in the control panel (weather R-19, `wt-forecast-*`;
  sheet stays, camera stays, OQ-27) (R-21.1)
- tap reset -> ResetCamera, home default view (R-7.1); menu -> onOpenMenu (R-13.1)
- pinch / drag / two-finger tilt / double tap: viewer gestures (R-6.1 to R-6.10)
- back: closes menu or pulled sheet first, else leaves the app (R-4.4, R-4.5)
Motion: sheet `dur-panel`, follows the finger; reset, mic, weather (leaving under the model or sheet), a light
on an entry: cross-fade `dur-state`; pressed `press-scale` in `dur-press`. Reduced: cross-fades `dur-state`.

### A zone open in the home panel
Boards: `hv-zone-rest` (light), `-rest-night`, `-pulled-night`, `-rest-night-tablet`   Spec: R-18, R-21.6, R-21.7
Layout:
- Frame as home level; camera stays at home (R-18.4); mic stays; no weather text (R-21.6).
- ZonePanel: PanelHead (zone name, its rooms as caption, IconButton close `fill`; `light` = lights of the
  lamps on in its rooms: LightBands in the panel's top `space-6` zone, words on `surface`, hairline under it).
- SceneTile grid 2 columns, gap `space-2`; the one applied last has the ring (`active`).
- Pulled up / tablet: per room SectionTitle + DeviceList `lamps="tiles"` (LampTile grid, then DeviceRows).
- Phone at rest: head and scenes only.
States: no lamp on: plain head (`hv-zone-rest`); not connected: as home level (no board of its own).
Interactions:
- close, back, tap ground -> CloseZone, home panel back, highlight leaves (R-18.5, R-18.6)
- tap a room in model -> OpenRoom (R-2.1); SceneTile -> apply scene; lamp switch / device row as in a room (R-18.1, R-18.2)
Motion: no camera move; panel content cross-fades, sheet height `dur-panel`, highlight fades with it; the
weather leaves on open and is back on close, cross-fade `dur-state` (R-21.6, R-21.7).

### Room level
Boards: `hv-room-rest` (light), `-rest-night`, `-pulled`, `-rest-tablet`, `-rest-night-tablet`,
`-portrait-tablet`, `-landscape`   Spec: R-2, R-4.2, R-4.3, R-5.2, R-10, R-11.1 to R-11.3, R-12.2, R-13.2, R-21.4
Layout:
- 3D view on the room (`focusRoom`); StatusBar with `canvas-veil` (2x status height) when the model runs under it.
- No weather text (R-21.4); it is back, cross-fade `dur-state`, when the whole house is (R-21.7).
- RoomPanel: PanelHead (room name, summary, IconButton close `fill`, `light` of its lamps that are on);
  DeviceList `lamps="tiles"`: LampTiles 2 columns, then DeviceRows (radiator target, speaker play/pause).
- Phone sheet at rest: head + one row of lamp tiles (whole block, `AT_REST` = 2 devices); pulled up: all
  devices, at most up to under the floating buttons, then scroll; mic rides on its edge.
- Width >= 840 (tablet landscape, phone landscape): SidePanel full height; a list that goes on is cut by the edge.
- Width < 840 (phone, tablet portrait): Sheet; on a window wider than a phone it is `content-max` + 2x
  `space-6` wide, centred (`narrow`), ground beside it (`hv-room-portrait-tablet`).
States: day lamps off (plain head, grey tiles); night lit head and tiles.
Interactions:
- tap another room -> OpenRoom (R-2.4); tap open room outside devices, double tap not zoomed, ground,
  close or back -> home, zoomed out (R-2.5, R-2.6, R-5.2, R-4.2, R-4.3)
- tap device in model (34 px around counts) or its row/tile -> OpenDevice (R-3.1, R-3.2, R-3.5)
- reset (only after a hand move) -> home default view (R-7.2); gestures as at home (R-6.9)
- rotation keeps level and view, viewer re-frames in `dur-camera` (R-10.3)
Motion: camera `dur-camera` (viewer); panel content cross-fades during it; sheet height `dur-panel`.

### Device level
Boards: `hv-device-rest` (light), `-rest-night`, `-rest-tablet`   Spec: R-3, R-4.1, R-5.1, R-12.3, R-13.3, R-14, R-21.5
Layout:
- 3D close-up of the device (viewer, limited, R-3.4); StatusBar with `canvas-veil`; no weather text (R-21.5).
- LampPanel (sample content of device-control): PanelHead (device name, room as caption, close `fill`),
  then its controls. Phone: Sheet at rest. Tablet: SidePanel `fit` (as tall as its content, anchored top,
  bottom padding `space-2`).
States: off: the slider shows no value (`hv-device-rest`); on: value shown.
Interactions:
- tap another device of the open room -> OpenDevice (R-14.1); another room -> OpenRoom (R-14.2);
  the open room outside devices -> home (R-14.3); ground, close, back -> room (R-5.1, R-4.1)
- reset (only after a hand move) -> home default view (R-7.3)
Motion: camera `dur-camera`; tablet panel height between full and `fit` in `dur-panel`.

### Loading animation
Boards: `hv-loading-outline` (light), `-plan`, `-plan-night`, `-plan-tablet`, `-reveal`   Spec: R-8
Layout:
- HousePlan in the model's free area (where the viewer will put the house): lines `icon-stroke`, round caps
  and joins; outer wall `on-canvas`, inner walls `on-canvas-secondary`; the lit room `on-canvas-fill`, no stroke.
- Everything else as home level, at rest (the weather on the ground, phone and tablet); no reset button (no camera yet).
States: shown / hidden; no plan (manifest unreadable): empty ground, then the error screen.
Interactions: none on the plan; menu, weather, panel and mic work (R-8.1).
Motion (spec 6, all `ease`): 0: wait `dur-state` (a house ready by then fades in in `dur-state`, no drawing);
1: outer wall drawn from the front door, `dur-camera`; 2: inner walls in manifest order, each `dur-panel`,
stagger `dur-state`; 3: rooms take turns: fade in `dur-panel`, hold `dur-camera`, fade out `dur-panel`
while the next fades in, round and round; 4: on `ready` the model fades in while lines and lit room fade
out, `dur-panel` during step 1, `dur-camera` after it, from any point. `setPadding` before step 4. Reduced
motion: the whole plan cross-fades in `dur-state` and stands still; the model cross-fades in `dur-state`.
Screen reader: "Loading the house" once.

### Error screen (the 3D house can't be shown)
Boards: `hv-error-shown` (light), `-shown-night`, `-shown-tablet`   Spec: R-9
Layout:
- HousePlan complete, all in `on-canvas-secondary`, no lit room; takes no taps.
- Snackbar `over="canvas"`: "The 3D house couldn't be shown on this device", action "Try again".
  Phone: in the mic's line, from `space-4` left to `space-2` before the mic. Tablet: bottom left of the
  model's area (left `space-6`, bottom `space-6`), width min `panel-width`, max `content-max`, one line.
- Menu, panel, weather and mic as home level (R-9.3).
Interactions:
- "Try again" -> Retry: snackbar leaves, loading starts at step 0 (R-9.2, R-8.3); failing again -> same screen (R-9.4)
Motion: snackbar in and out `dur-state`; reduced motion the same.

### Menu (tablet)
Board: `hv-menu-open-tablet` (light)   Spec: R-13.1
Layout: Scrim (`scrim`) over the whole screen; Menu panel `menu-width` 320 from the left, `surface`,
`shadow-2`, right corners `radius-lg`; IconButton close; entries `headline` in `text-secondary`, the current
one in `text` with a `size-dot` in `inverse`; footer "Settings"; StatusBar over the page.
Interactions: entry -> onNavigate(entry) (`shared` decides); close, scrim, back -> CloseMenu (R-4.4).
Motion: slides in from the left `dur-panel`, scrim fades with it; reduced motion: cross-fade `dur-state`.
The phone's menu (full screen) has no house-view board; Menu `full` is in `_system_Approved.md`.

## Visual check
Pixel where the board's data is fixed and the 3D view can be masked (the screenshot renders the slot
empty on `canvas`): masks at scale 2 are the status bar, the phone's navigation handle (system-drawn) and
the house's image box. Phone image box: x 0-412, y 215-524 dp (412x309 contained in the free area
88-651). Tablet: x 0-848, y 98-712 dp (image 848x636 from y 98; cut at the mic's top, 712, below the
house's lowest pixel, ~698 on the render), less the weather's corner x 0-240, y 98-168 dp, which holds no
house pixel and stays checked: two rectangles, x 240-848 y 98-168 and x 0-848 y 168-712. `home-nozones-night`: the roof above the sheet, x 0-330,
y 215-284 dp, measured by eye on the scale-1 render (the sheet's top is content-driven); to confirm when
`scripts/design-export.sh` renders the refs. Look for every board where the model fills the window
(zoomed, room, device, zone with its highlight) and for loading (the plan is projected from the manifest
with the viewer's camera, not the board's `ISO`).

| name | board | theme | state | check | masks (px at scale 2) |
|---|---|---|---|---|---|
| home-rest | house-view/hv-home-rest | light | content | pixel | status, model, nav |
| home-rest-night | house-view/hv-home-rest-night | dark | content | pixel | status, model, nav |
| home-pulled | house-view/hv-home-pulled | light | content | pixel | status, nav |
| home-pulled-night | house-view/hv-home-pulled-night | dark | content | pixel | status, nav |
| home-nozones-night | house-view/hv-home-nozones-night | dark | empty | pixel | status, roof, nav |
| home-offline-night | house-view/hv-home-offline-night | dark | error | pixel | status, nav |
| home-rest-tablet | house-view/hv-home-rest-tablet | light | content | pixel | status, model (2 rects, weather left open) |
| home-rest-night-tablet | house-view/hv-home-rest-night-tablet | dark | content | pixel | status, model (2 rects, weather left open) |
| home-zoomed | house-view/hv-home-zoomed | light | content | look | - |
| home-micoff | house-view/hv-home-micoff | dark | content | pixel | status, model, nav |
| zone-rest, zone-rest-night, zone-rest-night-tablet | house-view/hv-zone-* | light, dark, dark | content | look | - |
| zone-pulled-night | house-view/hv-zone-pulled-night | dark | content | pixel | status, nav |
| room-* (7) | house-view/hv-room-* | light by day, dark by night | content | look | - |
| device-* (3) | house-view/hv-device-* | light, dark, dark | content | look | - |
| loading-* (5) | house-view/hv-loading-* | light, dark for `-night` | loading | look | - |
| error-shown, -night, -tablet | house-view/hv-error-shown* | light, dark, light | error | pixel | status, model (plan; tablet 2 rects), nav on phone |
| menu-open-tablet | house-view/hv-menu-open-tablet | light | content | pixel | status, model right of the menu |

Theme rule: light theme over the day house, dark theme over the night house. Four boards with no `-night`
in the id show the night house and are checked dark: `hv-home-micoff`, `hv-room-pulled`, `hv-room-landscape`,
`hv-device-rest-tablet`. The mixed combinations follow `ly-home-mixed-night-a` and have no feature board.

## Open points (none blocks the plan)
1. Decision 11.5 (spec section 1), for the owner: the reset button shows at room and device level only
   after a hand move. The design review notes it narrows R-7.2, R-7.3; no board draws it at room or device level.
2. Bridge gaps for the renderer: a device close-up call (R-3.3, R-3.4) and setting a zone's rooms apart (R-18.3).
3. Spec gap 11.12: the switch of a room without a lamp (hidden or disabled) is not in the spec.
4. Spec OQ-26, OQ-27 (non-blocking, proposed answers drawn: actions stay in the home sheet; the weather tap
   does not move the camera or the sheet).
5. Cross-feature order of the pulled-up home sheet (spec 11.11): actions, scenes, rooms, zones (proposed;
   rooms before zones since 2026-11-30, R-20).
6. Settled 2026-11-30: weather R-5 now says the tablet's weather sits top left over the house, as on a
   phone, never in the panel; it agrees with R-11.6. `ly-home-*-tablet` and `qa-home-*-tablet` were redrawn
   the same way and `NowHead` was removed from the shared file.
