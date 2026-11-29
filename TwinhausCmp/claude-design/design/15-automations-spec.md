# 15 automations: the list, the heating schedule as a line, and the forms

Boards: `au-*` (38, `automations.jsx`): the list 4, creating 2, the heating schedule 9 and its
radiators 1, holiday 5, presence simulation 2, lighting schedule 5, timer 1, the blank
"when... then..." 3, the pages a row opens 6.
Requirement ids: R-1 to R-20 of `automations`. No board of their own: R-3.2, R-3.3, R-6.4,
R-6.6, R-9.6 to R-9.8, R-12 (the cleaning schedule is the vacuum's page, `vc-schedule-*`),
R-15.4, R-20.2: behaviour, section 8.
New tokens: none. Missing: the height of a chart (section 11.1).
New components: none shared. Shared: `TH.TimePicker` and `TH.DatePicker` (`shared-pickers.jsx`,
a sheet, `00-foundation-spec.md`, section 8 "Pickers"). Local: `Chart`, `Change`,
`Lines`, `Days`, `Figure`, `Foot`, `Blocked`, `HeatForm`, `Form`, `List`. Asked for in the
shared files: section 9.
Status: drawn 2026-11-29; design review round 1 worked in (11.13); waits for the owner.

Sections: 1 The list, 2 Creating, 3 The heating schedule, 4 Radiators, 5 Holiday, 6 The other
forms, 7 The pages a row opens, 8 Interactions, 9 Local compositions and shared changes asked
for, 10 Motion, 11 Decisions and open points (11.13: what the design review changed), 12 Raw
values.

## 1 The list (`au-list-*`)

A page (`Page`, back): "Automations", with a compact quiet `Button` "New" at the end of the
AppBar (section 2), so creating is in reach however long the list is. Rows lie on the page, no
cards, no icons.

1. First and apart: the `Row` "Holiday" with a `Switch`. Line under it: "Pauses the heating
   schedules", or while it is on "Until 6 Dec, radiators at 16.0°". No hairline; `space-6`
   under it. A tap on the row opens Holiday (section 5).
2. Every automation made in the app, by name (R-1.1), also the cleaning schedules made on the
   Vacuum page (R-1.3): a `Row` with the name (one line, cut with an ellipsis), under it what it
   does in one line, and a `Switch` at the end (R-17). A tap on the row opens it. The line
   never repeats what the switch says.
   - A heating schedule: its radiators and its lines ("3 radiators, 2 lines over the week";
     "1 radiator, the same every day").
   - Presence simulation: the switch is start and stop (11.4). Its line names the rooms, and
     reads "Running until 12 Dec" only while it runs.
   - A timer is listed until it has run (R-11.3): "Switches off in 30 min", in whole minutes.
   - Changed or deleted in Home Assistant's editor (R-18.1, R-18.2): the line reads "Changed in
     Home Assistant" with a `LightDot` in `caution` before it. The row opens the automation,
     where it is published again (section 6).
   - While the holiday is on, the line of every heating schedule reads "Paused until 6 Dec";
     their switches stay as they are (R-8.1). The others are unchanged (R-8.4).
3. Last: the `Row` "New automation" with a chevron (section 2).

| Board | State | Scenario |
|---|---|---|
| `au-list-content` | eight automations, two switched off, one changed in Home Assistant | R-1.1, R-1.3, R-17, R-18.1, R-18.2 |
| `au-list-empty` | none yet: the holiday row, then `StateBlock` "No automations yet" / "Start from a template, or build one from a when and a then" / "New automation" | R-1.2 |
| `au-list-holiday` | the holiday is on | R-8.1, R-8.4 |
| `au-list-offline` | not connected: the banner in the AppBar's row and no "New", rows `stale`, every switch disabled, `Reason` in the place of "New automation": "Home Assistant isn't connected, so nothing can be created or changed" | R-15.1 to R-15.3 |

Not connected, a row still opens its automation to read it (`au-heat-offline`).

## 2 Creating (`au-create-*`)

A page "New automation": the five templates as rows with a chevron (name, and one line of what
it does), then `space-6` apart the blank "when... then...", named in words: "Your own" / "What
starts it and what it does" (R-2.1). `space-6` under it one `caption` that is said here once
and on no form: "Home Assistant runs them, also while this phone is off". "Cleaning schedule"
opens the vacuum's page `vc-schedule-blank`. While a presence simulation exists its row is a
`Reason`: "Presence simulation" / "There is one already. Open it in the list to start it"
(R-9.10, `au-create-presence`).

## 3 The heating schedule (`au-heat-*`)

A page: "New heating schedule", or "Heating schedule" with a quiet compact `Button` "Delete" in
`danger` at the end of the AppBar. The page is as high as a phone's window (915); the distances
below are the ones that make it fit. Top to bottom:

1. A `Row` "Radiators" with a chevron, under it the radiators ("Radiator, Desk radiator, Corner
   radiator"; an ellipsis when they do not fit; new: "Pick the radiators that follow it"). It
   opens "Radiators" (section 4).
2. `space-2`, the lines of the schedule (`Lines`). One line: "One line for every day" in
   `body`. Several: a `Segmented` with one part per line, named by its days ("Mon to Fri",
   "Sat, Sun"; a line without a day is "No days"). At the end of the line, in every state, a
   compact quiet `Button` "Add a line": words, no plus. More than three lines: a `Row` with
   the line's days that opens the lines as choice rows (not drawn).
3. `space-3`, the chart (`Chart`): from gutter to gutter, `space-12` times 4 high (192; missing
   token, 11.1). The x axis is the 24 hours, the y axis the temperature (R-5.1).
   - The y axis is a window around the schedule, not the radiators' whole range: from the
     lowest to the highest level over all its lines, plus a margin of 2° (4 °F), in whole
     degrees, at least 10° (20 °F) tall, widened evenly when it is less. The sample (17.0° to
     21.5°) gives 15° to 25°: one step of 0.5° is 9.6 dp. The window is the same for every
     line of the schedule, so the lines can be compared. Its two ends stand at the right edge
     in `caption`: the upper under the top, the lower above the base.
   - A `hairline` on top, `hairline-strong` as the base. Under the base a tick of `space-1` in
     `hairline-strong` at 6, 12 and 18 hours; nothing runs up through the chart, so no label
     ever meets a line.
   - The line is drawn as levels: a stroke of `size-track` in `heat` where the temperature
     holds, a stroke of `border-focus` in `heat` where it changes. Under the line down to the
     base lies a flat `fill`. No gradient, no curve: the temperature steps.
   - A level that lasts 2.5 hours or more has its temperature above it (`caption`,
     `text-secondary`, `space-2` above the stroke, centred on the level).
   - The picked change has the thumb at the corner where its temperature starts: the slider's
     thumb (`size-thumb`, `knob`, `hairline`, `shadow-1`) with the `heat` dot in it. The thumb
     of the change at midnight stands half of `size-thumb` inside the chart. The hours of the
     picked change are a band of `fill` over the whole height; a schedule with one change has
     no band. The picked level has no temperature above it; the figure under the chart says it.
   - `space-2` under the chart the hours at 0, 6, 12, 18 and 24 in `caption`: the first starts
     at the left edge, the last ends at the right edge, the others are centred on their tick.
4. `space-3`, the picked change in exact controls (`Change`). One line: "From" (`caption`), a
   compact secondary `Button` with the time (it opens the shared `TH.TimePicker` in a sheet); at
   the end the temperature in `title`, `space-2`, then minus and plus (`IconButton` `fill`,
   `space-2` apart): the order of `Figure` (section 5). `space-3` under it, so the touch
   targets of the two lines do not overlap: a compact secondary `Button` "Add a change" and a
   compact quiet `Button` "Remove", both in words only. The plus on this page means one thing:
   warmer. The first change starts at midnight: its time and "Remove" are disabled.
5. `space-4`, the days of the line on show (`Days`, the vacuum's tiles, `09-vacuum-spec.md`,
   4): ink for the days that follow this line. `space-2` under them one line of `caption` is
   always kept: "Every day follows this line" (one line), "Tap a day to move it to this line"
   (several), "Pick the days for this line" (a line without a day).
6. A `Row` "Name" with the name under it and a chevron, as on every form (section 6).
7. The message place, `size-control` high (`space-2` above, `space-3` below), and the
   full-width `Button` "Save schedule" (`Foot`; the pattern of `vc-schedule-*`, so the button
   never moves). The place is empty unless there is something to say: a `caption`, or a `Note`.

| Board | State | Scenario |
|---|---|---|
| `au-heat-blank` | new: one line for all 7 days at 20.0°, no band, no radiator; "It can be saved once a radiator follows it", the button disabled | R-6.5, R-19.1 |
| `au-heat-content` | two lines, "Mon to Fri" on show, the change at 06:30 picked; the message place empty | R-5.1, R-5.3, R-5.7, R-5.8, R-6.1, R-13.1 |
| `au-heat-weekend` | the line of Sat and Sun, in the same window | R-5.4 |
| `au-heat-newline` | a line just added: a copy of the one that was on show, no day yet; "A line without a day is not saved" | R-5.3 |
| `au-heat-fahrenheit` | °F without decimals (57° to 77°), 12-hour times | R-5.5, R-5.6 |
| `au-heat-saving` | the button `loading` | R-3.1, R-5.2 |
| `au-heat-failed` | `Note` in `danger`: "Couldn't save the automation in Home Assistant" / "The schedule stays as it was" | R-14.1 to R-14.3 |
| `au-heat-offline` | the banner; the line without thumb and band; every control disabled, the days flat (on: `fill-pressed` and `text`, off: `fill` and `text-tertiary`); no "Delete", no chevrons; "Home Assistant isn't connected, so the schedule can't be changed" | R-15.2 |
| `au-heat-delete` | `Dialog` `danger`: "Delete Heating schedule: Living room, Office?" / "Home Assistant stops running it. Its radiators keep the temperature they have" / "Cancel", "Delete" | R-13.2 to R-13.5 |

While the holiday is on, the message place says "Paused for the holiday until 6 Dec" (not drawn).

## 4 Radiators (`au-details-content`)

A page "Radiators": every linked radiator of the home by room as a choice row (`check` picked,
`choice` not): its name, its room, and as a third line the schedule it follows now ("Follows
Heating schedule: Bedroom"). A picked one that has another schedule says "Moves here from
Heating schedule: Bedroom": one schedule per radiator (R-6.2, R-6.7). A radiator of the
schedule that is no longer linked stands last, `space-6` apart, as a `Reason`: its name /
"Bathroom. Not linked any more, so the schedule skips it" (R-20.1). The picks are part of the
draft: back returns to the schedule, "Save schedule" publishes them (R-4.1, R-6.3). The name
is on its own page, as for every automation (section 7).

## 5 Holiday (`au-holiday-*`)

A page "Holiday". The first sentence is the state of the page, in `body`: while the pause is
off, what it does, in `text-secondary`: "The heating schedules pause and every radiator stays
at one temperature until you are back"; while it runs, in `text`: "Paused until 6 Dec". Then:

1. A `Row` "Back on" with the date as its value and a chevron: it opens the shared
   `TH.DatePicker` in a sheet (`au-holiday-date`). Without a date: "Pick a date".
2. `Figure`: the holiday temperature in `display` (16.0° offered, R-7.2), then minus and plus
   at the end of its line (`IconButton` `fill`), under it in `caption` "Every radiator, while
   you are away". Steps and limits are the radiators' (R-7.4).
3. `Foot`: the message place and the button "Pause schedules". The place speaks only when a
   date is set.

| Board | State | Scenario |
|---|---|---|
| `au-holiday-off` | no date: the place empty, the button disabled | R-7.1, R-7.2 |
| `au-holiday-set` | a date: "The schedules run again on 6 Dec at 00:00. Lighting and cleaning schedules keep running" | R-7.2, R-7.4 |
| `au-holiday-date` | "Back on" opens the shared `DatePicker`: today ringed, a day after it picked | R-7.2, R-7.3 |
| `au-holiday-early` | today or earlier: "Pick a date after today" in `danger`, the button disabled | R-7.3 |
| `au-holiday-on` | it runs: "Paused until 6 Dec" leads the page; the button is secondary: "Resume schedules now", and the `caption` says what it does: "Resuming puts the radiators back on their schedules at once" | R-8.2, R-8.3, R-8.5 |

## 6 The other forms (`Form`)

Each is rows that open a page or a picker, the day tiles where days are picked, the message
place with one sentence that says what it will do, and one button. One that exists has
"Delete" in the AppBar. Every form, the heating schedule too, has the `Row` "Name" with the
name under it as its last row (R-19). A form whose automation runs says so in its first line,
in `body` and `text`, above the rows.

| Form | Rows | Sentence, button |
|---|---|---|
| Lighting schedule (`au-light-*`) | "Rooms" (rooms or zones), "Switch on" and "Switch off" with the time as value, the days, "Name" | "Lights in Hall go on at 17:30 and off at 23:00 on Mon to Fri"; "Save schedule" |
| Presence simulation (`au-presence-*`) | "Rooms", "Ends" ("When I stop it" or a date), "Name" | "Lamps in Living room and Hall go on and off at random times while it is dark. Other lamps stay as they are"; "Start". Running: the first line "Running until 12 Dec" ("Running" without an end date); the sentence says only what stopping does: "When it stops, the lamps it switched on go off"; "Stop" |
| Timer (`au-timer-content`) | "Devices", the minutes as `Figure` ("30" in `display`, "min" in `body`, minus and plus in steps of 5), "Name" | "Floor lamp and Soundbar switch off 30 minutes after you start it. Then the timer leaves the list"; "Start timer" |
| Your own (`au-blank-*`, the blank "when... then...") | under "When" one row for what starts it, with the day tiles when it is a time; under "Then" one row for what it does; `space-6`; "Name" | "Applies Dusk in Whole home every day when the sun sets"; "Save automation" |

States: `au-light-blank` (new: "Pick rooms or zones", no day: "Pick at least one day" under the
tiles, the button disabled), `au-light-content`, `au-light-time` ("Switch on" opens the shared
`TimePicker`), `au-light-failed` (the `Note` of
`au-heat-failed`), `au-light-changed` (`Note` in `caution`: "Changed in Home Assistant" / "The
version in the app counts. Publish it to put it back"; the button reads "Publish again",
R-18.3), `au-blank-empty` ("Pick what starts it", "Pick what it does"; no name yet: the row
says "Named after what you pick", and the name is offered from the picks once there are any;
disabled), `au-blank-sunset`, `au-blank-time`. Saving, failed, changed and not connected look
the same on every form; each is drawn once.

## 7 The pages a row opens

- `au-rooms-content` "Rooms": "Whole home" first; under the `SectionTitle` "Zones" the zones
  with their rooms under the name; under "Rooms" the rooms; all choice rows, several can be
  picked (R-2.4). A zone is picked as a zone: the automation then acts on the rooms the zone
  has when it runs. Its mark is on only when the zone itself is picked, not when its rooms
  happen to be picked one by one. "Whole home" picked unpicks the rest.
- `au-devices-content` "Devices": the lamps, speakers and radiators by room as choice rows with
  the device's icon (R-11.2).
- `au-when-content` "When": "At a time" / "On the days you pick", "At sunrise", "At sunset" as
  choices, and "When a device changes" with a chevron: the device, then the change (R-16.1 to
  R-16.3; the two pages behind it are not drawn).
- `au-then-content` "Then": "Apply a scene" / "Of a room or a zone", then under "Or a device"
  the kinds of device with what can be done to them (R-16.4, R-16.5; the pages behind them are
  the scene tiles and the device controls, not drawn).
- `au-name-content`, `au-name-empty` "Name": the `Field`, the message place ("It is listed
  under this name", or in `danger` "An automation needs a name"), "Use this name" (disabled
  while empty, R-19.3). The pattern of `rm-rename-*`.

## 8 Interactions

- The line. A tap on a level picks its change. Dragging the thumb up or down changes the
  temperature from that time on in the radiators' steps (R-5.8), within what the radiators
  accept; dragging it sideways moves the time in steps of 30 minutes (R-5.7), not past the
  change before or after it. Dragged past an end of the window, the window widens with the
  thumb, a degree at a time, and the end's label follows; when the finger lifts the window is
  set again by its rule (section 3). The touch target is the picked level's band, at least
  `size-touch` wide and the whole chart high. Minus, plus and the time button do the same
  exactly, and are the way for a screen reader.
  "Add a change" splits the picked level in the middle (to the half hour) with the same
  temperature and picks the new change; it is disabled on a level of 30 minutes. "Remove"
  takes the picked change out: the temperature before it runs on. Two levels that get the same
  temperature stay two changes until one is removed.
- Lines and days. "Add a line" (at most seven) makes a copy of the line on show with no day
  and shows it. A tap on a day that is off moves it from its line to this one, so every day
  always has exactly one line (R-6.1). A tap on a day that is on does nothing; the hint says
  how a day moves. A line left without a day is dropped when the schedule is saved.
- "Save schedule" publishes to Home Assistant and returns to the list (R-3.1, R-13.1); a
  failed publish stays on the page with the note (R-14). The button is disabled while no
  radiator is picked or the name is empty (R-19.3).
- A radiator that follows no schedule keeps the temperature set by hand (R-6.6); two
  schedules run side by side (R-6.4). The Heating page shows the schedule's name as the room's
  mode (`ht-dial-content`).
- A switch in the list flips at once and goes back with a snackbar when Home Assistant
  refuses. The holiday switch: off to on opens Holiday, and it is on only after "Pause
  schedules" with a date after today (R-7.1, R-7.3); on to off resumes at once (R-8.5).
- Presence simulation never starts by itself (R-9.4). "Start" publishes and runs it; "Stop",
  the switch in the list or its end date stop it (R-9.2, R-9.3).
- "Start timer" publishes it and returns to the list; when it has run it leaves the list.
- "Delete", confirmed, removes the automation in the app and in Home Assistant and returns to
  the list; "Cancel" keeps it.
- Not connected: everything can be read, nothing changed; on reconnecting the banner leaves
  and the controls work again (R-15.4). A device that is no longer linked is skipped (R-20.2).
- The app keeps every definition (R-3.3); Home Assistant runs it without the phone (R-3.2).

## 9 Local compositions and shared changes asked for

Local in `automations.jsx`, from shared parts and tokens: `Chart`, `Change`, `Lines`, `Figure`,
`Foot`, `Blocked` (a `Reason` as high as a row with the row's hairline), `HeatForm`, `Form`,
`List`, and `Days`, which is the vacuum's composition drawn a second time because the shared
files could not be changed in this pass.

| Change | Why |
|---|---|
| `Days` on `TH`, with `off` (flat, section 3) | vacuum and automations draw the same tiles (rule of two) |
| `Stepper`: a value, then minus and plus | open since the foundation (`00`, 11.5): heating has plain minus and plus under its dial; `Change` and `Figure` here use one order and `IconButton` `fill`; one look should be chosen |
| the message place with its button (`Foot`) on `TH` | rooms, vacuum and automations each build it |
| a time picker and a date picker. Made 2026-11-30: `TH.TimePicker` and `TH.DatePicker` in `shared-pickers.jsx`, shown as a sheet (`00-foundation-spec.md`, section 8 "Pickers") | "From", "Switch on", "Switch off", "At a time"; "Back on", "Ends" |
| `Reason` with a hairline and the height of a row | a row that can't be used between rows (`Blocked`) |
| `Row value` cut with an ellipsis | a long value (a date in a long language) pushes the title |
| `Panes` on `TH` | rooms and heating each have one; the list beside the open automation on a tablet needs it (11.8) |
| in `vacuum.jsx`: a `Row` "Name" on `vc-schedule-*` | a cleaning schedule has a name like every automation (R-19) |
| in `heating.jsx`: `MODE.schedule` "Weekdays" becomes the schedule's name | a schedule covers all 7 days; here it is "Heating schedule: Living room, Office" |
| a `cp-*` specimen of a `Row` that ends in a `Switch` | vacuum asked for it too |

## 10 Motion

- Dragging the thumb: the level follows the finger and snaps to the step; the figure under
  the chart changes with it. When the window widens or is set again, the levels and the two
  labels move to their new places in `dur-state`.
- Picking another change: thumb and band move there in `dur-state`. Another line: the levels
  cross-fade in `dur-state`, the day tiles change with them; the window does not change.
- A day's tile, a switch, `Segmented`: `dur-state`. Buttons: `dur-press`.
- Pages and the dialog come and go like everywhere (`dur-panel`).
- Reduced motion: cross-fades in `dur-state` only.

## 11 Decisions and open points

1. Missing token: the height of a chart. Drawn as 4 times `space-12` (192).
2. For the owner: the line is levels with one thumb on the picked change (up and down for the
   temperature, sideways for the time), not a curve and not a thumb per change: a radiator's
   target steps, and 24 hours on a phone leave no room for a touch target per change.
3. Decided by the orchestrator (owner delegated, 2026-11-29; design review finding 1): the
   chart shows a window around the schedule, not the radiators' whole range (section 3).
   The margin (2°), the smallest height (10°) and one window for all lines of a schedule are
   the design's.
4. For the owner: presence simulation's switch in the list is start and stop. The spec gives
   every automation a switch (R-17) and presence simulation a start and stop (R-9); here they
   are one.
5. For the owner: the holiday switch in the list opens the page when it is switched on; the
   pause starts with "Pause schedules". The spec says "set with the switch".
6. Spec gaps, drawn with an answer: the temperature a new line starts with (20.0°); what a
   new timer and a new lighting schedule start with (30 min; 18:00 and 23:00); whether the
   holiday temperature and date can be changed while it runs (yes); how many lines a schedule
   can have (seven); whether a timer has a switch (yes, R-17 as written); what a picked zone
   means when its rooms change later (the rooms it has when the automation runs).
7. The cleaning schedule is not drawn here: it is `vc-schedule-*`. It has no name row yet
   (section 9).
8. Tablet: not drawn. By the foundation (`00`, 9) every page here is one column of
   `content-max`; the heating schedule is as high as a phone's window and scrolls in a window
   of 800. The better answer is the list beside the open automation, which needs the shared
   `Panes`.
9. The names of the list are the spec's defaults ("Heating schedule: Living room, Office");
   they are long, so a row's name is one line with an ellipsis. Only cut text has an ellipsis:
   the blank automation is "Your own" on its page and in the list of templates, and "when...
   then..." stays the owner's word for it in the spec.
10. The heating schedule's page fills a phone's window: "Save schedule" ends 11 dp above the
    navigation handle's zone. In a lower window the page scrolls.
11. Added copy, not in the spec: every line in the constants of `automations.jsx` except
    "Pick a date after today", "Couldn't save the automation in Home Assistant", "Delete
    <name>?", "Delete", "Cancel" and "changed in Home Assistant".
12. Not drawn: the menu with "Automations" (`hv-menu-*`), a tablet, more than three lines, the
    pickers other than "Switch on" and "Back on", the pages behind "When a device changes", "Apply a scene" and the
    kinds of device, the snackbar of a refused switch, a form while not connected other than
    the heating schedule, the heating schedule during the holiday, the chart while its window
    widens, the 360 window.
13. Design review round 1 (`delivery/Phase_2_Design/automations_design-review.md`), by
    finding: 1 the window (section 3; 8; 10); 2 `space-3` between the two lines of `Change`;
    3 "Add a line" in words in every state and "Add a change" without a plus, so the only
    plus is "warmer". It stays at the end of the lines' row and did not move under the days:
    it adds to what that row lists, and a line of `size-control-sm` under the days would not
    fit the window with the name row of finding 5; the `Segmented` therefore does not take the
    full width; 4 the state leads the page (sections 5, 6); 5 "Radiators" first, "Name" last,
    `au-details-content` is the radiators only (its id stays); 6 the message place is empty
    unless there is something to say; the constant sentence is said once on `au-create-*`;
    7 no hairline runs through the chart: ticks under the base (section 3); 8 one order: the
    value, then minus and plus; 9 "Your own", and no default name before there are picks;
    10 the three lines of the list (section 1); 11 `au-rooms-content` in three groups and
    what a zone's mark means (section 7); 12 the unlinked radiator last and apart; 13 no band
    with one change, the thumb at midnight inside the chart; 14 "New" in the AppBar.

## 12 Raw values

| Value | File | What |
|---|---|---|
| `-0.06em` | `automations.jsx` | `HANG`: the left margin of a `display` figure that starts with "1" (the holiday temperature), as in `vacuum.jsx` |

Not design values: `SLOTS` (48 half hours), `TAGGED` (5 half hours), the sample window in
`RANGE` and the numbers of the sample lines.
