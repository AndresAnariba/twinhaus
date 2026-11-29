# Design: vacuum
Boards: claude-design/design/vacuum.jsx (`vc-*`, 24)   Visual spec: claude-design/design/09-vacuum-spec.md
Brief: claude-design/design/vacuum-brief.md   Spec notes: delivery/Phase_1_Spec/vacuum_Approved.md
Visual check config: delivery/Phase_2_Design/vacuum.visual.json

Units: 1 board px = 1 dp, type in sp. Token names are the `tokens.css` names; `_system_Approved.md` gives
none a code name yet ("none yet", chosen in the foundation plan), so tokens and components are named by
their design names. `_inventory.md` does not exist and `core/designsystem` has no code: every base
component is "new". Rendered and looked at (scale 1, `claude-design/preview/out/vc-map/`): the 16 house
boards (day in light, `-night` in dark) and the 7 schedule boards in light and dark (30 renders).
The Screens table of the spec notes names no boards: the mapping covers `vacuum.jsx` and its spec.
Design review: `vacuum_design-review.md`, Verdict: pass.

## Mapping summary
- Reused base components (`_system_Approved.md`, status new): Text, Icon (`back`, `close`, `chevron`,
  `check`, `alert`, `offline`), Button (primary, secondary, quiet; `control`, `control-sm`; disabled flat,
  loading; `tone="danger"`), IconButton (`fill`, `float`), Switch (on, off, disabled), Segmented (default,
  disabled), ControlLabel, LightDot (`tone=clean`, `off`), Row (trailing `check`, `choice`, `chevron`, a
  Switch; `mark`; states default, stale), SectionTitle, Reason, StateBlock (empty), Note (`danger`),
  Dialog (`danger`), Snackbar (`over="canvas"`), Banner (`offline`, via HouseScreen), Sheet, SidePanel,
  PanelHead, HouseScreen (StatusBar, TopControls `left="back"`), Mic (`idle`, `disabled`), Page, AppBar,
  Spinner (via Button loading), Scrim (via Dialog).
- Reused shared domain component: none. `VacuumPanel` (device-control) is not used: it has "Pick rooms",
  no "Start", a close button and no place for the lists (design spec 7). Its arrangement is copied.
- New components (local to the feature):
  - RobotPanel: the page's panel. PanelHead + Robot (dot, state, stats, Start/Stop/Dock) + Choices
    (ControlLabel + Segmented per choice) + Rooms (SectionTitle + RoomRows) + Schedules (SectionTitle,
    a Row with a Switch per schedule, "New schedule" or Reason). Every Vacuum page board.
  - RoomRows: "Whole home" + one choice Row per room. RobotPanel (tablet, scrolled) and ScheduleForm.
  - SwitchPanel: PanelHead "Robot vacuums" with close + one Row per robot. `vc-switch-list-night`.
  - Days: seven on/off tiles. ScheduleForm only (spec 7 asks for it on `TH` once automations draws one).
  - ScheduleForm: time figure, Days, RoomRows, message place, save, constant line. `vc-schedule-*`.
  - TimePicker: missing in the shared files (spec 7): a dialog of hours and minutes, 12 or 24 hours by
    the device. Not drawn; opened by "Set time" and by the figure. Heating schedules will need it too.
  - Added 2026-11-30: TimePicker is now drawn as a shared component, `TH.TimePicker` in
    `shared-pickers.jsx` (spec: `00-foundation-spec.md`, 8 "Pickers"; specimen `cp-pickers-states`): a modal
    Sheet (no handle) over Scrim, title `type-title`, wheels hours : minutes (+ AM/PM with 12-hour), band
    `fill` `radius-xs`, "Cancel" quiet + "Set" primary. A new base component for `_system` (not in
    `_inventory.md`). Board `vc-schedule-time`.
  - Not a component: `Marked` (the board's SVG stand-in for the viewer marking rooms; see Notes).
- Missing tokens: none. Every colour and length is a token or a sum of tokens.
- Raw values kept literal: `HANG` -0.06em, the left margin of the schedule's time when it starts with
  "1" (spec 9). The time figure sets `proportional-nums` (spec 4.1), against the foundation's "figures
  tabular everywhere"; kept as the spec says. Not design values: `IMAGE`, `ISO`, `PLAN`, `MARK` 0.3.
  Sample data in `vacuum.jsx` constants `PLAN` (room names), `PICKED`, `PICKED_END`, `NAMED` 3, `MODE`,
  `SUCTION`, `WATER`, `FULL`, `ROBOT`, `ROBOTS`, `LINKED`, `SCHEDULES`, `DAYS`, `FORM`, `COPY` (fixtures copy them).

## Screens

### Vacuum page (phone)
Boards: vacuum/vc-page-rest, -picked, -nowater, -several, -empty, -failed (light, day); vc-page-cleaning-night,
-pulled-night, -basic-night, -suction-night, -offline-night (dark, night)
Spec: R-1.1, R-2, R-3, R-4, R-5, R-6, R-7, R-8, R-9, R-10, R-11.1 to R-11.3, R-15.1, R-15.3, R-16, R-17, R-18, R-19
Size: 412x915 dp, render scale 2
Layout (HouseScreen at home level, whole house in view, no weather text, IconButton `back` `float`, Mic
`idle`; Sheet as device-control; VacuumContent supplies its content, RobotPanel; the 3D view is the slot):
- PanelHead: title robot name `type-headline` `text`; summary `type-caption` `text-secondary`, one line,
  ellipsis: "Whole home, or tap the rooms to clean" | picked names in pick order joined ", " (up to
  `NAMED` 3) | "4 rooms" | "All rooms" | "Whole home. This robot can't clean single rooms" | "Last known
  state". No close. Several robots: trailing Button secondary `control-sm` "Other robots"
- gutter `space-6`: LightDot (`clean` cleaning/returning, else `off`) + state `type-body`, gap `space-2`;
  stats `type-caption` `text-secondary` ("62% battery, 18 m² in 24 min"; area and time only when reported)
- `space-4`, one line gap `space-2`: Button "Start" full (flex 1), "Stop", "Dock" (own width). Kinds:
  docked P/off/off; cleaning off/P/S; returning S/P/off; stopped away or error P/off/S (P primary,
  S secondary, off = `disabled`, primary flat)
- Choices, each `space-6` above: ControlLabel (`space-2` below) + Segmented, robot's names in its order;
  "Water" only while the mode mops; more than four levels: a Row that opens choice rows (not drawn)
- Phone at rest: up to the buttons. Pulled: + Choices (`space-6` under), the highest the sheet goes
States (loading: none, the held states, as device-control):
- empty (R-16): Sheet `fit`, StateBlock: "No robot vacuum linked" / "Link a robot vacuum and it shows up
  here" / Button secondary "Devices and model"
- several (R-15.1): first linked robot; "Other robots" in the head. One robot: nothing (R-15.3)
- cannot clean rooms (R-17): the head line says so; no marks, a room tap does nothing; no Rooms list
- failed (R-10): state, buttons and choice back; Snackbar over canvas in the mic's line: "Couldn't start
  Robot vacuum" (also stop, dock, "Couldn't set Suction to Turbo"; not drawn)
- not connected (R-11): Banner `offline` under the back button; model and marks `opacity-stale`; summary
  "Last known state"; dot `opacity-disabled`, words full strength; every Button `disabled`; Segmented
  `disabled` with labels `text-tertiary`; Mic `disabled`; rooms do not pick
Interactions:
- tap a room in the model -> RoomToggled(room) (R-2.1, R-2.5); deviceTapped and room opening ignored on
  this page; pinch, pan, rotate, tilt stay on
- Start -> StartTapped: picked rooms, or whole home when none or unsupported (R-2.2, R-6, R-17.2); shows
  "Cleaning" at once, then HA's state (R-9). Stop -> StopTapped (R-7.1, R-7.2). Dock -> DockTapped (R-8.1)
- Segmented -> ModeChosen / SuctionChosen / WaterChosen, sent at once (R-3.1, R-4.1, R-5.1); picks and
  choices kept per robot (R-19)
- "Other robots" -> SwitcherOpened (R-15.2). "Devices and model" -> graph lambda onOpenDevicesAndModel
  (R-16.2). back -> graph lambda onBack
Motion: mark, head line, Segmented, dot `dur-state`; buttons `dur-press`; "Water" cross-fades as the sheet
height changes in `dur-state`; failed as device-control 8. Reduced motion: cross-fades `dur-state`.

### Rooms and cleaning schedules (the sheet scrolled)
Boards: vacuum/vc-list-content-night, vc-list-offline-night (dark, night)
Spec: R-2.1, R-2.5, R-11.2, R-11.4, R-12, R-14.1, R-20.1, R-20.2, R-20.6, R-20.7
Size: 412x915 dp, render scale 2
Layout (RobotPanel scrolled to its end; the PanelHead stays, the rest scrolls under it inside the pulled-up
height; the sheet does not grow):
- Rooms (not for a robot that cannot): SectionTitle "Rooms" `space-6` above (with the title's own
  `space-6`: `space-12` from the choices); RoomRows: Row "Whole home" (`check` while none picked, else
  `choice`; a tap unpicks every room), then each room in the home's order, `check` / `choice`, dividers
- Cleaning schedules: SectionTitle, `space-6` above; per schedule a Row: title days and time ("Mon to Fri,
  09:00", "Every day", device time format), subtitle rooms or "Whole home", trailing Switch; then Row
  "New schedule" trailing `chevron`, no divider; bottom `space-4`. Also schedules made in Automations
States:
- empty schedules: only "New schedule" (not drawn)
- not connected (R-11.4): rows `stale`, Switches `disabled`; in place of "New schedule" a Reason (min
  `size-row`): "New schedule" / "Home Assistant isn't connected, so a schedule can't be saved"
Interactions:
- tap a room Row -> RoomToggled(room), the same as in the model (R-2.1, R-2.5)
- tap a schedule Row -> ScheduleOpened(schedule) (R-20.2); Switch -> ScheduleSwitched(on), at once, back
  with a Snackbar if HA refuses (R-20.6, R-20.7); "New schedule" -> NewScheduleOpened (R-12)
Motion: Switch `dur-state`; mark fade `dur-state`. Reduced motion: cross-fades `dur-state`.

### Robot vacuums (switcher)
Board: vacuum/vc-switch-list-night (dark, night)   Spec: R-15.2
Size: 412x915 dp, render scale 2
Layout (SwitchPanel, Sheet `fit`, bottom `space-2`):
- PanelHead "Robot vacuums", trailing IconButton `close` `fill`
- one Row per linked robot: title name; `mark` LightDot (`clean` / `off`) + subtitle "Docked, 100%
  battery"; trailing `check` on the shown robot, `choice` otherwise; divider between rows
Interactions: tap a Row -> RobotChosen(robot), shows it and closes the list (R-15.2); close -> SwitcherClosed
Motion: panel content cross-fades and the sheet height changes in `dur-panel`.

### Vacuum page (tablet, width 840 and more)
Boards: vacuum/vc-page-picked-tablet (light, day), vc-page-cleaning-night-tablet (dark, night)
Spec: R-2 to R-8, R-18
Size: 1280x800 dp, render scale 2
Layout: SidePanel (as device-control: `panel-width`, `radius-lg`, `shadow-2`, `border` `hairline`, right and
bottom `space-4`), not `fit`: RobotPanel with everything (state, buttons, choices, Rooms, Schedules);
the panel scrolls. Mic bottom left of the panel by `space-2`. The model fills the rest with the marks.
States, interactions, motion: as the phone.

### Cleaning schedule
Boards: vacuum/vc-schedule-blank, -filled, -edit, -long, -saving, -failed, -delete (each light and dark)
Spec: R-12, R-13.1, R-13.3, R-13.4, R-20.2 to R-20.5
Size: 412x915 dp, render scale 2
Layout (Page, back; title "New schedule" | "Cleaning schedule"; AppBar as heating; an existing schedule has
AppBar trailing Button quiet `control-sm` `tone="danger"` "Delete schedule"):
- gutter `space-6`, row gap `space-4`: time `type-display` `text`, `proportional-nums`, margin-left `HANG`
  when it starts with "1"; Button secondary "Set time"
- `space-6`, Days: 7 tiles, gap `space-1`, `size-control` high, `radius-sm`, `type-label`; off `fill` + `text`,
  on `inverse` + `text-on-inverse`; week starts per device locale. `space-2`, one `type-caption`
  `text-secondary` line kept: "Pick at least one day" or empty; `space-2` under it
- RoomRows (no title), full width
- gutter: message place `size-control` high, `space-4` above and below: `type-caption` `text-secondary`
  sentence (two lines, then ellipsis), or Note `danger`, or nothing while no day
- Button primary full "Save schedule"; `space-2`, `type-caption` `text-secondary` "Cleans with the mode
  and levels the robot is set to at that time"
States:
- blank (R-12.3): 09:00, no day, "Whole home" checked, Save `disabled` (flat)
- filled / edit / long (R-12.1, R-12.4, R-20.2): sentence "Cleans the whole home on Mon, Wed and Fri at 09:00"
- saving (R-13.1): Save `loading` (Spinner `size-icon-sm`). failed (R-13.3, R-13.4): Note `danger`
  "Couldn't be saved in Home Assistant" / "The schedule was not saved" (existing: "The schedule stays as it was")
- delete (R-20.3): Dialog `danger`: "Delete this schedule?" / "Home Assistant stops running it, and it
  leaves Automations too" / "Cancel", "Delete schedule"
Interactions:
- time figure or "Set time" -> TimePickerOpened (figure: a button named with the time); TimeSet(h, m)
- day tile -> DayToggled(day); room Row -> RoomToggled(room); "Whole home" -> RoomsCleared (R-12.4)
- Save -> SaveTapped: publish to HA as an automation, then graph back to the Vacuum page (R-13.1, R-14.1);
  failure stays (R-13.3). Delete -> DeleteAsked; confirm -> DeleteConfirmed, back (R-20.4); Cancel (R-20.5)
- back -> graph lambda onBack
Motion: page transition as every page; tiles `dur-state`; Dialog `dur-panel`. Reduced: cross-fades `dur-state`.
Added 2026-11-30, board vacuum/vc-schedule-time (light, dark): the filled form under Scrim, TimePicker sheet
"Starts at", 09:00, 24-hour. Wheels turn -> TimeChanged(h, m); "Set" -> TimeSet(h, m), the sheet closes;
"Cancel" or a tap on Scrim -> closes, time unchanged. Motion: Sheet and Scrim `dur-panel`; reduced: cross-fade.

### Variants
| name | board | theme | state | check | masks (px at scale 2) |
|---|---|---|---|---|---|
| page-<state> (rest, picked, nowater, several, empty, failed) | vacuum/vc-page-<state> | light | as named | look | status |
| page-<state>-night (cleaning, pulled, basic, suction, offline) | vacuum/vc-page-<state>-night | dark | as named | look | status |
| switch-list-night, list-content-night, list-offline-night | vacuum/vc-<id> | dark | as named | look | status |
| page-picked-tablet / page-cleaning-night-tablet | vacuum/vc-page-... | light / dark | content | look | status (tablet) |
| schedule-<state> / -dark (blank, filled, edit, long, failed, delete) | vacuum/vc-schedule-<state> | light / dark | as named | pixel | status, nav |
| schedule-saving / -dark | vacuum/vc-schedule-saving | light / dark | saving | look | status, nav |
| schedule-time / -dark | vacuum/vc-schedule-time | light / dark | picking the time | pixel | status, nav |
Masks: status [0, 0, 824, 64] (tablet [0, 0, 2560, 64]); nav [0, 1782, 824, 1830]. House boards show the
WebView: `look`. Schedule pages have fixed data and no WebView: `pixel`, except saving (the spinner turns).

## Notes for the plan
- Bridge gap (design spec 8.12, as device-control): marking several rooms and framing the whole house are
  not in bridge 1.5. A renderer change; the board's `Marked` is a stand-in. Its mark should follow the
  house, not the theme.
- Head stays while the sheet scrolls, at the pulled-up height (spec 8.4): the foundation does not say how
  a sheet scrolls.
- Shared changes the design asks for, not made (spec 7): TimePicker; `Days` on `TH`; room marks and the
  example home's plan shared; `VacuumPanel` in parts; `Row state="stale"` also stepping back `check` and
  `choice` (`vc-list-offline-night` draws them full strength); a Row-with-Switch specimen.
- R-11.1 "greyed": drawn as the model at `opacity-stale` and the dot at `opacity-disabled`, words full
  strength (foundation: `opacity-stale` is for the model only, never text). Non-blocking.
- Spec gaps kept from the design spec (non-blocking): changing or switching a schedule while not connected
  (drawn: no, 8.10); which robot a schedule is for with several (drawn: the one shown; the list shows its
  schedules, 8.11); all rooms picked sent as rooms, not the whole home (8.17).
- For the owner (non-blocking, design spec 8): "Start" with the target in the head (8.2); when buttons work
  (8.3); "Other robots" list instead of a Segmented (8.6); schedule as a page (8.7); a day tile 46.9 dp
  wide at 360 (8.16).
- Not drawn (spec 8.14): "returning" and "error", more than four levels, pulled-up panel offline, schedule
  page on a tablet (one `content-max` column, `Page tablet`), the time picker, other snackbars.
- `vc-page-picked-tablet` shows the panel's top; the room list continues under the fold (the panel scrolls).

## Open questions
None blocking.
