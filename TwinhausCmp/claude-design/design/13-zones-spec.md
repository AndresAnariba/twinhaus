# 13 zones: the zones, a zone over the house, making one by tapping rooms

Boards: `zn-*` (31, `zones.jsx`): Menu > Zones 6 (one on a tablet), create or edit 12 (one on
a tablet), a zone 13 (one on a tablet).
Requirement ids: R-1 to R-12 and R-14 to R-19 of `zones` (R-13 was removed). No board of their
own, they are behaviour (section 5): R-6.2, R-14.5, R-15, R-16.2 to R-16.4, R-19. The menu
entry of R-1 is drawn by house-view (`hv-menu-*`).
New tokens: none.
New components: none shared. Local: `ZonePlan`, `Marked`, `ZoneList`, `PickPanel`, `Scenes`,
`ZonePanel`. Shared changes asked for: section 7.
Status: drawn 2026-11-29; design review round 1 worked in (all 8 findings, section 8.11); waits
for the second review and the owner.

Sections: 1 Menu > Zones, 2 Create or edit a zone, 3 A zone, 4 Tablet, 5 Interactions,
6 Motion, 7 Local compositions and gaps, 8 Decisions and open points, 9 Raw values.

The list is a page; a zone and the making of one are house screens (`00-foundation-spec.md`,
section 9, `HouseScreen`): a zone is a part of the house, so it is shown on the house. Day
boards were rendered in the light theme, night boards in the dark theme, and
`zn-zone-pulled-night` and `zn-zone-rest` in the other theme as well.

## 1 Menu > Zones (`zn-list-*`)

A `Page` named "Zones". Its one action stands at the end of the `AppBar`'s row
(`Page trailing`): an `IconButton` with `plus`, which starts a new zone (R-2.6).

One `Row` per zone, a `hairline` between them: "Whole home" first, then the created zones in
the order they were made (R-1.2, R-1.4).

| Part | What |
|---|---|
| title | the zone's name, `body`, one line, cut with an ellipsis |
| line under it | its rooms by name in the order of Menu > Rooms ("Hall, Living room"), `caption`, one line; "Whole home": "Every room" |
| end | `ZonePlan`, `space-2`, the chevron |

No state stands in this list and no light dot: a zone's row says which rooms it is. The
`ZonePlan` is the key plan of Rooms (`06-rooms-spec.md`, 1) with several rooms in ink:
`size-tile` wide, every room outlined in `outline`, the zone's rooms filled with `text`, so
they read as one shape.

| Board | State | Scenario |
|---|---|---|
| `zn-list-content` | three zones | R-1.1, R-1.2, R-1.4, R-16.1 |
| `zn-list-only` | no zone created: "Whole home" alone; under it in `body` `text-secondary` "A zone is two or more rooms that go together, with scenes of its own" and, `space-4` lower, a secondary `control-sm` button "New zone" (the same action as the plus) | R-1.3, R-5.1 |
| `zn-list-offline` | not connected: the quiet banner in the `AppBar`, the zones of the last connection, the plus at `opacity-disabled`; under the last zone a `Reason`: "New zone" / "Home Assistant isn't connected, so zones can't be created or changed". The rows still open | R-14.1, R-14.3 |
| `zn-list-limited` | not an administrator: the same without the banner: "Sam is not an administrator in Home Assistant, so zones can't be created or changed from the app" | R-18.1, R-18.2 |
| `zn-list-long` | a long name: cut before the plan; the plan and the chevron never give way | R-1.1 |

No loading state: the list is drawn from the phone's copy at once and follows Home Assistant
(R-16, R-19).

## 2 Create or edit a zone (`zn-pick-*`, `zn-edit-*`)

A house screen at home level: the whole house in view, so every room can be tapped. The
floating button top left is back. No mic while a zone is made. The model marks the tapped
rooms (R-2.5): a stand-in for the viewer's mark, one outline of `border-focus` in `on-canvas`
around the rooms together, with `on-canvas-fill` inside. Rooms that touch are one shape: the
walls between them carry no line, so "Whole home" is one line around the house. A zone is no state of the home, so the mark takes the ink of
the ground and never a state colour (the robot's picked rooms are `clean`).

The panel, top to bottom:

1. `PanelHead`: "New zone" or "Edit zone"; the line under it is "Tap its rooms in the house"
   and then the tapped rooms by name in the order tapped.
2. `Field` "Name".
3. `space-2` lower the place of one line of `caption`, always kept: the help "A zone needs a
   name and two or more rooms" only while one of them is missing, an error in `danger`, a
   note, "No changes yet" while an edited zone is as it was; otherwise the place is empty.
   `space-4` lower `Button` primary, full width, "Save zone". It never moves.
4. Pulled up (and always on a tablet): `SectionTitle` "Rooms" and every room as a choice row
   (`Row trailing="check"`, `"choice"`) in the order of Menu > Rooms: the sure way to pick and
   the one a screen reader has, as in "Pick rooms" of device-control. A room that goes with no
   area is a `Reason` in its place: the name and "Goes with no area in Home Assistant, so it
   can't be in a zone", at least `size-row` high and with the same `hairline` under it as a
   row. Pulled up, the sheet has the one height of section 3.

The sheet is as high as head, field, line and button, and the app pads the model by that
height; it has the handle because it pulls up to the rooms. With the keyboard open the sheet
stands on the keyboard and the model keeps the space above it (`zn-pick-typing`).

"Save zone" is the flat disabled button while the name is empty or fewer than two rooms are
tapped (R-3.2, R-8.1) and, when editing, while nothing was changed.

| Board | State | Scenario |
|---|---|---|
| `zn-pick-empty` | opened: nothing tapped, no name | R-2.6, R-3.1, R-3.2, R-8.1 |
| `zn-pick-one` | one room: marked, named in the head, not opened | R-2.1, R-2.3, R-2.5, R-8.1 |
| `zn-pick-picked-night` | two rooms and a name: "Save zone" is primary. A room that is in another zone is tapped like any other | R-2.1, R-2.2, R-2.4, R-2.5, R-4.1 |
| `zn-pick-typing` | the keyboard is open (a block in its place) | R-3 |
| `zn-pick-taken` | saved with a name that is used: field `error`, the line says "Another zone already has this name" or "A room already has this name" | R-9.1, R-9.2 |
| `zn-pick-shared` | a tap on a room whose area another room has: both are marked, the line says "Bedroom and Office share an area, so they go together" until the next tap; a second tap removes both | R-17.2, R-17.3 |
| `zn-pick-noarea` | a tap on a room that goes with no area: nothing is marked, a `Snackbar over="canvas"` on the sheet's edge: "Bathroom goes with no area in Home Assistant, so it can't be in a zone" | R-17.1 |
| `zn-pick-list-night` | pulled up: the rooms as choice rows | R-2.1, R-2.4, R-17.1 |
| `zn-pick-saving` | Home Assistant is asked: "Save zone" `loading` | R-2.2, R-16.1 |
| `zn-pick-leave` | back with something tapped or typed: `Dialog` "Discard this zone?" / "It hasn't been saved", "Keep editing" quiet and "Discard" as the `danger` button: in both dialogs of this feature the action that loses something is `danger` and the way out is quiet. When editing: "Discard the changes?" / "Living area stays as it was" | R-10.1, R-10.2 |
| `zn-edit-content-night` | "Edit zone" opened from a zone: its name in the field, its rooms marked | R-11.1, R-11.2 |

## 3 A zone (`zn-zone-*`)

A house screen at home level with the zone's rooms marked as in section 2 (R-12.3); back
leaves it. It is the panel house-view opens for a zone of the home panel (house-view R-18).
The mic is there as on every house screen.

The panel, top to bottom:

1. `PanelHead`: the zone's name; the line under it names its rooms ("Hall, Living room"),
   "Every room" for "Whole home", "Last known states" while not connected. No close button.
   While lamps of its rooms are on, the head is lit as every room or zone head (`PanelHead
   light`, system OQ-3): their lights in the top zone, the words on `surface`. On these boards
   that is the evening (by day the zone's lamps are off, as in house-view); none while not
   connected.
2. `SectionTitle` "Scenes" with the quiet `control-sm` button "Edit" at its end (only when
   the zone has scenes), then a grid of two columns, gap `space-2`: one `SceneTile` per scene
   of this zone in the order made, then the `ActionTile` "Add scene". The scene applied last
   is `active`. Without scenes: "Add scene" and beside it "No scenes yet" in `caption`
   (R-7.2). This is the block of a room in Rooms (`06-rooms-spec.md`, 2.3). Not an
   administrator: "Add scene" and "Edit" are `disabled`, the scenes still apply (scenes R-33.2).
   The sheet at rest (`sheet-peek`) holds the head and the first line of the grid, so two
   scenes can be applied without pulling.
3. The devices of its rooms, room by room in the order of Menu > Rooms: `SectionTitle` with
   the room's name, then its `DeviceList lamps="tiles"` as in Rooms: the lamps first as
   `LampTile`s in two columns, the other devices as rows (R-12.1, R-12.2). A room without devices has no section. A device that is not in the model
   yet stands with its room like the others.
4. Only for a created zone, `space-6` lower: `Row` "Edit zone" with the line "Name and rooms"
   and the chevron, then `Row` "Delete zone" in `danger`. When they can't be used, one
   `Reason` in their place: "Edit or delete zone" and why. "Whole home" has neither and
   nothing in their place (R-5.3, R-5.4).

The pulled-up sheet has one height on every board of this feature (the one of
`zn-zone-pulled-night`; in the app: the sheet's upper stop). Content that is shorter leaves
`surface` under its last thing. A notice (`Snackbar over="canvas"`) rides on the sheet's edge
as `Sheet notice` places it everywhere: in the mic's row, beside the mic; on the screens of
section 2, which have no mic, it has that row to itself.

| Board | State | Scenario |
|---|---|---|
| `zn-zone-rest` | at rest by day, no scene marked as applied | R-7.1, R-12.3 |
| `zn-zone-rest-night` | at rest at night, "Guests" applied | R-7.1, R-12.3 |
| `zn-zone-pulled-night` | pulled up: every scene, the devices of Hall and Living room | R-7.1, R-12.1, R-12.2 |
| `zn-zone-end-night` | scrolled to the end: "Edit zone", "Delete zone" | R-6.1, R-11, R-12.1 |
| `zn-zone-noscenes` | a zone without scenes; another zone's scenes are not here | R-7.2 |
| `zn-zone-whole` | "Whole home": every room marked | R-5.1, R-5.2 |
| `zn-zone-wholeend-night` | its end: the last device is the last thing | R-5.3, R-5.4 |
| `zn-zone-offline-night` | not connected: the banner, the model at `opacity-stale`, scene tiles `disabled`, rows `stale`; "Add scene" and "Edit" stay (scenes R-24) | R-14.3 |
| `zn-zone-offlineend-night` | its end: "Home Assistant isn't connected, so the zone can't be changed" | R-14.2, R-14.4 |
| `zn-zone-limited-night` | not an administrator: "Sam is not an administrator in Home Assistant, so the zone can't be changed from the app" | R-18.3 |
| `zn-zone-failed-night` | a command failed: the lamp's tile is back, a `Snackbar` on the sheet's edge names the device | R-12.2 |
| `zn-zone-delete-night` | `Dialog` "Delete Living area?" / "Its 3 scenes are deleted with it. The rooms stay", "Cancel" and the danger button "Delete zone"; a zone without scenes: "The rooms stay" | R-6.3, R-6.4 |

## 4 Tablet (`zn-*-tablet`), width 840 and more

| Board | What | Scenario |
|---|---|---|
| `zn-list-content-tablet` | the page in one column of `content-max` | R-1.1 |
| `zn-pick-picked-tablet` | the `SidePanel` beside the house: head, field, line, button and the rooms as choice rows, all at once | R-2, R-3, R-8 |
| `zn-zone-pulled-night-tablet` | the zone's panel beside the house: scenes, then devices running under the panel's edge; the list scrolls in the panel | R-7.1, R-12 |

Below 840 the phone layout is used.

## 5 Interactions

- A row of the list opens the zone (R-7.1). The plus, and "New zone" of the empty list, open
  section 2 (R-2.6).
- While a zone is made, a tap on a room adds it and a second tap removes it; the room is not
  opened and the camera stays (R-2.1, R-2.3, R-2.4). A choice row does the same. Rooms that
  share an area go together (R-17.2, R-17.3).
- "Save zone" asks Home Assistant; then the screen closes to where it came from, and the
  list and the home panel show the zone (R-2.2, R-11, R-16.1, house-view R-15.2). A name
  that is used keeps the screen open (R-9). Back with changes asks first; "Discard" leaves
  and nothing is saved (R-10).
- A tap on a scene tile applies the scene; "Add scene" and "Edit" belong to scenes (R-7).
- A control in a device row acts at once and follows Home Assistant; a failure goes back
  with the snackbar (R-12.2). A tap on a device row opens the device as house-view does.
- "Delete zone" asks first; confirmed, the screen closes and the zone has left the list and
  the home panel; its rooms stay everywhere else (R-6.1 to R-6.4).
- Another phone saves or deletes a zone: the list, an open zone and the home panel follow as
  soon as Home Assistant reports it; the last save counts (R-16.2 to R-16.4, R-19).
- On reconnecting the banner leaves, the plus is enabled and the `Reason` rows are rows
  again (R-14.5). After a rebuilt model a removed room has left every zone and a new room is
  in "Whole home" only (R-15).

## 6 Motion

- Opening a zone or the making of one: the page leaves and the house screen comes like every
  screen; the panel `dur-panel`. From the home panel only the panel's content cross-fades.
- A room's mark comes and goes in `dur-state`; the head's line changes with it.
- Scene tile (applied, disabled), switch, `stale`, the line under the field, rows turning
  into a `Reason`: `dur-state`. Snackbar and dialog as everywhere (`dur-state`, `dur-panel`).
- The camera does not move on these screens. Reduced motion: cross-fades only.

## 7 Local compositions and gaps

Local in `zones.jsx`: `ZonePlan` (inline SVG; in the app the room polygons of
`manifest.json` under the manifest's camera), `Marked` (a stand-in: it draws the rooms'
floor outlines over the render, so near walls cover part of them; the viewer marks the room
itself), `ZoneList`, `PickPanel`, `Scenes`, `ZonePanel`, and the block that stands for the
keyboard.

Shared changes asked for (nothing shared was edited):

| Change | Why |
|---|---|
| `KeyPlan rooms` in the shared file, taking one room or several | rooms and zones draw the same plan (rule of two); `ZonePlan` is the second copy |
| the block "Scenes" (title, "Edit", grid of `SceneTile`, "Add scene", "No scenes yet") shared, or taken from scenes | rooms and zones compose it the same way |
| a mark for rooms in `HouseScreen` (`marks` from room keys, with a tone) | device-control, vacuum and zones each draw `Picked` or `Marked` with the same geometry |
| the keyboard's block and a dialog on a scrim as `HouseScreen` props | ha-connection and zones build them locally |
| the viewer: mark several rooms without moving the camera, in a neutral ink | the bridge has `focusRoom` only; the same need as vacuum (`05-device-control-spec.md`, 11.3), here without a state colour |

## 8 Decisions and open points

1. The list is a page; a zone and the making of one are house screens. The spec asks for
   the zone's rooms highlighted in the 3D house (R-12.3) and house-view opens the same panel.
2. The plus is the page's action in the `AppBar`, as the spec says ("+"). When it can't be
   used it is greyed and the reason stands under the list.
3. Added, not in the spec: the rooms as choice rows while a zone is made (section 2.4), for
   reach and for a screen reader. For the owner to confirm.
4. Added copy, not in the spec: every sentence on these boards; names are never repeated in
   an error ("Another zone already has this name": the name stands right above).
5. A zone's row and head name its rooms, not their state; the state is in the device rows.
6. Open (spec gap): saving or deleting fails although Home Assistant is connected, and the
   connection drops while a zone is made. Not drawn. Proposed: the line under the field says
   "Couldn't save the zone in Home Assistant" and nothing is lost; without a connection
   "Save zone" is disabled with the reason in that line.
7. Open (spec gap): a zone that falls under two rooms (rooms removed by a rebuilt model,
   R-15.1). Not drawn.
8. Open: the order of rooms inside a zone. Drawn: the order of Menu > Rooms.
9. The sample home differs per board where a board needs it: Bathroom goes with no area on
   `zn-pick-noarea` and `zn-pick-list-night`, Bedroom and Office share an area on
   `zn-pick-shared`; elsewhere every room has its own area.
10. `SceneTile` is the shared one as it is at the time of a render; its look is not decided here.
11. Design review round 1 (2026-11-29), all 8 findings worked in: (1) the mark is one outline
    around the rooms together; (2) one height for the pulled-up sheet; (3) "No changes yet"
    when editing; (4) the help line only while it applies; (5) the `hairline` under the
    `Reason` of a room; (6) the tablet's list runs under the panel's edge; (7) the notice's
    place is the shared `Sheet notice`, written down in section 3, nothing redrawn; (8)
    "Discard" is `danger`.
12. The scenes of "Whole home" and "Living area" hold the same lights as in `scenes.jsx`
    (`SCENES.whole`, `SCENES.zone`), light for light, so one scene has one swatch on every board
    (scenes design review round 2, finding 5).
13. 2026-11-30, consistency with rooms and device-control: lamps as `LampTile`s (3.3), the lit
    head (3.1), and "Add scene" and "Edit" disabled for a non-administrator (3.2). The pulled-up
    sheet holds 7 devices, the tablet's panel 9. `zn-zone-limited-night` is scrolled to its end,
    so the disabled scenes block is not in its picture.

## 9 Raw values

Sample lights of lamps (device data, not design values), as in `rooms.jsx`:

| Value | File | What |
|---|---|---|
| `#FFD9A8` | `zones.jsx` | warm white |
| `#FFF4E8` | `zones.jsx` | neutral white |
| `#FF9A6B` | `zones.jsx` | amber |
| `#B79CFF` | `zones.jsx` | violet |
| `#FFB46B` | `zones.jsx` | ember, the warm end of `gradient-kelvin` |
