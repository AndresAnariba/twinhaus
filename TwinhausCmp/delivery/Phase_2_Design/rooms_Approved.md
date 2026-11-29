# Design: rooms
Boards: claude-design/design/rooms.jsx (23 boards, `rm-*`)   Visual spec: claude-design/design/06-rooms-spec.md
Brief: claude-design/design/rooms-brief.md   Design review: rooms_design-review.md (round 2, Verdict: pass)
Visual check config: delivery/Phase_2_Design/rooms.visual.json

Names: components and tokens are named as in `_system_Approved.md` (design names, every one
"new" / "missing", "none yet" in code); code names come from the foundation plan (phase 3).
`_inventory.md` does not exist: `scripts/ds-inventory.sh` stops ("design system directory not
found: core/designsystem/src/commonMain"). Local compositions keep the names of the board file.
Units: 1 board px = 1 dp, type in sp. Rendered and looked at: all 23 boards, light and dark,
scale 1 (46 renders); the rename boards and `rm-room-failed` again at scale 2 for the masks.

## Mapping summary
- Reused base components (`_system_Approved.md`): Page (AppBar with `light`, `compact`, `banner`,
  `over`; StatusBar, NavHandle), Row (trailing chevron and node; subtitle with `mark`; states
  default, selected, stale), SectionTitle, Reason, Text, Icon (back, close, chevron, plus, alert,
  offline, lamp, radiator, speaker, vacuum), IconButton (plain, fill; `over="light"`), Switch
  (`over="light"`, disabled), Button (primary full: default, disabled flat, loading; secondary and
  quiet `control-sm`), Field (focus, default, error), Note (caution, danger), Banner (offline),
  Snackbar (page), ActionTile ("Add scene"), LightDot (colour, tone, off, stale), Sheet
  (`peek={false}`, `handle={false}`), SidePanel (`fit`), Scrim, Spinner (via Button), light()
  (LightBands via AppBar, the light of a LampTile, the swatch of a SceneTile).
- Reused shared domain components (not `core:designsystem`; where they live: architect, system
  OQ-1): DeviceList `lamps="tiles"` (LampTile, DeviceRow, DeviceControl), SceneTile (default,
  active, disabled), LampPanel (sample content of the panel on top).
- New components (feature-local, made of base parts; stay in `feature:rooms`):
  - KeyPlan: the plan of the home as the model shows it, `size-tile` 56 wide, other rooms
    outlined (`border` 1 `outline`, no fill), this room filled and outlined in `text`, round
    joins, stroke not scaled. Input: the room polygons of `manifest.json` under the manifest's
    camera. Rooms list rows, "Show in the house" row.
  - RoomList: one Row per room (title, summary, LightDot of the brightest lit lamp or none,
    trailing KeyPlan + `space-2` + chevron). Rooms list, tablet list pane.
  - RoomBody (with Scenes): the content of a room's page (section "A room").
  - RenameForm: Field + the message place (`size-control` 48 high) + "Save name". Rename.
  - Panes: tablet list beside room (section "Tablet").
- Missing tokens: none beyond the system mapping (all are "missing" there until phase 3).
- Raw values kept literal: sample lamp lights `#FFD9A8` warm, `#FFF4E8` neutral, `#FF9A6B`
  amber (device data, `06-rooms-spec.md` section 10); the example home's plan (`PLAN`, metres and
  projection, geometry from the manifest, not a design value).

## Page frame (every screen of this feature)
Page on `page`, one column `content-max` 560 centred; AppBar: back IconButton plain
(`size-control` 48) in a row `size-row` 64, padding 0 `space-3`, gap `space-1`; the name in
`type-headline`, padding `space-2` `space-6` `space-4`; compact (scrolled): the name in
`type-title` in the row, one line, ellipsis. Banner offline at the end of the AppBar row.
Rows directly on `page`: min height `size-row`, padding `space-2` `space-6`, gap `space-4`,
title `type-body` (one line, ellipsis), subtitle `type-caption` `text-secondary`, hairline
`border` 1 `hairline` inset `space-6`. SectionTitle: `type-caption` `text-secondary`, padding
`space-6` `space-6` `space-2`. No house on these screens. Content edge to edge, system insets.

## Screens

### Rooms (list)
Board: rooms/rm-list-content, rm-list-offline, rm-list-long; each light and dark
Spec: R-1.1, R-11.1, R-12.1, R-13.1, R-13.2, R-14.1, R-25.1   Size: 412x915 dp, render scale 2
Layout (stateless RoomsContent):
- Page (title "Rooms"; offline: banner "offline")
  - RoomList: Row per room of the model, alphabetical by the shown name (R-14.1); title = area
    name, or the model's name for a room with no area ("Hall", R-13.2); subtitle = the room's
    summary as in the room panel head ("4 lights on, 19.5°, 2 speakers playing"), "No devices
    yet" without devices; mark = LightDot of the brightest lamp that is on, none when no lamp is
    on ("Lights off ..."); trailing = KeyPlan, `space-2`, chevron `text-tertiary`; hairline
    between rows, none after the last.
States:
- content only; no loading and no empty state (the rooms come from the model).
- not connected (R-12.1, R-25.1): Banner "Not connected" (quiet: `surface`, `shadow-1`,
  hairline, icon offline, `type-label` `text-secondary`); rows `stale` (words readable, the dot
  at `opacity-disabled`); rows still open.
- long (`rm-list-long`): title and summary each one line with an ellipsis; KeyPlan and
  chevron never shrink.
Interactions:
- tap a row -> OpenRoom(roomId), navigate inside the feature (R-1.1)
- states follow Home Assistant while the page is open (R-2.3)
- back -> onBack
Motion: pages like every page of the app; `stale` and the banner change in `dur-state`, `ease`.

### A room
Board: rooms/rm-room-content, -scrolled, -empty, -noarea, -offline, -offlineend, -long, -limited,
-failed; each light and dark   Size: 412x915 dp, render scale 2
Spec: R-2 to R-5, R-6.1, R-6.2, R-7.1, R-8.1, R-9, R-11.2, R-12.1 to R-12.3, R-13.2, R-15, R-18.1, R-19, R-20, R-23, R-24.1, R-25.1, R-26
Layout (stateless RoomContent = Page + RoomBody; shared parts keep their own values):
- Page (title = room name; compact when scrolled; offline: banner; `light` = the lights of the
  lamps that are on, in lamp order; none offline): AppBar light = LightBands from the top of the
  screen to under the name, bottom corners `radius-lg`, name, back (IconButton `over="light"`)
  and status bar in `on-light`, `space-2` below. No lamp on / no lamps / offline: plain (R-26.2)
- Row "Show in the house", trailing KeyPlan + `space-2` + chevron, no divider (R-24.1)
- SectionTitle "Scenes" + Button quiet `control-sm` "Edit" at its end (only with scenes; end
  padding `space-2`); grid 2 columns, gap `space-2`, padding 0 `space-6`: SceneTile per scene
  in creation order (applied last: `active`), then ActionTile plus "Add scene"; no scenes:
  "No scenes yet" `type-caption` `text-secondary`, padding-left `space-2` (R-6, R-7.1, R-20.2)
- SectionTitle "Devices"; DeviceList lamps="tiles": LampTile in 2 columns (gap `space-2`) in
  their light, then DeviceRow + DeviceControl per other device; unavailable: "Unreachable",
  control disabled (R-2, R-11.2, R-15, R-23)
- SectionTitle "Not in the model yet" + DeviceList of those devices (R-5.1, R-5.2)
- `space-6` lower: Row "Rename" / "Changes the name in Home Assistant", chevron, no divider; or
  Reason with the words of `06-rooms-spec.md` section 2 (not admin R-9, offline R-12.3, no area)
States:
- empty (R-20.1): "No devices in this room yet" `type-body` `text-secondary`, `space-4` lower
  Button secondary `control-sm` "Devices and model"; padding 0 `space-6`.
- not connected (R-12.1, R-12.2, R-25.1): banner, plain head, rows `stale` with controls
  disabled, LampTile grey with a stale LightDot, SceneTile `disabled`; "Add scene", "Edit",
  "Show in the house" stay enabled; Rename is a Reason.
- failed (R-4): the row is back in its earlier state; Snackbar "Couldn't switch off Floor
  lamp", `space-4` from the sides and `space-4` above the navigation bar.
- long (`rm-room-long`): the compact name gives way with an ellipsis; the banner keeps its size.
Interactions:
- tap a control -> ToggleDevice / PauseSpeaker ...: optimistic, then reported; failure: back +
  snackbar (R-3.1 to R-3.3, R-4.1, R-4.2); the model follows (R-17.1)
- tap a device (not its control) -> OpenDevice(deviceId), panel on top (R-16.1)
- tap a scene tile -> ApplyScene(sceneId) (R-18.1)
- "Add scene" -> onAddScene(roomId), "Edit" -> onEditScenes(roomId) (scenes) (R-7, R-19)
- "Show in the house" -> onShowInHouse(roomId) (R-24.1); "Devices and model" ->
  onOpenDevicesAndModel (R-20.1); "Rename" -> Rename (R-8); reconnect: all back (R-12.4)
Motion: Switch, SceneTile, `stale`, Row/Reason swap, failed control and snackbar in `dur-state`;
"Show in the house": page leaves, then camera in `dur-camera`; `ease`. Reduced: cross-fades.

### Device controls on top
Board: rooms/rm-room-device (light, dark)   Spec: R-16.1, R-16.2   Size: 412x915 dp, scale 2
Layout: the room page under Scrim (`scrim`); Sheet without handle, not peeking (as tall as
its content), `surface`, top corners `radius-lg`, hairline top, `shadow-2`; inside the device
panel of device-control (sample: LampPanel at rest, `dc-lamp-rest-night`; every kind uses its
own panel). The model is not shown.
Interactions: close button, back or a tap on the scrim -> CloseDevice; the room is as before,
same scroll position (R-16.2).
Motion: sheet and scrim in `dur-panel`, `ease`; reduced motion: cross-fade.

### Rename a room
Board: rooms/rm-rename-content, -typed, -saving, -empty, -taken, -shared, -failed (light, dark)
Spec: R-8.1, R-8.2, R-10.1, R-10.2, R-21.1, R-21.2, R-22.1   Size: 412x915 dp, scale 2
Layout (stateless RenameRoomContent = Page + RenameForm):
- Page (title "Rename " + the room's current name, also after the field was emptied)
  - padding 0 `space-6`: Field "Name in Home Assistant" (label `type-caption`
    `text-secondary`, `space-1` above the box; box `size-control` 48, `radius-sm`, padding 0
    `space-4`; edge `border` 1 `outline`, focus `border-focus` 2 `inverse`, error 2 `danger`)
  - `space-4` lower the message place, always `size-control` 48 high: the help line
    `type-caption` `text-secondary` "The area in Home Assistant gets this name too", or the
    error `type-caption` `danger`, or a Note (icon alert `size-icon-sm`, title `type-label` in
    the tone, body `type-caption` `text-secondary`, gap `space-2`)
  - `space-6` lower Button primary full "Save name"; it stands at the same height in all states
States (message place, button):
- content: help; disabled flat (name unchanged) (R-8.1). typed: help; default (R-8.1, R-8.2)
- saving: help; field at rest (default), button `loading` (R-8.1)
- empty: Field error, "Enter a name for the room" (R-21.1)
- taken: Field error, "Another area in Home Assistant is already called Office" (R-21.2)
- shared: Note caution "Two rooms get this name" / "Bedroom and Office of the model share this
  area", from the moment the page opens (R-22.1)
- failed: field default (not marked), Note danger "Couldn't rename it in Home Assistant" /
  "The name stays Living room" (R-10.1, R-10.2)
Interactions:
- type -> NameChanged(text); "Save name" enabled when it differs from the current name
- tap "Save name" -> SaveRoomName; empty / taken refused without a request; success closes
  the page and every place shows the new name (R-8.2, R-22.2); failure keeps the old name
- back -> onBack. The keyboard is open and not drawn; "Save name" stays above it (IME inset).
Motion: message swap and field state in `dur-state`, `ease`; spinner one turn per second,
linear. Reduced motion: cross-fades only.

### Tablet (width 840 dp and more)
Board: rooms/rm-room-content-tablet, rm-room-device-tablet, rm-rename-typed-tablet (light,
dark)   Spec: R-1.1, R-2.1, R-6.1, R-8.1, R-16.1   Size: 1280x800 dp, scale 2
Layout (Panes): two columns centred: list `panel-width` 400 (AppBar with back, "Rooms",
RoomList), a vertical hairline `border` 1 `hairline` from under the status bar, the room
`content-max` 560 (AppBar without back, the room's name as `type-headline`, tinted as on a
phone, then RoomBody). The open room in the list is Row `selected` (band of `fill`,
`radius-sm`, margin 0 `space-3`, no chevron, no hairline). Opening Rooms shows the first room.
- device on top: Scrim over the whole screen; SidePanel `fit` (`panel-width`, `surface`,
  `radius-lg`, `shadow-2`, hairline, padding-top `space-6`, bottom `space-2`) at the top of the
  room's pane (`space-2` under the status bar), right edge `space-4` inside the pane.
- rename: RenameForm in the room's pane; head "Rename Living room", IconButton plain close at
  the end of the pane's head (the list's back arrow is the only one).
Below 840 dp the phone layout; tablet portrait: one column of `content-max`, centred.
Interactions: as on the phone; a list row changes the room in the right pane; close -> back
to the room. Motion: as on the phone; the panel and the scrim in `dur-panel`.

## Variants
Masks are px at scale 2. Status bar [0, 0, W, 64] (`board-status` 32); phone navigation
handle [0, 1782, 824, 1830] (`board-nav` 24). The text caret and the spinner are masked where
drawn (still on the board, moving in the app).
`pixel` for pages with fixed data and one-line text; `look` where text wraps or is cut with an
ellipsis (depends on the text engine) and where another feature's panel lies on top.

| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| list-content / -dark | rooms/rm-list-content | light / dark | content | pixel | status, nav |
| list-offline / -dark | rooms/rm-list-offline | light / dark | offline | pixel | status, nav |
| list-long / -dark | rooms/rm-list-long | light / dark | long text | look | status, nav |
| room-content / -dark | rooms/rm-room-content | light / dark | content | pixel | status, nav |
| room-scrolled / -dark | rooms/rm-room-scrolled | light / dark | scrolled | pixel | status, nav |
| room-empty / -dark | rooms/rm-room-empty | light / dark | empty | pixel | status, nav |
| room-noarea / -dark | rooms/rm-room-noarea | light / dark | no area | look | status, nav |
| room-offline / -dark | rooms/rm-room-offline | light / dark | offline | pixel | status, nav |
| room-offlineend / -dark | rooms/rm-room-offlineend | light / dark | offline, end | pixel | status, nav |
| room-long / -dark | rooms/rm-room-long | light / dark | long name | look | status, nav |
| room-limited / -dark | rooms/rm-room-limited | light / dark | not admin | look | status, nav |
| room-failed / -dark | rooms/rm-room-failed | light / dark | error | pixel | status, nav |
| room-device / -dark | rooms/rm-room-device | light / dark | panel on top | look | status, nav |
| rename-content / -dark | rooms/rm-rename-content | light / dark | content | pixel | status, nav, caret [240,384,268,432] |
| rename-typed / -dark | rooms/rm-rename-typed | light / dark | typed | pixel | status, nav, caret [176,384,204,432] |
| rename-saving / -dark | rooms/rm-rename-saving | light / dark | loading | pixel | status, nav, spinner [384,652,440,700] |
| rename-empty / -dark | rooms/rm-rename-empty | light / dark | error | pixel | status, nav |
| rename-taken / -dark | rooms/rm-rename-taken | light / dark | error | pixel | status, nav |
| rename-shared / -dark | rooms/rm-rename-shared | light / dark | notice | pixel | status, nav, caret [206,384,234,432] |
| rename-failed / -dark | rooms/rm-rename-failed | light / dark | error | pixel | status, nav |
| room-tablet / -dark | rooms/rm-room-content-tablet | light / dark | tablet | pixel | status [0,0,2560,64] |
| device-tablet / -dark | rooms/rm-room-device-tablet | light / dark | tablet, panel | look | status [0,0,2560,64] |
| rename-tablet / -dark | rooms/rm-rename-typed-tablet | light / dark | tablet | pixel | status, caret [1298,384,1326,432] |

## Notes and open points (non-blocking)
- Spec text against the shared code: `06-rooms-spec.md` section 2 calls the tinted head "a flat
  band ... one band per different light"; the shared AppBar `light` draws LightBands (light()
  `top`, `deep` fading in) with bottom corners `radius-lg`, as the renders show. The mapping
  follows the shared code (foundation spec section 8).
- Pixel checks on tinted heads, lamp tiles and scene swatches need the OKLCH port of `light.js`
  to give the same colours (`_system_Approved.md`, Notes "Colour math").
- Open from the spec (9.6): which light the list's dot shows with several lamps on; drawn:
  the brightest lamp. Added copy not in the spec: `06-rooms-spec.md` 9.5.
- For the orchestrator (spec 9.4): renaming is a page here and a field on the room's page in
  Devices and model (`dl-room-content`).
- Not drawn: the keyboard on the rename page; the scene editor and the scene list (scenes).
- Samples, not data: room names, summaries, "Sam", "Upstairs", the lamp panel's content.
