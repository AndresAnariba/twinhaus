# 07 heating: every radiator by room, and a dial with Boost per room

Boards: `ht-*` (16, `heating.jsx`): the list 4, a room's dial 10, tablet 2.
Requirement ids: R-1 to R-17 of `heating` (R-1.2 is drawn by house-view, `hv-menu-*`; R-2.5,
R-4.3, R-7.4, R-8.1, R-8.2, R-9.3, R-11.1, R-11.3 and R-17 have no board of their own: they
are behaviour, section 4).
New tokens: none used. Missing: `size-dial` (section 7.1).
New components: none shared. Local: `Dial`, `Panes`. Shared changes asked for: section 6.
Status: drawn 2026-11-29; design review round 1 worked in (section 7.10); waits for the
second review and the owner.

Sections: 1 Heating (the list), 2 A room's dial, 3 Tablet, 4 Interactions, 5 Motion,
6 Local compositions and gaps, 7 Decisions and open points, 8 Raw values.

Both screens are pages (`00-foundation-spec.md`, section 9): `Page` with back and the name as
`headline`, content directly on `page`, gutter `space-6`. No house on these screens and the
model is not moved (R-17). Each board is rendered in both themes.

## 1 Heating (`ht-list-*`)

"Heating" is the fourth entry of the menu, after Zones (`hv-menu-*`, R-1). The page lists one
group per room that has a radiator, alphabetical by the room's name as in Rooms (R-2.2):

1. The room: a `Row` without a leading icon. Title: the room's name. Line under it: the
   active mode, the same words as above the dial (section 2). Trailing: the chevron. It opens
   the room's dial (R-3.1).
2. Its radiators: `DeviceList`, the rows of device-control (`05-device-control-spec.md`,
   section 1). Summary after the dot: "Heating, now 19.5°" or "Idle, now 18.5°", the
   radiator's own measured temperature (R-2.3, R-8.4). The dot is the heating mark: `heat`
   while Home Assistant reports heating, the flat off dot when not (R-15). Trailing: the
   radiator's target in `body` (R-2.4).

A group is held together by nearness, not by lines: no `hairline` inside a group or under
it, and `space-6` before the next room.

| Case | What the row shows | Scenario |
|---|---|---|
| not in the model yet | a third line "Not in the model yet" (`DeviceRow detail`), in its room | R-14.1 |
| unreachable | "Unreachable" after the off dot, no target, the row `stale` (icon and dot at `opacity-disabled`) | R-13.1 |
| not connected | the quiet banner "Not connected" in the `AppBar`; every radiator row `stale`, the targets in `text-secondary`; the rooms still open | R-7.1, R-7.2 |

Temperatures: as many decimals as the radiator's step has, the unit chosen in Settings, no
unit letter (R-6.1; the rule of device-control).

| Board | State | Scenario |
|---|---|---|
| `ht-list-content` | three rooms, one with two radiators, one of them not in the model yet | R-1.1, R-2, R-8.4, R-14.1, R-15 |
| `ht-list-empty` | no radiator linked: `StateBlock` "No radiators yet" / "Link a radiator to a room and it shows up here" / secondary button "Devices and model" | R-12.1, R-12.2 |
| `ht-list-offline` | not connected | R-7.1, R-7.2 |
| `ht-list-unreachable` | the living room's radiator is unavailable | R-13.1 |

There is no loading state: the list is built from the linked devices and the states the app
holds.

## 2 A room's dial (`ht-dial-*`)

A page named after the room. The block below (mode, dial, rows) stands in the middle of the
height between the page's head and the navigation bar, so the dial is where the thumb of
the hand that holds the phone reaches. Top to bottom, on one centre axis:

1. The active mode, `body` in `text`, centred, `space-4` above the dial: the name of the heating schedule the room's radiators follow ("Weekdays",
   R-3.4), "Manually" (R-3.5, R-11.2) or "Holiday until 6 Dec" (R-16.1; day and short month
   in the device's language, no year).
2. The dial (`Dial`, section 6): a ring open at the bottom, 270 degrees, starting at the
   lower left (the radiator's minimum) and ending at the lower right (its maximum, R-10.1).
   Track: `size-track` in `track`, round ends. From the minimum to the target the ring is
   `inverse`, like the fill of a `Slider`. The thumb is the slider's (`size-thumb`, `knob`,
   `hairline`, `shadow-1`) and carries the `heat` dot while one of the room's radiators
   heats (R-15.1), as a lamp's slider carries its light; it is plain when none heats.
   The measured temperature has a mark on the ring: a short line across it at its place
   (from 47 to 53 percent of the radius, `border-focus` wide, `text-secondary`, round ends),
   one per radiator. The distance between the mark and the thumb is what is left to heat.
   A mark whose place is closer to the target than half of `size-thumb` plus `border-focus`
   along the ring (about 1.2° of 25) is not drawn: the thumb stands for it, and the caption
   or the row still says the number. No sliver ever shows behind the thumb.
3. In the centre of the ring, `space-2` apart: the target as the one large figure of the
   screen (`display`, R-3.2, R-8.3) and under it `Button` "Boost" (`secondary`,
   `size-control`; R-5.1). The digits are centred on the axis and the degree sign hangs
   outside the centred box. While a boost runs the button keeps its `fill` and gets a ring
   of `border-focus` in `text` around it (the ring of an applied `SceneTile`), the same word
   (R-9.1): it is on without being the brightest block of the screen at night. The two
   places keep their heights in every state, so "Boost" never moves. Only a room whose
   radiators have no boost has no button; its figure stands alone in the centre (R-5.4).
4. Under the two ends of the ring, at the dial's lower edge: `IconButton` minus (left, the
   minimum's end) and plus (right), `plain`, `space-8` from the dial's sides. Each changes
   the target by one step of the radiator (R-10.2); at the minimum or maximum that button
   is disabled (not drawn). Holding repeats, as at device level.
5. Between them, in the opening of the ring: the light dot and the caption of the room's
   radiator, the same words as in its row: "Heating, now 19.5°" or "Idle, now 18.5°" (R-3.3).
6. A room with several radiators has nothing between minus and plus; under the dial stands
   one `DeviceRow` per radiator with its own mark and measured temperature, without a
   target (the dial shows the common one; R-8.3, R-8.4), and without hairlines, as in the list.

The dial is `panel-width` minus two `space-12` wide and high (304) and centred; the ring is
inset by half a thumb so the thumb never leaves the box (section 7.1).

| Board | State | What differs | Scenario |
|---|---|---|---|
| `ht-dial-content` | a schedule is active, heating | "Weekdays", 21.0°, heat dot in the thumb | R-3, R-4.1 to R-4.3, R-5.1, R-5.2, R-10, R-15.1 |
| `ht-dial-manual` | the dial was turned | the figure and the thumb moved at once (22.5°), the mode says "Manually" | R-3.5, R-4.2, R-11.2 |
| `ht-dial-boost` | a boost runs | "Boost" has its ring | R-9.1, R-9.2 |
| `ht-dial-noboost` | no boost, not heating | no button; plain thumb, off dot, "Idle, now 18.5°" | R-5.4, R-15.2 |
| `ht-dial-holiday` | the holiday pause is on | "Holiday until 6 Dec" | R-16.1 |
| `ht-dial-several` | two radiators, one not in the model yet | rows under the dial | R-8.3, R-8.4, R-14.1 |
| `ht-dial-fahrenheit` | °F | "70°", "Heating, now 67°"; the range and the step are the radiator's in °F | R-6.1, R-6.2 |
| `ht-dial-failed` | a command failed | the dial is back at 21.0°; `Snackbar` "Couldn't set Living room to 22.5°", `space-4` above the navigation bar | R-4.4, R-5.3 |
| `ht-dial-offline` | not connected | the banner; the ring and the mark at `opacity-disabled`; the thumb stays where the last known target is as a hollow disc (`page` with a `border` in `outline`, full opacity, no shadow, no heat dot), equally quiet in both themes; the figure in `text-secondary`; "Boost", minus and plus disabled; the dot stepped back; the words stay | R-7.1 to R-7.3 |
| `ht-dial-unreachable` | the room's radiator is unavailable | the ring empty at `opacity-disabled`, no thumb, no mark; "Unreachable" in `body` `text-secondary` in the figure's place; "Boost", minus and plus disabled; the opening empty | R-13.1, R-13.2 |

Messages of a failed command (`Snackbar`, as in device-control section 7): "Couldn't set
Living room to 22.5°", "Couldn't start Boost in Living room", "Couldn't stop Boost in Living
room". Only the first is drawn.

In a room with several radiators of which one is unreachable, the dial stays usable for the
others and that radiator's row says "Unreachable" (not drawn; the row is the one of
`ht-list-unreachable`).

## 3 Tablet (`ht-*-tablet`), width 840 and more

The arrangement of Rooms (`06-rooms-spec.md`, section 5): the list in a column of
`panel-width`, a `hairline` from top to bottom, the room's dial in a second column of
`panel-width` (not `content-max` as in Rooms: the dial is as wide as on a phone, so the
room's name and the ring keep the phone's distance and the pane has one axis), both centred.
The dial's block stands in the middle of the pane's height under its head. The list keeps its `AppBar` with back; the dial's pane has the
room's name as `headline` and no back. The open room is `Row state="selected"`; its
radiators stay outside the band. Opening Heating shows the first room of the list. Below 840
the phone layout is used, in one column of `content-max`.

| Board | What | Scenario |
|---|---|---|
| `ht-dial-content-tablet` | the list beside the living room's dial | R-2, R-3.1 |
| `ht-dial-several-tablet` | a room with two radiators: the rows under the dial | R-8.3, R-8.4 |

## 4 Interactions

- A tap on a room's row, or on one of its radiators, opens that room's dial (R-3.1). Nothing
  on these pages moves the model (R-17.1).
- The thumb is dragged along the ring; a tap on the ring moves it there. The target changes
  by the step Home Assistant reports and stays between its minimum and maximum (R-10). The
  figure and the thumb follow the finger at once (R-4.2); the command is sent when the finger
  lifts (R-4.1), to every radiator of the room (R-8.1); then the dial shows what Home
  Assistant reports (R-4.3, R-2.5). For a screen reader the dial is a slider named "Target
  temperature" with the step as its increment.
- A change made while a schedule is active holds until the schedule's next change; the mode
  says "Manually" until then and the schedule's name again after it (R-11).
- Minus and plus change the target by one step, with the same optimistic change and the same
  command as the dial; they are the precise way and the way for someone who cannot drag.
- "Boost" starts the boost of every radiator of the room (R-5.2, R-8.2); the button gets its
  ring at once. A second tap stops it (R-9.2); it also ends when Home Assistant reports
  that the radiator's own boost has ended (R-9.3). The app sets no duration.
- A failed command: the dial or the button goes back to the state before and the snackbar
  names what failed (R-4.4, R-5.3).
- Not connected: the dial and "Boost" do nothing; on reconnecting the banner leaves, the
  current states are shown and the controls work again (R-7.3, R-7.4).
- "Devices and model" in the empty state opens that page of Settings (R-12.2).

## 5 Motion

- The thumb and the ring's fill follow the finger with no easing; the figure changes without
  animation (as the radiator's figure in device-control).
- The ring of "Boost" fades in `dur-state`; the mark of the measured temperature moves in
  `dur-state` when Home Assistant reports a new value, and fades in or out in `dur-state`
  when it comes clear of the thumb or goes under it; the heat dot in the thumb and in the rows cross-fades
  in `dur-state` when heating starts or stops; so does the mode's text.
- A failed command: thumb, fill and figure go back in `dur-state`; the snackbar comes and
  leaves as in `hc-command-failed`.
- Pages come and go like every page of the app. Reduced motion: cross-fades only.

## 6 Local compositions and gaps

Local in `heating.jsx`:
- `Dial t heat disabled foot marks children`: the ring as inline SVG (two arcs and the marks,
  with `vector-effect: non-scaling-stroke`), the thumb, the centre, minus and plus and the
  opening. Every colour and size is a token; the angles (start -135 degrees from the top,
  270 degrees clockwise) and the mark's radii are geometry.
- `Figure` (the digits on the axis, the degree sign hanging; words in its place) and `Boost`
  (the secondary `Button` in a ring).
- `Panes`: the two columns of `Panes` of `rooms.jsx`, the second of `panel-width`.
- The radiator rows are single `DeviceList`s, because `DeviceList` always draws a hairline
  between its rows.

Shared changes asked for (none was made; the shared files were not touched):

| Change | Why |
|---|---|
| `Panes` on `TH` (`list`, `title`, `close`, `over`, the width of the second column) | rooms and heating draw the same two columns (rule of two) |
| `DeviceList divider={false}` | a group held together by nearness has no hairlines (review finding 3); drawn here with one list per row |
| `DeviceRow` with `detail`: the trailing value on the name's line, and a height that grows by a step of `space-1` | review finding 9: the row with a third line is about 75 high and its target is centred on it; not changed here, the row is shared |
| `DeviceList` without the leading icon (`icon={false}`) | review finding 4: on this page every row under a room is a radiator; not needed after the grouping of finding 3, kept as the next step if the owner finds the room does not lead |
| `Button` with a ring for "on" (`state="on"`) | the running "Boost" is a local ring around a secondary button |
| token `size-dial` | section 7.1 |
| a `cp-*` specimen of `DeviceRow detail` "Not in the model yet" | heating marks an unplaced radiator with the third line; rooms and device-control use a `SectionTitle` for the same fact |

## 7 Decisions and open points

1. Missing token: the dial's size. Drawn as `panel-width` minus two `space-12` (304), which
   fits a phone of 360 between the gutters. Proposed: `size-dial: 304px`.
2. For the owner: the target figure stands in the centre above "Boost". The spec puts
   "Boost" in the centre and does not place the figure; a figure anywhere else would be
   smaller than the one value this screen is about.
3. Decided by the orchestrator (owner delegated, 2026-11-29): minus and plus under the ends
   of the ring (one step is only about 13 dp of ring); a mark on the ring for the measured
   temperature; a running "Boost" is a ring, not the `inverse` fill. None of the three is in
   the approved spec; the first two add to R-10 and R-3.3 and need a line there.
4. Spec gap: what the dial shows when the radiators of one room have different targets (one
   was set at device level). Drawn: nothing; the list shows each radiator's own target.
5. Spec gap: whether the list shows a running boost. Drawn: no; the room's line is the mode.
6. Unreachable: no figure is shown (the rule of device-control section 7), so the ring is
   empty and "Unreachable" stands in the figure's place, in `body`.
7. The room's row and its radiators both open the dial; a single radiator is set at device
   level in the house, not here.
8. Added copy, not in the spec: "No radiators yet", "Link a radiator to a room and it shows
   up here", the three messages of a failed command, "Idle" (from device-control).
9. Not drawn: the menu with "Heating" (`hv-menu-*` has it), a list in °F, a room with
   several radiators while one is unreachable, the snackbars of a failed boost, minus or
   plus disabled at the end of the range.
10. Design review round 1 (`delivery/Phase_2_Design/heating_design-review.md`): findings 1,
    2, 3, 5, 6, 7 and 10 are fixed as asked (7: the thumb stays, flat). Finding 4: after the
    grouping the room leads its radiators by position and by the space above it; the icon
    stays because it is the shared row (section 6). Finding 8: with groups `space-6` apart
    the band on the room alone no longer splits the group; it marks the row that was
    tapped, as in Rooms. Finding 9 stays: it is the shared `DeviceRow` (section 6).

## 8 Raw values

None. The sample temperatures, names and the range (5 to 30 in steps of 0.5; 41 to 86 in
steps of 1) are data in the constants at the top of `heating.jsx`.
