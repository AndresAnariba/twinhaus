# Design: automations
Boards: claude-design/design/automations.jsx (`au-*`, 38)   Visual spec: claude-design/design/15-automations-spec.md
Brief: claude-design/design/automations-brief.md   Spec notes: delivery/Phase_1_Spec/automations_Approved.md
Visual check config: delivery/Phase_2_Design/automations.visual.json

Units: 1 board px = 1 dp, type in sp. Token names are the `tokens.css` names; `_system_Approved.md`
gives none a code name yet ("none yet", chosen in the foundation plan). `_inventory.md` does not
exist (`core:designsystem` has no code): every base component is "new". The Screens table of the
spec notes names no boards, so this maps `automations.jsx` and its spec. Rendered and looked at
(scale 1, `claude-design/preview/out/au-map/`): all 36 boards in light and dark (72 renders), plus
`au-heat-saving` at scale 2 for the spinner mask. Design review round 2: `Verdict: pass`.
Every screen is a page (`Page`): no house, no WebView, the model is not moved.

## Mapping summary
- Reused base components (`_system_Approved.md`, status new): Text, Icon (`back`, `chevron`, `minus`,
  `plus`, `lamp`, `radiator`, `speaker`, `vacuum`, `alert`, `offline`), Button (primary, secondary,
  quiet; `control`, `control-sm`; default, disabled, loading; `tone=danger`; full), IconButton
  (`plain`, `fill`), Switch (on, off, disabled), Segmented, LightDot (`heat`, `caution`), Row
  (trailing chevron, check, choice, a node; `value`, `detail`, `mark`, `divider`, `stale`),
  SectionTitle, Reason, StateBlock (`empty`), Dialog (`danger`, two actions), Note (`danger`,
  `caution`), Field (focus, error), Banner (`offline`, via Page), Scrim (via Dialog), Spinner (via
  Button loading), Page, AppBar, StatusBar.
- New components (local to the feature, spec section 9):
  - AutomationList: the holiday Row with Switch, the automation Rows, "New automation" (list).
  - Chart: a heating line as levels in a window around the schedule, band, thumb, labels (heat).
  - Change: "From" + time Button, the temperature + minus/plus, "Add a change", "Remove" (heat).
  - Lines: one sentence or a Segmented of the lines, and "Add a line" (heat).
  - Days: seven on/off tiles; also vacuum `vc-schedule-*` (vacuum mapping "Days"): rule of two,
    spec 9 asks for it on the shared file; the architect decides where it lives.
  - Figure: a value in `type-display` (+ unit in `type-body`), minus/plus, caption (holiday, timer).
  - Foot: the message place (`size-control` high) and the one Button; also rooms (RenameForm) and
    vacuum (ScheduleForm) build it (spec 9: asked for as shared).
  - Blocked: a Reason `size-row` high with the row's hairline (create, presence taken).
  - HeatForm (heating schedule), Form (holiday, presence, lighting, timer, your own), NameForm.
  - Asked for, not drawn (spec 9): TimePicker, DatePicker; `Row value` cut with an ellipsis;
    `Panes` on a tablet; a `Stepper` look (open since foundation 11.5, OQ-6 says "no Stepper").
  - Added 2026-11-30: TimePicker and DatePicker are now drawn as shared components, `TH.TimePicker` and
    `TH.DatePicker` in `shared-pickers.jsx` (spec: `00-foundation-spec.md`, 8 "Pickers"; specimen
    `cp-pickers-states`), each a modal Sheet over Scrim with "Cancel" and "Set". New base components for
    `_system` (not in `_inventory.md`). Boards `au-light-time`, `au-holiday-date`.
- Missing tokens: chart height 192 dp, drawn as `calc(4 * space-12)` (spec 11.1). Everything else
  is a token or a sum of tokens.
- Raw values kept literal: `HANG` -0.06em (left margin of a `type-display` figure that starts with
  "1"; spec 12). Not design values: `SLOTS` 48 half hours, `TAGGED` 5 half hours (a level that long
  or longer has its temperature written above it), the sample window `RANGE` (15–25 °C, 57–77 °F).
- Sample data: constants `DAYS`, `WEEK`, `RANGE`, `HOURS`, `LINES`, `HEAT`, `RADIATORS`,
  `AUTOMATIONS`, `LIST`, `TEMPLATES`, `ZONES`, `ROOMS`, `DEVICES`, `WHEN`, `THEN`, `FORM`, `COPY`
  in `automations.jsx` (the fixtures copy them; all invented, the example home).

## Screens

### Automations (the list)
Boards: automations/au-list-content, -empty, -holiday, -offline (light, dark)
Spec: R-1.1, R-1.2, R-1.3, R-8.1, R-8.4, R-15.1–R-15.3, R-17, R-18.1, R-18.2
Size: 412x915 dp, render scale 2
Layout (stateless AutomationsContent; Page title "Automations", back, one `content-max` column):
- AppBar trailing: Button quiet `control-sm` "New" (not shown while not connected)
- Row "Holiday", subtitle "Pauses the heating schedules" | on: "Until 6 Dec, radiators at 16.0°",
  trailing Switch, `divider=false`; then `space-6`
- per automation (app order of `AUTOMATIONS`) a Row: title the name (`type-body`, one line,
  ellipsis), subtitle what it does (`type-caption` `text-secondary`), trailing Switch, hairline
  - changed in Home Assistant: subtitle "Changed in Home Assistant", `mark` LightDot `caution`
  - holiday on: every heating schedule's subtitle "Paused until 6 Dec", its Switch unchanged (R-8.1)
- last: Row "New automation", chevron, `divider=false`
States:
- loading: none (definitions are kept in the app, R-3.3)
- empty (R-1.2): holiday Row, then StateBlock `empty` "No automations yet" / "Start from a template,
  or build one from a when and a then" / secondary Button "New automation"
- not connected (R-15): Banner `offline` at the end of the AppBar row, no "New"; every Row `stale`,
  every Switch disabled; "New automation" becomes a Reason in a `size-row` box: "New automation" /
  "Home Assistant isn't connected, so nothing can be created or changed"; rows still open
Interactions:
- tap a Row -> AutomationTapped(id) -> its form (R-1.1); tap Holiday row -> HolidayTapped
- Switch -> AutomationToggled(id, on): flips at once, goes back with a Snackbar when Home Assistant
  refuses (R-17); presence simulation: the Switch is start and stop (spec 11.4)
- holiday Switch off->on -> opens Holiday (on only after "Pause schedules"); on->off -> resume at once
  (R-7.1, R-8.5)
- "New" or "New automation" -> CreateTapped; back -> graph lambda onBack
Motion: Switch `dur-state`; pages `dur-panel`; reduced motion: cross-fades in `dur-state`.

### New automation
Boards: automations/au-create-content, -presence (light, dark)   Spec: R-2.1, R-9.10
Layout (Page title "New automation"): five template Rows (title + one-line subtitle, chevron,
hairline between): Heating schedule, Lighting schedule, Presence simulation, Timer, Cleaning
schedule; `space-6`; Row "Your own" / "What starts it and what it does", chevron, no hairline;
`space-6`; caption `text-secondary` "Home Assistant runs them, also while this phone is off" (gutter `space-6`).
States: presence exists: its row is Blocked (Reason `size-row` high + hairline) "Presence
simulation" / "There is one already. Open it in the list to start it" (R-9.10).
Interactions: tap a template -> TemplatePicked(kind) -> its blank form; "Cleaning schedule" ->
graph lambda onOpenCleaningSchedule (vacuum `vc-schedule-blank`, R-12); "Your own" -> blank form (R-2.3).
Motion: pages `dur-panel`.

### Heating schedule
Boards: automations/au-heat-blank, -content, -weekend, -newline, -fahrenheit, -saving, -failed, -offline (light, dark)
Spec: R-3.1, R-5.1–R-5.8, R-6.1, R-6.5, R-13.1, R-14.1–R-14.3, R-15.2, R-19.1
Layout (stateless HeatingScheduleContent; Page "New heating schedule" | "Heating schedule" with
AppBar trailing Button quiet `control-sm` `tone=danger` "Delete"), top to bottom:
- Row "Radiators", subtitle the names (ellipsis) | "Pick the radiators that follow it", chevron
- `space-2`, Lines (gutter `space-6`, gap `space-2`): one line `type-body` "One line for every day",
  several a Segmented named by days ("Mon to Fri", "Sat, Sun", "No days"); Button quiet `control-sm` "Add a line"
- `space-3`, Chart (gutter to gutter, 192 high, missing token): top `border` `hairline`, base `border`
  `hairline-strong`, ticks `border` x `space-1` `hairline-strong` under the base at 6/12/18 h; area
  `fill`; levels stroke `size-track` `heat`, steps `border-focus` `heat`; window ends `caption`
  `text-secondary` at the right edge, padding `space-1`; an unpicked level of >= 5 half hours has its
  temperature above it (`caption`, `space-2`); picked: band `fill` full height (none with one
  change), thumb `size-thumb` `knob` `border` `hairline` `shadow-1` + LightDot `heat`, on the corner
  (at midnight half `size-thumb` inside); `space-2`, hours `caption` at 0/6/12/18/24 (first left,
  last right, others centred; "00:00".."24:00" or "12 am".."12 am")
- `space-3`, Change: caption "From" + Button secondary `control-sm` time, spacer, value `type-title`,
  `space-2`, IconButton `fill` minus, plus (gap `space-2`); `space-3`; Button secondary `control-sm`
  "Add a change", Button quiet `control-sm` "Remove" (time and Remove disabled on the first change)
- `space-4`, Days: 7 tiles, gap `space-1`, `size-control` high, `radius-sm`, `type-label`; on
  `inverse` + `text-on-inverse`, off `fill` + `text`; `space-2` hint caption (one line kept)
- Row "Name" + chevron; Foot tight (place `size-control`, margin `space-2`/`space-3`; Button full "Save schedule")
- Temperatures: the radiators' step decimals, Settings unit; °F whole numbers, 12-hour (R-5.5, R-5.6)
States:
- blank: one line 20.0° every day, no band, "It can be saved once a radiator follows it", disabled
- newline: third part "No days", no tile on, "A line without a day is not saved"
- saving: Button `loading`. failed: Note `danger` "Couldn't save the automation in Home Assistant" /
  "The schedule stays as it was" (R-14)
- not connected: Banner `offline`, no "Delete", no chevrons; Chart without thumb and band; every
  control disabled; Days flat (on `fill-pressed` + `text`, off `fill` + `text-tertiary`), no hint;
  "Home Assistant isn't connected, so the schedule can't be changed"; Button disabled
Interactions: tap a level -> ChangePicked; drag the thumb: up/down in radiator steps, sideways in
30 min, not past neighbours, the window widens while dragging (R-5.7, R-5.8, spec 8); minus, plus,
time do the same; "Add a change" splits the level (disabled on 30 min); "Remove"; Segmented ->
LinePicked; "Add a line" (max 7) copies the line without days; an off day -> DayMoved (R-6.1);
"Save schedule" -> publish, onBack (R-3.1, R-13.1), disabled with no radiator or no name (R-19.3).
Motion: drag follows the finger and snaps; thumb, band, window re-fit, line cross-fade, tiles,
Segmented `dur-state`; buttons `dur-press`; reduced motion: cross-fades only.

### Delete an automation (dialog)
Board: automations/au-heat-delete (light, dark)   Spec: R-13.2–R-13.5
Layout: the heating schedule under Scrim; Dialog `danger`, `dialog-width`: "Delete Heating schedule:
Living room, Office?" / "Home Assistant stops running it. Its radiators keep the temperature they
have" / "Cancel", "Delete" (Button `danger`). Every form that exists has "Delete" the same way.
Interactions: "Delete" -> removed in the app and in Home Assistant, onBack; "Cancel" keeps it.
Motion: Dialog and Scrim `dur-panel`; reduced motion: cross-fade.

### Radiators
Board: automations/au-details-content (light, dark)   Spec: R-4.1, R-6.2, R-6.3, R-6.7, R-20.1
Layout (Page "Radiators"): every linked radiator by room as a Row: title name, subtitle room,
`detail` the schedule it follows ("Follows Heating schedule: Bedroom" | "Moves here from Heating
schedule: Bedroom"), trailing `check` | `choice`, hairline between; `space-6`; a radiator no longer
linked as Reason: name / "Bathroom. Not linked any more, so the schedule skips it".
Interactions: tap -> RadiatorToggled(id) (draft; one schedule per radiator, R-6.7); back -> the
schedule; "Save schedule" publishes (R-4.1, R-6.3).

### Holiday
Boards: automations/au-holiday-off, -set, -early, -on (light, dark)   Spec: R-7.1–R-7.4, R-8.2, R-8.3, R-8.5
Layout (Form; Page "Holiday"): lead `type-body` (gutter, `space-2` under): off `text-secondary`
"The heating schedules pause and every radiator stays at one temperature until you are back"; on
`text` "Paused until 6 Dec"; Row "Back on", `value` the date | "Pick a date", chevron; Figure
(margin `space-4` 0): "16.0°" `type-display` (HANG when it starts with "1"), IconButton `fill`
minus, plus, caption "Every radiator, while you are away"; Foot (message place `size-control`,
margin `space-4` 0) + Button full "Pause schedules".
States: off: place empty, Button disabled; set: "The schedules run again on 6 Dec at 00:00.
Lighting and cleaning schedules keep running"; early: `danger` "Pick a date after today", disabled
(R-7.3); on: Button secondary "Resume schedules now", "Resuming puts the radiators back on their
schedules at once".
Interactions: "Back on" -> date picker (missing); minus/plus in the radiators' steps and limits
(R-7.4); "Pause schedules" -> HolidayStarted, onBack; "Resume schedules now" -> HolidayEnded (R-8.5).
Motion: as every form: message cross-fade `dur-state`, buttons `dur-press`.
Added 2026-11-30, board automations/au-holiday-date (light, dark): the set form under Scrim, DatePicker sheet
"Back on", "December 2026" (1st on Tuesday), 6 picked; days up to today `text-tertiary`, not tappable
(R-7.3), today ringed `outline`. Chevrons -> MonthChanged(±1); day -> DayPicked(d); "Set" -> ReturnDateSet,
closes; "Cancel"/Scrim -> closes. Motion: Sheet and Scrim `dur-panel`; reduced: cross-fade.

### Presence simulation
Boards: automations/au-presence-off, -running (light, dark)   Spec: R-9.1–R-9.5, R-9.9
Layout (Form; Page "Presence simulation", "Delete"): running: lead `text` "Running until 12 Dec"
("Running" without end); Rows "Rooms" (subtitle), "Ends" (`value` "When I stop it" | date), "Name";
Foot: off "Lamps in Living room and Hall go on and off at random times while it is dark. Other
lamps stay as they are" + "Start"; running "When it stops, the lamps it switched on go off" + "Stop".
Interactions: "Start" -> publish and run (never by itself, R-9.4); "Stop" -> stop (R-9.3, R-9.9).

### Lighting schedule
Boards: automations/au-light-blank, -content, -changed, -failed (light, dark)   Spec: R-2.2, R-10.1–R-10.4, R-13.1, R-14, R-18.1, R-18.3
Layout (Form; Page "New lighting schedule" | "Lighting schedule" + "Delete"): Rows "Rooms",
"Switch on" and "Switch off" (`value` time), Days (margin-top `space-4`, hint line, `space-2`
under), Row "Name"; Foot "Lights in Hall go on at 17:30 and off at 23:00 on Mon to Fri" + "Save schedule".
States: blank: "Pick rooms or zones", 18:00/23:00, no day + hint "Pick at least one day", disabled;
failed: Note `danger` as the heating schedule; changed: Note `caution` "Changed in Home Assistant" /
"The version in the app counts. Publish it to put it back", Button "Publish again" (R-18.3).
Interactions: "Rooms" -> Rooms page; times -> time picker (missing); tap a day -> toggle; save ->
publish, onBack.
Added 2026-11-30, board automations/au-light-time (light, dark): the content form under Scrim, TimePicker
sheet "Switch on", 17:30, 24-hour (12-hour adds the AM/PM wheel, Settings > Units). Wheels ->
TimeChanged(h, m); "Set" -> OnTimeSet, closes; "Cancel"/Scrim -> closes. Motion: Sheet `dur-panel`.

### Timer
Board: automations/au-timer-content (light, dark)   Spec: R-11.1–R-11.3
Layout (Form; Page "New timer"): Row "Devices"; Figure "30" + unit "min" (`type-body`
`text-secondary`, `space-2`), minus/plus steps of 5, caption "Until they switch off"; Row "Name";
Foot "Floor lamp and Soundbar switch off 30 minutes after you start it. Then the timer leaves the
list" + "Start timer". Interactions: "Devices" -> Devices page; "Start timer" -> publish, onBack.

### Your own (when... then...)
Boards: automations/au-blank-empty, -sunset, -time (light, dark)   Spec: R-2.3, R-16.1, R-16.2, R-16.4, R-16.5
Layout (Form; Page "Your own"): SectionTitle "When", Row (what starts it; `value` time), Days when
it is a time; SectionTitle "Then", Row (what it does); `space-6`; Row "Name"; Foot + "Save automation".
States: empty: "Pick what starts it", "Pick what it does", name "Named after what you pick",
disabled; sunset: "Applies Dusk in Whole home every day when the sun sets"; time: 22:30 on Mon–Thu,
Sun, "Switches off Floor lamp and Dining pendant at 22:30 on Mon to Thu and Sun".
Interactions: "When" row -> When page; "Then" row -> Then page; save -> publish, onBack.

### Pickers: When, Then, Rooms, Devices
Boards: automations/au-when-content, au-then-content, au-rooms-content, au-devices-content (light, dark)
Spec: R-16.1–R-16.5, R-2.4, R-11.2
Layout (Page, rows only): When: "At a time" / "On the days you pick", "At sunrise", "At sunset"
(`choice`/`check`), "When a device changes" (chevron). Then: "Apply a scene" / "Of a room or a
zone" (chevron, no hairline); SectionTitle "Or a device"; Lamps, Radiators, Speakers, Robot vacuum
with leading Icon and a subtitle, chevron. Rooms: "Whole home" (`choice`, no hairline);
SectionTitle "Zones" + zone rows (subtitle its rooms); SectionTitle "Rooms" + room rows. Devices:
leading Icon of the kind, name, subtitle room, `check`/`choice`.
Interactions: a choice picks (When: one; Rooms: several, "Whole home" unpicks the rest, a zone is
picked as a zone); chevrons open pages not drawn (device change, scene tiles, device controls).

### Name
Boards: automations/au-name-content, -empty (light, dark)   Spec: R-19.1–R-19.3
Layout (NameForm, gutter `space-6`): Field "Name of the automation" (focus | error); message place
`size-control` high (margin `space-4` top, `space-6` bottom): caption "It is listed under this
name" | `danger` "An automation needs a name"; Button full "Use this name" (disabled while empty).
Interactions: type -> NameChanged; "Use this name" -> back to the form with the name (R-19.2).

### Variants
| name | board | theme | state | check | masks (px at scale 2) |
|---|---|---|---|---|---|
| list-content, -holiday / -dark | automations/au-list-<state> | light / dark | as named | pixel | status, nav |
| list-empty, -offline / -dark | automations/au-list-<state> | light / dark | as named | look | status, nav |
| create-content, -presence / -dark | automations/au-create-<state> | light / dark | as named | pixel | status, nav |
| heat-blank, -content, -weekend, -newline, -fahrenheit, -failed / -dark | automations/au-heat-<state> | light / dark | as named | pixel | status, nav |
| heat-saving / -dark | automations/au-heat-saving | light / dark | saving | pixel | status, nav, spinner [388,1688,436,1736] |
| heat-offline, -delete / -dark | automations/au-heat-<state> | light / dark | as named | look | status, nav |
| details-content / -dark | automations/au-details-content | light / dark | content | pixel | status, nav |
| holiday-off, -set, -early / -dark | automations/au-holiday-<state> | light / dark | as named | look | status, nav |
| holiday-on / -dark | automations/au-holiday-on | light / dark | on | pixel | status, nav |
| presence-off / -dark | automations/au-presence-off | light / dark | off | look | status, nav |
| presence-running / -dark | automations/au-presence-running | light / dark | running | pixel | status, nav |
| light-blank, -content, -changed, -failed / -dark | automations/au-light-<state> | light / dark | as named | pixel | status, nav |
| light-time / -dark | automations/au-light-time | light / dark | picking the on time | pixel | status, nav |
| holiday-date / -dark | automations/au-holiday-date | light / dark | picking the date | look | status, nav |
| timer-content / -dark | automations/au-timer-content | light / dark | content | look | status, nav |
| blank-empty, -sunset / -dark | automations/au-blank-<state> | light / dark | as named | pixel | status, nav |
| blank-time / -dark | automations/au-blank-time | light / dark | time | look | status, nav |
| when, then, rooms, devices, name-content, name-empty / -dark | automations/au-<id> | light / dark | as named | pixel | status, nav |
Masks: status bar [0, 0, 824, 64] (`board-status` 32); navigation handle [0, 1782, 824, 1830]
(`board-nav` 24); the saving spinner is still on the board and turns in the app. Fixed data and no
WebView: `pixel`; `look` where a paragraph wraps over two lines (line breaks depend on the text
engine), as in settings. Name-content has no caret drawn.

## Notes for the plan
- Missing token: chart height 192 dp (spec 11.1).
- Shared asks (spec 9), for the architect: `Days` (vacuum and automations), `Foot` (rooms, vacuum,
  automations), TimePicker and DatePicker (missing, not drawn), `Panes` for a tablet.
- Owner points carried from spec 11 (non-blocking): presence's Switch is start and stop (11.4); the
  holiday Switch opens the page and the pause starts with "Pause schedules" (11.5, the spec says
  "set with the switch"); spec gaps drawn with an answer (11.6).
- Review round 2 note: the lines' row is 8 dp lower with the Segmented than with the sentence, so
  the chart moves when a second line is added; a min height of `size-control` would hold it (not in
  the board; implement the board).
- The heating schedule page is exactly a phone's window high; lower windows or larger fonts scroll.
- Not drawn (spec 11.12): tablet, more than three lines, pickers, the pages behind "When a device
  changes", scenes and device kinds, the refused-switch snackbar, other forms offline, the heating
  schedule during the holiday ("Paused for the holiday until 6 Dec" in the message place).
- The cleaning schedule is vacuum's `vc-schedule-*`; its name row (R-19) is asked for in vacuum.
