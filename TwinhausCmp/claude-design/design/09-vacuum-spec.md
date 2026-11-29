# 09 vacuum: the robot over the house, and its cleaning schedules

Boards: `vc-*` (24, `vacuum.jsx`): the Vacuum page 13 (two on a tablet), the robots to choose
from 1, the page scrolled on 2, a cleaning schedule 8.
Requirement ids: R-1 to R-20 of `vacuum` (R-1.1's menu entry is drawn by house-view,
`hv-menu-*`; R-9.2, R-11.3, R-13.2, R-14.1, R-15.2's result, R-19 and R-20.4 to R-20.7 have no
board of their own: they are behaviour, section 5).
New tokens: none.
New components: none shared. Local: `RobotPanel`, `Marked`, `SwitchPanel`, `Days`,
`ScheduleForm`. Shared: the time picker `TH.TimePicker` (`shared-pickers.jsx`). Missing in the
shared files: the changes of section 7.
Status: drawn 2026-11-29; design review round 1 worked in (8.15); waits for the owner.

Sections: 1 The Vacuum page, 2 Several robots, none, 3 Scrolled on: rooms and cleaning
schedules, 4 A cleaning schedule, 5 Interactions, 6 Motion, 7 Local compositions and gaps,
8 Decisions and open points (8.15: what the design review changed), 9 Raw values.

## 1 The Vacuum page (`vc-page-*`)

A house screen (`HouseScreen`, `00-foundation-spec.md`, section 9) at home level: the whole
house in view so every room can be tapped, no weather text, the floating button top left is
back (the page was opened from the menu and leaves to Home). The mic is there as on every
house screen. The model marks the picked rooms in `clean` (R-2.4); the look of the mark is a
stand-in for the viewer's (`05-device-control-spec.md`, 11.3).

The panel (`Sheet` on a phone, `SidePanel` on a tablet), top to bottom:

1. `PanelHead`. Title: the robot's name. The line under it says what Start will clean:
   "Whole home, or tap the rooms to clean" while none is picked (R-6.2), the names of the
   picked rooms in the order picked ("Living room, Bedroom"), "Whole home. This robot can't
   clean single rooms" for a robot that cannot (R-17.1), "Last known state" while not
   connected. The line is one line: up to three rooms are named, from four on it counts them
   ("4 rooms"), all rooms picked reads "All rooms"; names too long for the line end in an
   ellipsis. No close button: the page is not a level.
2. The state, as in the shared `VacuumPanel`: the dot (`clean` while it cleans or returns,
   the flat off dot when not) and what the robot does in `body` (R-18.1); under it in
   `caption` the battery, and after it the cleaned area and the time when the robot reports
   them: "62% battery, 18 m² in 24 min" (R-18.2 to R-18.4). The area has the unit the robot
   reports.
3. `space-4`, then one line of buttons, gap `space-2`: "Start" (takes the width the others
   leave), "Stop" and "Dock" (as wide as their words). The places never change. There is no
   pause (R-7.3). The primary look is on the action that applies now, and there is never more
   than one primary: "Start", or "Stop" while the robot cleans or returns. A button that does
   nothing now is the flat disabled one.

   | The robot | Start | Stop | Dock |
   |---|---|---|---|
   | docked | primary | disabled | disabled |
   | cleaning | disabled | primary | secondary |
   | returning | secondary | primary | disabled |
   | stopped away from the dock, or an error | primary | disabled | secondary |

4. A robot that cannot clean single rooms has no line of its own for that: the head's line
   says it (1), so the sheet at rest is as high as for every robot. The model then marks
   nothing and a tap on a room does nothing (R-17).
5. `space-6` apart, each a `ControlLabel` and a `Segmented`: "Mode", "Suction", "Water",
   each only where the robot has it, with the robot's own names in its order (R-3 to R-5).
   "Water" is shown only while the mode mops (R-5.4, R-5.5). More than four levels: a `Row`
   with the value that opens the levels as choice rows, as device-control says (not drawn).
6. "Rooms" and "Cleaning schedules" (section 3), each `space-12` under what is above it
   (`space-6` and the `SectionTitle`'s own `space-6`): twice the distance between the robot's
   choices, because they are not settings of the robot.

Phone at rest: the sheet shows 1 to 3 and ends there, a whole block. Pulled up it shows 5 too
and is then as high as it gets (`vc-page-pulled-night`: the head, the state, the buttons and
three choices); what is below scrolls inside that height (section 3), so the top of the model
with its marks stays in sight. A robot with fewer choices has a lower pulled-up sheet
(`vc-page-nowater`, `vc-page-suction-night`). Tablet (840 and more): everything in the panel,
which scrolls.

| Board | State | Scenario |
|---|---|---|
| `vc-page-rest` | docked, no room picked; "Stop" and "Dock" disabled | R-1.1, R-2.3, R-6.1, R-6.2, R-15.3, R-18.1, R-18.2, R-18.4 |
| `vc-page-picked` | two rooms picked: marked in the house, named in the head | R-2.1, R-2.2, R-2.4, R-2.5, R-19.1 |
| `vc-page-cleaning-night` | cleaning: the `clean` dot, area and time, "Stop" is the primary, "Start" disabled | R-7.1, R-7.3, R-8.1, R-9.1, R-9.2, R-18.3 |
| `vc-page-pulled-night` | pulled up: mode, suction, water | R-3.1, R-3.3, R-4.1, R-4.3, R-5.1, R-5.3, R-5.5, R-19.2 |
| `vc-page-nowater` | the mode is "Vacuum": no "Water" | R-5.4 |
| `vc-page-basic-night` | a robot that cannot clean single rooms, at rest: the head's line says so, the whole house with nothing marked | R-17.1, R-17.2 |
| `vc-page-suction-night` | the same robot pulled up: "Suction" only, no "Mode", no "Water" | R-3.2, R-5.2 |
| `vc-page-several` | two robots linked: "Other robots" in the head (section 2) | R-15.1 |
| `vc-page-failed` | a command failed: the state from before, `Snackbar over="canvas"` in the mic's line: "Couldn't start Robot vacuum" | R-10.1, R-10.2 |
| `vc-page-offline-night` | not connected: the quiet banner, the model and the marks at `opacity-stale`, "Last known state", the dot stepped back, every button disabled, the mic disabled | R-11.1 to R-11.3 |
| `vc-page-picked-tablet`, `vc-page-cleaning-night-tablet` | the panel beside the house | R-2 to R-8, R-18 |

Messages of a failed command: "Couldn't start Robot vacuum", "Couldn't stop Robot vacuum",
"Couldn't send Robot vacuum to its dock", "Couldn't set Suction to Turbo". The first is drawn.

Not connected, pulled up: the `Segmented`s are `disabled` with their labels in
`text-tertiary` (the rule of `LabeledSlider`); not drawn.

## 2 Several robots, none

- One robot: nothing in the head (R-15.3).
- Several (`vc-page-several`): the head shows the first linked robot (R-15.1) and ends in a
  compact secondary `Button` "Other robots". It opens the list (`vc-switch-list-night`): the
  panel's content is replaced by the head "Robot vacuums" with the close button and one `Row`
  per robot: its name, under it the dot and what it does with its battery, and the choice
  mark at the end. A tap shows that robot and closes the list (R-15.2). The panel is as tall
  as the list (`fit`).
- None (`vc-page-empty`): the house, and in the panel a `StateBlock`: "No robot vacuum
  linked" / "Link a robot vacuum and it shows up here" / secondary button "Devices and
  model", which opens that page of Settings (R-16).

## 3 Scrolled on: rooms and cleaning schedules (`vc-list-*`)

While the panel scrolls its head stays, so the picked rooms stay in sight; the rest moves
under it (open point 8.4). The sheet does not grow while it scrolls: it keeps the height of
the pulled-up sheet (section 1), so the house and its marks stay above it and a tap on a room
row marks a room the user can see, or one a scroll back or a drag of the sheet brings back.
The stills show the scroll at its end: the last two rooms, then the schedules.

- "Rooms" (`SectionTitle`): first the choice row "Whole home" (`Row trailing="check"` while
  no room is picked, `"choice"` otherwise; a tap on it unpicks every room), then every room
  of the home as a choice row in the order of the home's room list (`"check"` when picked,
  `"choice"` when not). The whole list is on `vc-page-picked-tablet`. The second way
  to pick, with the same result as a tap in the model, for the reasons device-control gives
  (a small room is smaller than `size-touch`; a screen reader). Not shown for a robot that
  cannot clean single rooms.
- "Cleaning schedules" (`SectionTitle`): one `Row` per schedule, also those made with the
  template in Automations (R-20.1). Title: its days and its time ("Mon to Fri, 09:00"; days
  in a row are joined with "to", every day is "Every day"; the time in the device's format).
  Line under it: its rooms, or "Whole home". At the end a `Switch`: on or off (R-20.6,
  R-20.7). A tap on the row opens the schedule (section 4), where it is changed or deleted
  (R-20.2, R-20.3). Last: the `Row` "New schedule" with a chevron (R-12).
- Not connected (`vc-list-offline-night`): the room rows and the schedule rows are `stale`
  with their switches disabled, and in the place of "New schedule" stands `Reason`: "New schedule" / "Home
  Assistant isn't connected, so a schedule can't be saved" (R-11.4).

| Board | What | Scenario |
|---|---|---|
| `vc-list-content-night` | scrolled to the end: the head, the last two rooms (one picked), two schedules (one off), "New schedule"; the house with a mark above the sheet | R-2.1, R-2.5, R-12, R-14.1, R-20.1, R-20.6, R-20.7 |
| `vc-list-offline-night` | scrolled to the end, not connected | R-11.4 |

## 4 A cleaning schedule (`vc-schedule-*`)

A page (`Page`, back): "New schedule", or "Cleaning schedule" for one that exists. Rooms,
days and a time, nothing else (R-12.2). Top to bottom:

1. The time as the one large figure (`display`) and at the end of its line a secondary
   `Button` "Set time", which opens the shared `TH.TimePicker` in a sheet (`vc-schedule-time`,
   `00-foundation-spec.md`, section 8 "Pickers"). The figure opens
   the picker too (section 5). The time is shown in the device's format. The figure starts on
   the gutter the title, the tiles and the rows share: a leading "1" is hung on it (section
   9). It has proportional figures: it stands alone in its line and the button is at the far
   edge, so its width moves nothing, and tabular figures would set the "1" further in.
2. `space-6`, the days (`Days`, section 7): seven tiles in one line, gap `space-1`,
   `size-control` high, `radius-sm`, the short name in `label`. Off: `fill` and `text`. On:
   `inverse` and `text-on-inverse`, like a switch that is on. The week starts on the day the
   device's language starts it. `space-2` under the tiles one line of `caption` in
   `text-secondary` is kept: "Pick at least one day" while none is picked (R-12.3), empty
   otherwise, so nothing under it moves.
   Width: at 412 a tile is 48.6 wide. In a narrower window the line stays one line (a week
   reads as one line), runs to gutters of `space-4`, and a tile's touch target takes half of
   each gap beside it: at 360 that is 46.9 by 48, 1.1 under `size-touch` in width. That is
   accepted here and is open point 8.16.
3. `space-2`, the rooms without a title: the choice row "Whole home" (`check` while no room
   is picked, so the empty list says what it means), then every room as a choice row, as in
   section 3.
4. The message place, `size-control` high (two lines of `caption`, or a `Note`), `space-4`
   above and below, so the button never moves (the pattern of `rm-rename-*`). It holds:
   - what the schedule will do, in `caption`: "Cleans the whole home on Mon, Wed and Fri at
     09:00" (R-12.4); with rooms "Cleans Living room and Hall on Sat at 10:30". The longest
     case of the example home fits its two lines (`vc-schedule-long`: four rooms on five
     single days; days in a row are joined with "to", every day is "every day"). In a
     narrower window or with longer names the sentence ends in an ellipsis after two lines;
   - nothing while no day is picked (the hint stands under the days);
   - after a failed publish a `Note` in `danger`: "Couldn't be saved in Home Assistant" /
     "The schedule was not saved" (R-13.3, R-13.4; for a schedule that exists: "The schedule
     stays as it was", not drawn).
5. `Button` "Save schedule", full width: disabled (flat) without a day, `loading` while Home
   Assistant is asked.
6. `space-2`, one line of `caption` in `text-secondary` that never changes: "Cleans with the
   mode and levels the robot is set to at that time" (R-12.2).
7. Only for a schedule that exists: a quiet compact `Button` "Delete schedule" in `danger`
   at the end of the AppBar, the page's one action, away from "Save schedule". It asks first
   (`Dialog`, `danger`): "Delete this schedule?" / "Home Assistant stops running it, and it
   leaves Automations too" / "Cancel", "Delete schedule" (R-20.3).

| Board | State | Scenario |
|---|---|---|
| `vc-schedule-blank` | as it opens: 09:00, no day ("Pick at least one day" under the days), "Whole home" checked; the button is disabled | R-12.2, R-12.3 |
| `vc-schedule-filled` | three days, no room: the whole home | R-12.1, R-12.4 |
| `vc-schedule-time` | "Set time" opens the shared `TimePicker` in a sheet | R-12.1 |
| `vc-schedule-edit` | a schedule that exists, two rooms, with its delete | R-20.2, R-20.3 |
| `vc-schedule-long` | the longest sentence: four rooms on five single days | R-12.1 |
| `vc-schedule-saving` | Home Assistant is asked | R-13.1 |
| `vc-schedule-failed` | publishing failed | R-13.3, R-13.4 |
| `vc-schedule-delete` | the question before deleting | R-20.3 to R-20.5 |

Tablet: the same page in one column of `content-max`, centred (`Page tablet`); no board,
the layout does not differ. Where the window is lower than the form, the page scrolls as a
whole.

## 5 Interactions

- A tap on a room in the model, or on its row, picks it; a second tap unpicks it (R-2.1,
  R-2.5). A tap on the row "Whole home" unpicks every room. Pinch, pan, rotate and tilt stay on, as at home level. Nothing else in the model
  reacts to a tap on this page: a room does not open, a device does not switch.
- "Start" cleans the picked rooms, or the whole home when none is picked or the robot cannot
  clean single rooms (R-2.2, R-6, R-17.2). The page shows "Cleaning" at once and then what
  Home Assistant reports (R-9). "Stop" stops the robot where it is and sends no dock command
  (R-7); "Dock" sends it home (R-8).
- A choice in "Mode", "Suction" or "Water" is sent at once (R-3.1, R-4.1, R-5.1). The picked
  rooms and the three choices are kept per robot until the user changes them (R-19).
- A failed command: state, buttons and choice go back and the snackbar names what failed
  (R-10).
- Not connected: nothing on the page can be used, the rows of the model do not pick; on
  reconnecting the banner leaves and everything works again (R-11).
- On a schedule's page a tap on the time figure opens the time picker, as "Set time" does;
  the figure's line is the touch target (higher than `size-touch`, from the gutter to the
  button). "Set time" stays as the visible way, and for a screen reader the figure is a
  button named with the time.
- "Save schedule" publishes the schedule to Home Assistant as an automation and returns to
  the Vacuum page, where it is listed; it is listed in Automations too (R-13.1, R-14.1). A
  failed publish stays on the form (R-13.3). A switch in the list flips at once and goes back
  with a snackbar if Home Assistant refuses.
- "Delete schedule", confirmed, removes it from the app and from Home Assistant and returns
  to the Vacuum page (R-20.4); "Cancel" keeps it (R-20.5).

## 6 Motion

- A room's mark fades in and out in `dur-state`; the head's line changes with it.
- `Segmented`, switch and a day's tile: `dur-state`. Buttons: `dur-press`.
- The dot cross-fades in `dur-state` when cleaning starts or stops; what the model shows of
  the robot is the viewer's.
- "Other robots": the panel's content cross-fades and the sheet changes height in
  `dur-panel`. "Water" comes and goes with a cross-fade while the panel changes height in
  `dur-state`.
- A failed command: as in device-control (`05-device-control-spec.md`, 8).
- The schedule's page comes and goes like every page; the time picker's sheet and the dialog
  in `dur-panel`.
- Reduced motion: cross-fades in `dur-state` only.

## 7 Local compositions and gaps

Local in `vacuum.jsx`, from shared parts and tokens:
- `RobotPanel` (`Robot`, `Choices`, `Rooms`, `Schedules`): the page's panel. State, buttons
  and choices are arranged as in the shared `VacuumPanel`, which could not be used: it has
  "Pick rooms" and no "Start", a close button, and no place for the lists.
- `Marked`: the picked rooms over the render, the same stand-in as `Picked` of
  `device-control.jsx`.
- `SwitchPanel`: `PanelHead` and choice rows.
- `Days`: seven on/off tiles, tokens only.
- `ScheduleForm`.

Shared changes asked for (the first was made in the foundation; none other was made):

| Change | Why |
|---|---|
| a time picker (hours and minutes, 12 or 24 hours by the device). Made 2026-11-30: `TH.TimePicker` in `shared-pickers.jsx`, a sheet, not the dialog asked for here: the date picker beside it needs seven columns of `size-touch`, which `dialog-width` does not hold (`00-foundation-spec.md`, section 8 "Pickers") | "Set time" opens it; heating schedules in automations need it too |
| `Days` on `TH` | automations picks days too (rule of two, once it is drawn) |
| the room marks (`Picked` / `Marked`) and the example home's plan (`IMAGE`, `ISO`, `PLAN`) on `TH` | device-control, vacuum and house-view each carry the same geometry |
| `VacuumPanel` in parts (`state`, `actions`, `choices`) or with `start` and without the close button | the page and the device panel draw the same state line and choices |
| `Row state="stale"` also steps back a `check` or `choice` mark | the room rows while not connected (`vc-list-offline-night` shows them at full strength) |
| `ControlLabel` and `SectionTitle` look the same (`caption`, `text-secondary`) | the label of a control and the title of a list differ here by distance only (section 1, 6); if they should differ in look, that is a shared change |
| a `cp-*` specimen of a `Row` that ends in a `Switch` | schedules here, later automations |

## 8 Decisions and open points

1. For the owner: the page is the house with the robot's panel over it, not a page with a
   picture of the house. It leaves with back, like the other menu pages.
2. For the owner: "Start" keeps the spec's word. What it will clean stands in the head's
   line. "Clean 2 rooms" / "Clean whole home" on the button would say it in one place, as
   "Pick rooms" does; that is a wording change to the spec.
3. For the owner: when the buttons work (the table in section 1) is the design's, in line
   with device-control 11.5. "Start" is disabled while the robot cleans.
4. For the plan: the panel's head stays while the panel scrolls. The foundation does not say
   how a sheet scrolls; no other feature has a panel this long.
5. The rooms are listed as choice rows too (section 3). The spec says picked "by tapping them
   there"; the list adds to that, as in device-control 11.6.
6. For the owner: with several robots the head has "Other robots" and a list, not a
   `Segmented`: it holds any number and long names, and the sheet at rest stays one block.
   Two taps instead of one.
7. The schedule is a page, and its rooms are choice rows, not picked in the house: a form
   with a time and days does not fit the sheet at rest. Say so and it becomes a house screen.
8. `display` is used for the schedule's time. The foundation names it for "one large value
   on a screen: a temperature"; here the time is that value.
9. A new schedule opens with 09:00, no day and no room, so nothing is saved that was not
   chosen. Deleting is on the schedule's page, one tap from the list (R-20: "each with edit,
   delete and an on/off switch").
10. Spec gap: whether a schedule can be changed or switched while not connected. Drawn: no
    (it would have to be published).
11. Spec gap: a schedule for which robot, with several. Drawn: the one shown when "New
    schedule" is tapped; the list shows that robot's schedules.
12. For the renderer and the plan: marking several rooms in the model is not in the bridge
    (1.5), as device-control 11.3 says. Over a mixed combination (light theme at night) the
    stand-in's `clean` follows the theme; the viewer's mark should follow the house.
13. Added copy, not in the spec: every line in `COPY` and `FORM` of `vacuum.jsx`.
14. Not drawn: the menu with "Vacuum" (`hv-menu-*`), more than four levels, the pulled-up
    panel while not connected, "returning" and "error", a schedule page on a tablet or in a
    narrow window, the snackbars other than "Couldn't start", four or more
    rooms in the head's line.
15. Design review round 1 (`delivery/Phase_2_Design/vacuum_design-review.md`), by finding:
    1 the primary follows the action (section 1, 3); 2 the lists stand `space-12` apart
    (section 1, 6); 3 the sheet keeps the pulled-up height while it scrolls (section 3);
    4 the hint stands under the days; 5 the row "Whole home"; 6 `vc-schedule-long`, the
    constant sentence under the button; 7 its wording; 8 the tiles in a narrow window
    (section 4, 2); 9 the "1" hung on the gutter, proportional and not tabular figures, with
    the reason (section 4, 1); 10 the figure opens the picker (section 5); 11
    `vc-page-basic-night` at rest and the new `vc-page-suction-night`; 12 the head's line
    (section 1, 1). Changed beyond the findings: the title "Rooms" left the schedule's page
    (the hint's line took its place), and "Delete schedule" moved into the AppBar (the
    constant sentence took its place under the button; the review's note on its distance).
16. For the owner: at 360 a day's touch target is 46.9 wide (section 4, 2). The other answer
    is two lines of tiles (four and three), which reads less like a week.
17. For the owner: "All rooms" in the head when every room is picked, and "4 rooms" from four
    on. Whether all rooms picked is sent as the whole home is the spec's to say; drawn: it
    stays a pick of rooms.

## 9 Raw values

| Value | File | What |
|---|---|---|
| `-0.06em` | `vacuum.jsx` | `HANG`: the left margin of the schedule's time when it starts with "1", so the digit's stroke stands on the gutter; the side bearing of that glyph in Jost Light at `display`, which no token holds |

Not design values: `IMAGE`, `ISO`, `PLAN` (the rooms of the example home and where a
metre lands in its render) and `MARK` (how strongly the stand-in tints a picked room).
