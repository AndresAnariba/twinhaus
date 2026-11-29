# Design: zones
Boards: claude-design/design/zones.jsx (`zn-*`, 31)   Visual spec: claude-design/design/13-zones-spec.md
Brief: claude-design/design/zones-brief.md   Design review: zones_design-review.md (round 2, Verdict: pass)
Visual check config: delivery/Phase_2_Design/zones.visual.json

Units: 1 board px = 1 dp, type in sp. Tokens and components carry their design names: `_system_Approved.md`
gives none of them a code name yet ("none yet", chosen in the foundation plan). `_inventory.md` does not
exist (`scripts/ds-inventory.sh`: "design system directory not found: core/designsystem/src/commonMain"),
so every base component is "new". Rendered and looked at (scale 1, `claude-design/preview/out/zones/`):
all 31 boards; pages in light and dark, day boards light, `-night` boards dark, plus `zn-zone-rest` dark
and `zn-zone-pulled-night` light (spec, intro). The house screens use house-view's frame (HouseScreen).

## Mapping summary
- Reused base components (`_system_Approved.md`, status new): Page (AppBar, `trailing`, `banner`
  offline, `tablet`), Text, Icon (`back`, `plus`, `chevron`), IconButton (plain, `disabled`; float via
  HouseScreen), Button (primary full: default, disabled flat, loading; secondary and quiet `control-sm`),
  Field (default, focus, error), Row (trailing `chevron`, `check`, `choice`; tone `danger`; `stale` via
  DeviceList), SectionTitle, Reason, ActionTile ("Add scene", `plus`), Dialog (two actions, `danger`),
  Snackbar (`over="canvas"`), Scrim, Banner (offline, via Page and HouseScreen), Sheet (handle; `peek`;
  `fit` with the keyboard), SidePanel, PanelHead (title, summary, no close, not lit), HouseScreen
  (StatusBar, TopControls `left="back"`, `marks` slot, `notice`, `over`, `stale`), Mic (`idle`,
  `disabled`, none while a zone is made), LightDot (via DeviceRow), Switch (via DeviceControl),
  light()/swatch() (via SceneTile).
- Reused shared domain components (outside `core:designsystem`; location: architect, system OQ-1):
  DeviceList (rows, not `lamps="tiles"`; `stale`; `more`), DeviceRow, DeviceControl, SceneTile
  (default, active, disabled).
- New components (local to `feature:zones`, made of base parts):
  - ZonePlan: the key plan with the zone's rooms in ink: width `size-tile` 56, the other rooms
    `border` 1 `outline`, no fill; the zone's rooms filled and stroked `text`; round joins, stroke not
    scaled. Input: the room polygons of `manifest.json` under the manifest's camera. List rows.
    Same drawing as rooms' KeyPlan with several rooms (shared change asked, spec 7).
  - ZoneList: Row per zone + the Reason or the empty block under it. Menu > Zones.
  - ZonePickPanel (board name `PickPanel`; renamed here only to avoid device-control's PickPanel):
    PanelHead + name form + message line + "Save zone" + the rooms as choice rows. Create or edit.
  - ZoneScenes (board name `Scenes`): the scenes block of a room in rooms (RoomBody), here for a zone
    (shared change asked, spec 7). A zone.
  - ZonePanel: PanelHead + ZoneScenes + the devices by room + edit and delete. A zone.
  - Not a component: `Marked` (the board's SVG stand-in for the viewer marking rooms; the app asks
    the viewer, see Notes for the plan) and the keyboard block (the system's keyboard).
- Missing tokens: none. Every length is a token or a sum of tokens.
- Raw values kept literal: sample lights `#FFD9A8` warm, `#FFF4E8` neutral, `#FF9A6B` amber, `#B79CFF`
  violet, `#FFB46B` ember (device data, spec 9); sample data in `LIGHT`, `USER`, `ROOMS`, `DEVICES`,
  `ZONES`, `LISTS`, `PICK`, `DRAFT`, `COPY` (fixtures copy them); not design values: `IMAGE`, `ISO`,
  `PLAN` (geometry), `SHOWN` 5, `SHOWN_TABLET` 6, `END`, `KEYBOARD` (how much a still shows).

## Screens

### Menu > Zones
Boards: zones/zn-list-content, -only, -offline, -limited, -long (each light and dark)
Spec: R-1.1 to R-1.4, R-5.1, R-14.1, R-14.3, R-16.1, R-18.1, R-18.2   Size: 412x915 dp, render scale 2
Layout (stateless ZonesContent = Page + ZoneList; the page frame of rooms: `rooms_Approved.md`, "Page frame"):
- Page (title "Zones" `type-headline`; AppBar back IconButton plain; `trailing` IconButton plain `plus`)
  - ZoneList: Row per zone, "Whole home" first, then created zones in creation order (R-1.2, R-1.4);
    title = name `type-body` one line ellipsis; subtitle `type-caption` `text-secondary` = the rooms by
    name in Menu > Rooms order joined ", " ("Every room" for "Whole home"); trailing = ZonePlan,
    `space-2`, Icon `chevron` `text-tertiary`; `hairline` between rows (and under the last when a
    Reason follows). No light dot, no state.
States:
- content: three zones. No loading state: drawn from the phone's copy at once (R-16, R-19).
- empty (`zn-list-only`, R-1.3): "Whole home" alone; under it, padding `space-6`, gap `space-4`: "A zone
  is two or more rooms that go together, with scenes of its own" `type-body` `text-secondary`, then
  Button secondary `control-sm` "New zone" (same action as the plus).
- not connected (`-offline`, R-14.1, R-14.3): Banner offline in the AppBar row; plus `disabled`
  (`opacity-disabled`); `space-2` under the last row a Reason "New zone" / "Home Assistant isn't
  connected, so zones can't be created or changed"; rows still open.
- not an administrator (`-limited`, R-18.1, R-18.2): as offline without the banner; Reason body "Sam is
  not an administrator in Home Assistant, so zones can't be created or changed from the app".
- long (`-long`): the name gives way with an ellipsis; ZonePlan and chevron never shrink.
Interactions:
- tap a row -> ZoneOpened(zoneId), navigate to A zone (R-7.1)
- tap plus or "New zone" -> NewZoneStarted, navigate to Create a zone (R-2.6)
- another phone saves or deletes a zone -> the list follows Home Assistant (R-16.2 to R-16.4, R-19)
- reconnect -> banner leaves, plus enabled, Reason gone (R-14.5); back -> onBack
Motion: pages like every page; banner, plus state and Reason swap `dur-state`, `ease`. Reduced: cross-fades.

### Create or edit a zone
Boards: zones/zn-pick-empty, -one, -typing, -taken, -shared, -noarea, -saving, -leave (light, day);
zn-pick-picked-night, zn-pick-list-night, zn-edit-content-night (dark, night)
Spec: R-2.1 to R-2.6, R-3, R-4.1, R-8.1, R-9.1, R-9.2, R-10.1, R-10.2, R-11.1, R-11.2, R-16.1, R-17.1 to R-17.3
Size: 412x915 dp, render scale 2
Layout (HouseScreen at home level, whole house in view, `left="back"`, no Mic; content ZonePickPanel):
- the viewer marks the picked rooms (R-2.5): one outline `border-focus` 2 `on-canvas` around the rooms
  together (touching rooms one shape), `on-canvas-fill` inside; never a state colour
- Sheet with handle, not peeking (as tall as its content); the app pads the model by its height
  - PanelHead: "New zone" / "Edit zone"; summary "Tap its rooms in the house", then the picked rooms
    in tap order joined ", "; no close
  - padding 0 `space-6`: Field "Name"; message line `type-caption`, one line, ellipsis, margin `space-2`
    top and `space-4` bottom, always kept (a blank when empty): help "A zone needs a name and two or more
    rooms" `text-secondary` while name or second room missing; error `danger`; note `text-secondary`
  - Button primary full "Save zone"; it never moves
  - pulled up (`-list-night`): SectionTitle "Rooms", Row per room in Menu > Rooms order, trailing
    `check` (picked) or `choice`; a room with no area is a Reason (name / "Goes with no area in Home
    Assistant, so it can't be in a zone"), min `size-row`, `hairline` under it inset `space-6`;
    padding-bottom `space-2`. Pulled height = the one of `zn-zone-pulled-night` (the sheet's upper stop)
- keyboard open (`-typing`): sheet stands on the keyboard (IME inset), model keeps the space above
States (line, button):
- empty, one (R-3.2, R-8.1): help; disabled flat. picked (R-2.4, R-4.1): blank; primary.
- taken (R-9.1, R-9.2): Field error, "Another zone already has this name" or "A room already has this
  name" `danger`. shared (R-17.2, R-17.3): both rooms marked; note "Bedroom and Office share an area,
  so they go together" until the next tap.
- noarea (R-17.1): nothing marked; Snackbar `over="canvas"` on the sheet's edge, its row to itself.
- saving (R-2.2, R-16.1): Button `loading`. edit (R-11): name and rooms filled, note "No changes yet",
  button disabled while unchanged.
- leave (R-10): Scrim + Dialog "Discard this zone?" / "It hasn't been saved", "Keep editing" quiet,
  "Discard" `danger`; editing: "Discard the changes?" / "Living area stays as it was".
Interactions:
- tap a room in the model or its row -> RoomToggled(roomId): add, second tap removes; no room opens,
  camera stays (R-2.1, R-2.3, R-2.4); shared area -> both together (R-17.2, R-17.3); no area -> notice (R-17.1)
- type -> NameChanged(text); "Save zone" -> SaveZone: name used keeps the screen (R-9); success closes
  to where it came from via graph lambda onZoneSaved (R-2.2, R-11, R-16.1)
- back with changes -> LeaveRequested, Dialog; "Discard" -> onBack, nothing saved (R-10.1, R-10.2)
Motion: a room's mark and the head's line `dur-state`; line swap, field state `dur-state`; Snackbar
`dur-state`, Dialog and Scrim `dur-panel`; camera does not move; `ease`. Reduced motion: cross-fades.

### A zone
Boards: zones/zn-zone-rest, -noscenes, -whole (light, day); zn-zone-rest-night, -pulled-night, -end-night,
-wholeend-night, -offline-night, -offlineend-night, -limited-night, -failed-night, -delete-night (dark)
Spec: R-5.1 to R-5.4, R-6.1 to R-6.4, R-7.1, R-7.2, R-11, R-12.1 to R-12.3, R-14.2 to R-14.4, R-18.3
Size: 412x915 dp, render scale 2
Layout (HouseScreen at home level, `left="back"`, Mic; the zone's rooms marked as above, R-12.3;
the same panel house-view opens for a zone, house-view R-18):
- Sheet: at rest `sheet-peek` (head + first line of scenes); pulled: the one upper stop
  - PanelHead: zone name; summary its rooms ("Every room" for "Whole home"); no close; not lit
  - ZoneScenes: SectionTitle "Scenes" + Button quiet `control-sm` "Edit" at its end (only with scenes;
    end padding `space-2`); grid 2 columns, gap `space-2`, padding 0 `space-6`: SceneTile per scene in
    creation order (applied last `active`), then ActionTile `plus` "Add scene"; no scenes: "No scenes
    yet" `type-caption` `text-secondary`, padding-left `space-2` (R-7.2)
  - per room with devices, Menu > Rooms order: SectionTitle room name + DeviceList rows (R-12.1)
  - created zone only, margin-top `space-6`: Row "Edit zone" / "Name and rooms", `chevron`; Row
    "Delete zone" tone `danger`, no divider; "Whole home": nothing (R-5.3, R-5.4)
States:
- offline (R-14.2 to R-14.4): Banner offline; model and mark `opacity-stale`; summary "Last known
  states"; SceneTile `disabled`; rows `stale`; Mic `disabled`; "Add scene", "Edit" stay; edit and
  delete one Reason "Edit or delete zone" / "Home Assistant isn't connected, so the zone can't be changed".
- limited (R-18.3): Reason body "Sam is not an administrator in Home Assistant, so the zone can't be changed from the app".
- failed (R-12.2): the row back; Snackbar `over="canvas"` "Couldn't switch off Floor lamp" beside the Mic.
- delete (R-6.3, R-6.4): Scrim + Dialog "Delete Living area?" / "Its 3 scenes are deleted with it. The
  rooms stay" (no scenes: "The rooms stay"), "Cancel" quiet, "Delete zone" `danger`.
Interactions:
- tap a SceneTile -> SceneApplied(sceneId) (R-7.1); "Add scene" -> onAddScene(zoneId), "Edit" -> onEditScenes(zoneId) (scenes)
- tap a control -> as rooms (optimistic, failure back + snackbar, R-12.2); tap a row -> DeviceOpened
- "Edit zone" -> navigate to Edit (R-11); "Delete zone" -> DeleteRequested, confirm -> DeleteZone, closes (R-6)
- another phone changes the zone -> follows Home Assistant (R-16.2 to R-16.4, R-19); back -> onBack
Motion: house screen and panel `dur-panel`; from the home panel only the content cross-fades; SceneTile,
Switch, `stale`, Row/Reason swap `dur-state`; camera does not move; `ease`. Reduced: cross-fades.

### Tablet (width 840 dp and more)
Boards: zones/zn-list-content-tablet (light, dark), zn-pick-picked-tablet (light), zn-zone-pulled-night-tablet (dark)
Spec: R-1.1, R-2, R-3, R-7.1, R-8, R-12   Size: 1280x800 dp, render scale 2
Layout:
- list: Page `tablet`, one column `content-max` 560 centred, as the phone
- create: SidePanel (`panel-width`, as device-control's tablet room panel) with ZonePickPanel and every
  room as a choice row at once; model beside it with the mark
- a zone: SidePanel with ZonePanel, every scene, then the devices running under the panel's edge; the
  list scrolls in the panel; Mic left of the panel
Below 840 dp the phone layout. Interactions and motion as on the phone.

## Variants
Masks are px at scale 2: status bar phone [0, 0, 824, 64], tablet [0, 0, 2560, 64]; phone navigation
handle [0, 1782, 824, 1830]. `pixel` for pages with fixed data and one-line text; `look` where text wraps
(Reason, empty body) or is cut with an ellipsis, and on every house screen (the 3D view is a WebView,
not in the screenshot test). Name = board id without `zn-`; `-dark` added for the second theme of a page.

| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| list-content / -dark | zones/zn-list-content | light / dark | content | pixel | status, nav |
| list-only / -dark | zones/zn-list-only | light / dark | empty | look | status, nav |
| list-offline / -dark | zones/zn-list-offline | light / dark | offline | look | status, nav |
| list-limited / -dark | zones/zn-list-limited | light / dark | not admin | look | status, nav |
| list-long / -dark | zones/zn-list-long | light / dark | long name | look | status, nav |
| list-content-tablet / -dark | zones/zn-list-content-tablet | light / dark | tablet | pixel | status |
| pick-empty, -one, -typing, -taken, -shared, -noarea, -saving, -leave | zones/zn-pick-* | light | as named | look | status |
| pick-picked-night, pick-list-night, edit-content-night | zones/zn-* | dark | as named | look | status |
| pick-picked-tablet | zones/zn-pick-picked-tablet | light | tablet | look | status |
| zone-rest, -noscenes, -whole | zones/zn-zone-* | light | as named | look | status |
| zone-rest-dark | zones/zn-zone-rest | dark | day house, dark theme | look | status |
| zone-rest-night, -pulled-night, -end-night, -wholeend-night, -offline-night, -offlineend-night, -limited-night, -failed-night, -delete-night | zones/zn-zone-* | dark | as named | look | status |
| zone-pulled-night-light | zones/zn-zone-pulled-night | light | night house, light theme | look | status |
| zone-pulled-night-tablet | zones/zn-zone-pulled-night-tablet | dark | tablet | look | status |

## Notes for the plan
- Bridge gap (spec 7): the viewer must mark several rooms at once, as one outline in a neutral ink
  (`on-canvas`, `on-canvas-fill`), without moving the camera; bridge 1.5 has `focusRoom` only. The same
  need as device-control's "Pick rooms" (in `clean`). A renderer change.
- Shared changes the spec asks for (spec 7, rule of two): KeyPlan taking several rooms (ZonePlan is the
  second copy); the scenes block shared with rooms (RoomBody); room marks, the keyboard block and a
  dialog on a scrim as HouseScreen props.
- Board against spec, for the owner (non-blocking): the zone's devices are drawn as rows
  (`DeviceList` without `lamps="tiles"`), while spec 3.3 says "the same row, summary and control as in
  Rooms" and rooms shows lamps as LampTile; and the zone's head stays unlit at night with lamps on and
  a scene applied (`zn-zone-rest-night`), while system OQ-3 makes every lit room or zone head draw
  LightBands. This mapping follows the boards.
- Not drawn (spec 8.6, 8.7): a save or delete that fails while connected, the connection dropping
  while a zone is made, a zone left with fewer than two rooms after a rebuilt model (R-15.1).
- Decisions for the owner to confirm (spec 8.3, 8.4, 8.8): rooms as choice rows while making a zone;
  all copy; room order inside a zone (Menu > Rooms order).
- Samples, not data: zone and room names, "Sam", device names and states, scene names and lights.

## Open questions
None blocking. The two board-against-spec points above go to the owner with the gallery.

## Changed in draw mode (2026-11-30), after this mapping
- The board-against-spec point above is fixed on the boards: the zone's devices use `DeviceList lamps="tiles"`
  (LampTile in two columns, as rooms and device-control), and the zone's head is lit (`PanelHead light`,
  `HouseScreen light`) with the lights of its lamps that are on: at night, none while not connected, none by
  day. Lines 20, 25, 123 and 128 ("not lit", "rows, not `lamps="tiles"`") read accordingly. Pulled-up still:
  7 devices (was 5), tablet 9 (was 6); `END.whole` 8 (was 9). Checks and masks unchanged.
- Not an administrator: "Add scene" and "Edit" of the scenes block are `disabled` (scenes R-33.2); on
  `zn-zone-limited-night` the block is above the scrolled end, so the render does not show it.
