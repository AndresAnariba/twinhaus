# 06 rooms: the rooms, a room with its scenes and devices, renaming

Boards: `rm-*` (23, `rooms.jsx`): list 3, a room 10, rename 7, tablet 3.
Requirement ids: R-1 to R-26 of `rooms` (R-2.3, R-3.2, R-3.3, R-12.4 and R-17 have no board
of their own: they are behaviour, section 6).
Spec update 2026-11-29 (R-15.2, R-26): section 2 redrawn in place (tinted head, lamp tiles,
scene swatches), no board added, no id changed. On a tablet the tint fills the head of the
room's pane only (`rm-room-content-tablet`).
New tokens: `on-light`, `on-light-fill` (shared; `00-foundation-spec.md`, section 8, "Light as a surface").
New components: none shared. Local: `KeyPlan`, `SceneTile` (a stand-in until scenes draws its
own), `Reason`, `Panes`. Shared changes asked for: section 8.
Status: drawn 2026-11-29; design review round 1 worked in (all 12 findings; the shared parts
of findings 1, 2 and 12 are asked for in section 8); waits for the second review and the owner.

Sections: 1 Rooms, 2 A room, 3 Device controls on top, 4 Rename a room, 5 Tablet,
6 Interactions, 7 Motion, 8 Local compositions and gaps, 9 Decisions and open points,
10 Raw values.

Every screen is a page (`00-foundation-spec.md`, section 9): `AppBar` with back and the name
as `headline`, rows directly on `page`, gutter `space-6`. No house on these screens; the
house is one tap away ("Show in the house"). Each board is rendered in both themes.

## 1 Rooms (`rm-list-*`)

One `Row` per room of the model, alphabetical by the name shown (R-13.1, R-14.1), a
`hairline` between them. A room shows its area's name from Home Assistant; a room that goes
with no area shows the model's name (R-11.1, R-13.2; "Hall" on the boards).

| Part | What |
|---|---|
| title | the room's name, `body`, one line, cut with an ellipsis |
| line under it | the same summary as the head of the room panel ("4 lights on, 19.5°, 2 speakers playing"), `caption`, one line, cut with an ellipsis; a room without devices: "No devices yet" |
| dot before the line | one `LightDot`: the light of the brightest lamp that is on. No lamp on: no dot (the line says "Lights off"), so a dot always means light |
| end | `KeyPlan` (section 8), `space-2`, the chevron |

The key plan is the plan of the home as the model shows it (the same projection as the
loading drawing, `hv-loading-plan`), `size-tile` wide, every room outlined in `outline`,
this room filled with `text`. It says where the room is; it carries no state.

| Board | State | Scenario |
|---|---|---|
| `rm-list-content` | content | R-1.1, R-11.1, R-13.1, R-13.2, R-14.1 |
| `rm-list-offline` | not connected | the quiet banner "Not connected" in the `AppBar` (R-25.1); the lines are the last known ones, the dots step back (`Row state="stale"`); the rows still open (R-12.1) |
| `rm-list-long` | a long name, a long summary | each stays on one line and ends with an ellipsis before the key plan; the plan and the chevron never give way | R-1.1, R-11.1 |

There is no loading and no empty state: the rooms come from the model, which the app has.

## 2 A room (`rm-room-*`)

Top to bottom:

1. `AppBar`: back, the room's name as `headline`; once scrolled, compact: the name in `title`
   on one line. Beside the connection banner the name gives way and is cut with an ellipsis;
   the banner keeps its size (`rm-room-long`).
   Since 2026-11-29 (R-26): with lamps on, the head is tinted with their light (`Page light`,
   `AppBar light`; `00-foundation-spec.md`, section 8, "Light as a surface"): a flat band from
   the top of the screen to under the name, one band per different light in the order of the
   lamps, the name, the back arrow and the status bar in `on-light`, `space-2` before the first
   row; scrolled, the compact bar keeps the tint. With no lamp on, in a room without lamps and
   while not connected the head is as it was (R-26.2; `rm-room-empty`, `rm-room-offline`).
   There is still no switch and no brightness for the room in the head (OQ-12).
2. Row "Show in the house" with the key plan and the chevron (R-24.1).
3. `SectionTitle` "Scenes"; at its end, on the same line, a quiet `control-sm` button
   "Edit" (only when the room has scenes). Under it a grid of two columns, gap `space-2`:
   one `SceneTile` per scene of this room in the order they were made (R-6.1, R-6.2), then
   the `ActionTile` "Add scene" with the plus (R-7.1). A scene tile shows the lights of the
   scene as one round swatch (flat bands, one per different light; since 2026-11-29, it was
   three dots) and its name; the scene applied last keeps its `fill` and gets a ring of
   `border-focus` in `text` (the look of a focused `Field`), so the ground under its swatch
   does not change (scenes R-26). A tap applies the scene (R-18.1).
   Without scenes: "Add scene" alone and beside it "No scenes yet" in `caption` (R-20.2).
   Not an administrator: "Add scene" and "Edit" are `disabled`; the scenes still apply and the
   reason stands where scenes are listed (`sc-list-limited`; scenes R-33.2).
4. `SectionTitle` "Devices", then the devices as in the room panel (`dc-room-*`; R-2.1, R-2.2,
   R-11.2, R-15.1): the lamps first as `LampTile` in two columns, each in its current light,
   off lamps grey, each with its switch (R-15.2; `DeviceList lamps="tiles"`), then one
   `DeviceRow` per other device with the same summary and control. A device Home Assistant
   reports as unavailable says "Unreachable" and its control is disabled (R-23.1, R-23.2;
   "Uplight", a grey tile).
5. `SectionTitle` "Not in the model yet" and the devices added later in Home Assistant, the
   same tiles and rows, controllable (R-5.1, R-5.2).
6. `space-6` lower: Row "Rename", line "Changes the name in Home Assistant", chevron (R-8).
   When renaming is not possible the row is a `Reason`: "Rename" in `text-tertiary` and the
   reason under it in `caption` `text-secondary`, no chevron.

| Reason | Words | Scenario |
|---|---|---|
| not an administrator | "Sam is not an administrator in Home Assistant, so the room can't be renamed from the app" | R-9.1, R-9.2 |
| not connected | "Home Assistant isn't connected, so the room can't be renamed" | R-12.3 |
| no area | "Hall goes with no area in Home Assistant, so it keeps the model's name and can't be renamed" | the words of `dl-room-noarea` |

A room without devices keeps the `SectionTitle` "Devices"; under it "No devices in this
room yet" in `body` `text-secondary` and, `space-4` lower, a secondary `control-sm` button
"Devices and model" (R-20.1). No `title` role: on a page the sections carry the structure,
so both empty sentences are quiet (the panel's `StateBlock` of `dc-room-empty` is not used here).

| Board | State | Scenario |
|---|---|---|
| `rm-room-content` | content, "Evening" applied, one lamp unreachable; the head tinted, lamps as tiles in their light, scenes as swatches | R-2, R-3, R-6.1, R-7.1, R-11.2, R-15.1, R-15.2, R-18.1, R-19, R-23, R-24.1, R-26.1 |
| `rm-room-scrolled` | the end of the page; the compact head keeps the tint | R-5.1, R-5.2, R-8.1 |
| `rm-room-empty` | no devices, no scenes; the head as it was | R-20.1, R-20.2, R-26.2 |
| `rm-room-noarea` | no area, no scenes | R-13.2, R-20.2 |
| `rm-room-offline` | not connected: the banner, a plain head, grey lamp tiles with the last light as a stepped-back dot, every row `stale` with its control disabled, scene tiles disabled (label `text-tertiary`, swatch at `opacity-disabled`); "Add scene", "Edit" and "Show in the house" stay (scenes R-24) | R-12.1, R-12.2, R-25.1 |
| `rm-room-offlineend` | the end of that page | R-12.3 |
| `rm-room-long` | a long name, scrolled, not connected: the name is cut beside the banner | R-11.1, R-25.1 |
| `rm-room-limited` | not an administrator, the end of the page; above it, out of the picture, "Add scene" and "Edit" are disabled (scenes R-33.2) | R-9.1, R-9.2 |
| `rm-room-failed` | a command failed: the row shows the state from before, a `Snackbar` "Couldn't switch off Floor lamp" `space-4` above the navigation bar | R-4.1, R-4.2 |

## 3 Device controls on top (`rm-room-device`)

A tap on a device row (not on its control) opens the device panel of device-control over the
room: on a phone a `Sheet` without handle over `Scrim`, as tall as its content (R-16.1). The
close button, back or a tap on the scrim closes it and the room is as before, at the same
scroll position (R-16.2). The panel on the board is sample content (`dc-lamp-rest-night`);
every kind uses its panel from device-control. The model is not shown here.

## 4 Rename a room (`rm-rename-*`)

A page whose `headline` names the room: "Rename Living room" (the name the room has, also
after the field was emptied). `Field` "Name in Home Assistant" with the name in it, in
focus; `space-4` lower the message place; `space-6` lower `Button` primary, full width,
"Save name". The button is disabled (flat, as every disabled primary button) while the name is the one the room has.

The message place is always `size-control` high and holds one thing: the help line
(`caption`), an error (`caption` in `danger`) or a `Note` of two lines. "Save name" stands
at the same height in every state and never moves under the finger.

| Board | State | In the message place | Scenario |
|---|---|---|---|
| `rm-rename-content` | opened, the name as it is, "Save name" disabled | "The area in Home Assistant gets this name too" | R-8.1 |
| `rm-rename-typed` | a new name, "Save name" `inverse` | the same | R-8.1, R-8.2 |
| `rm-rename-saving` | Home Assistant is asked: "Save name" `loading`, the field at rest | the same | R-8.1 |
| `rm-rename-empty` | saved with nothing in the field: field `error`, nothing is saved | "Enter a name for the room" | R-21.1 |
| `rm-rename-taken` | another area has the name: field `error`, nothing is saved | "Another area in Home Assistant is already called Office" | R-21.2 |
| `rm-rename-shared` | two rooms go with the area, from the moment the page opens | `Note` in `caution`: "Two rooms get this name" / "Bedroom and Office of the model share this area" (the model's names tell them apart) | R-22.1 |
| `rm-rename-failed` | Home Assistant rejected it; the field is not marked, the name in it is not wrong | `Note` in `danger`: "Couldn't rename it in Home Assistant" / "The name stays Living room" | R-10.1, R-10.2 |

The keyboard is open on this page and is not drawn; "Save name" stays above it.

After a save that worked the page closes and the room, the list and every other place show
the new name (R-8.2, R-22.2).

## 5 Tablet (`rm-*-tablet`), width 840 and more

The list and the room stand side by side, centred: the list in a column of `panel-width`,
a `hairline` from top to bottom, the room in a column of `content-max`. The list keeps its
`AppBar` with back; the room's pane has its name as `headline` at the same height and no
back: the only back arrow on the screen is the list's, and it leaves Rooms. The open room
lies on a piece of `fill` (`radius-sm`, `space-3` from the pane's edges, its text on the
gutter like every row), has no chevron and no hairline around it; its key plan stays in
the column of the others. Opening Rooms shows the first room of the list.

What opens on top stands in the room's pane, never on the empty page beside the columns.

| Board | What | Scenario |
|---|---|---|
| `rm-room-content-tablet` | the list beside the room | R-1.1, R-2.1, R-6.1 |
| `rm-room-device-tablet` | the device panel as `SidePanel fit` over `Scrim`, at the top of the room's pane, its right edge `space-4` inside the pane's right edge | R-16.1 |
| `rm-rename-typed-tablet` | the rename form takes the room's pane; it closes with a close button at the end of the pane's head, where the device panel has its own | R-8.1 |

Below 840 the phone layout is used; on a tablet in portrait the column is `content-max`, centred.

## 6 Interactions

- A row of the list opens the room (R-1.1). The states in the list and in the room follow
  Home Assistant while the page is open (R-2.3).
- A control in a device row acts at once: the row shows the new state before Home Assistant
  answers (R-3.1, R-3.2), then the state it reports (R-3.3). On a failure the row goes back
  and the snackbar names the device (R-4). The model shows the same states when the user
  goes back to Home (R-17.1).
- A tap on a scene tile applies the scene (R-18.1). "Add scene" starts a new scene for this
  room (R-7.1, R-7.2). "Edit" opens the room's scenes for editing, renaming and deleting
  (R-19.1 to R-19.3); that list and the editor are drawn by scenes.
- "Show in the house" opens Home at this room's level (R-24.1).
- "Rename" opens section 4 (R-8). On reconnecting the banner leaves, the rows and the
  controls are enabled again and "Rename" is a row again (R-12.4).

## 7 Motion

- Pages come and go like every page of the app. The sheet, the panel and the scrim: `dur-panel`.
- Switch, scene tile (applied, disabled), `stale`, and the change between "Rename" as a row
  and as a reason: `dur-state`.
- A failed command: the control goes back in `dur-state`; the snackbar comes in `dur-state`.
- "Show in the house": the page leaves, then the model moves to the room in `dur-camera`.
- Reduced motion: cross-fades only.

## 8 Local compositions and gaps

Local in `rooms.jsx`: `KeyPlan` (inline SVG; in the app the room polygons of
`manifest.json` under the manifest's camera, drawn with `outline` and `text`), `SceneTile`,
`Reason`, `Panes`, and the sample `LampPanel`.

Shared pass (2026-11-29): every change in the table below was made (`00-foundation-spec.md`,
section 8, "Shared pass"). `SceneTile` and `Reason` are shared; the device rows are
`DeviceList` (a playing speaker now has its second line, a radiator's target is `body`); the
panel on top is the shared `LampPanel`; the open room on a tablet is `Row state="selected"`;
`Row` cuts its title itself; the off dot is flat, so "neutral white" and "off" stay apart
(closes 9.7); renaming is this feature's page everywhere (closes 9.4). Not taken up, same
look as before: the key plan still ends the row, "Show in the house" is still a row.

Shared changes asked for (the record):

| Change | Why |
|---|---|
| the device rows of the room panel (row, control, the two-line summary of a playing speaker) and the device panels of `device-control.jsx` on `TH` | rooms shows the same rows and panels (rule of two); here they are sample content and a speaker's second line is missing |
| `SceneTile` in the shared file, or taken from scenes | rooms, scenes and zones show scene tiles; the one here is a stand-in |
| `Row state="selected"` | the open room on a tablet is a `Row` on a local piece of `fill` (section 5); the look belongs in `Row` |
| `LightDot`: a ring that separates a near-white light from the hollow "off" dot on `page` and on `fill` | review finding 1: "neutral white" and "off" look alike in the light theme (device rows, the "Read" tile); rooms only stopped using the hollow dot in its list |
| the applied look of a scene tile | review finding 2: drawn here as a ring; scenes or the shared file decides |
| `Row title` on one line with an ellipsis | rooms passes a clipped node as the title |
| `Row leading` as a node | the key plan would lead the row like the icon of a device row; it stands at the end instead |
| `Page trailing` | not used; "Show in the house" is a row because of it |

## 9 Decisions and open points

1. The spec left the layout to the design (OQ-3): a list of rooms, a room is its own page.
2. For the owner: the key plan per room is new. It is the only drawing on these pages and
   needs nothing but the model's room polygons.
3. For the owner: on a tablet the list stands beside the room. The foundation's rule for a
   page is one centred column; say so and Rooms follows it.
4. Renaming is a page of its own, as the Screens table lists it; in Devices and model the
   field stands on the room's page (`dl-room-content`). The two should end up the same way;
   the orchestrator decides which.
5. Added copy, not in the spec: every sentence of section 4, the three reasons, "No devices
   yet" in the list, "Changes the name in Home Assistant".
6. Open (spec gap): which light the room's dot shows with several lamps on. Drawn: the
   brightest lamp.
7. Open (foundation): a near-white light dot ("neutral white") and the hollow dot of a lamp
   that is off look alike in the light theme (device rows, the "Read" tile). The list no
   longer uses the hollow dot; the dot itself is shared (section 8).
8. The disabled look of scene tiles while not connected is the scenes spec's rule (R-16),
   drawn with the stand-in tile.
9. Copy rule: one sentence in `caption` under a field or a row, and the body of a `Note`,
   has no period at its end; a text of two sentences keeps both.
10. The empty room differs from `dc-room-empty` on purpose (section 2): in the panel the
    sentence is the whole content, on the page it is one section of several.

## 10 Raw values

Sample lights of lamps (device data, not design values), as in `house-view.jsx` and
`device-control.jsx`:

| Value | File | What |
|---|---|---|
| `#FFD9A8` | `rooms.jsx` | warm white |
| `#FFF4E8` | `rooms.jsx` | neutral white |
| `#FF9A6B` | `rooms.jsx` | amber |
