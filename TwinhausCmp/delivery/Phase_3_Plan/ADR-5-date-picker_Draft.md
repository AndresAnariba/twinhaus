# ADR-5: `AppDatePicker`, the shared picker of a day
Date: 2026-11-30   Raised by plan: automations (ADR-4 left the `DatePicker` of the same file to its first user; if the
scenes plan, written at the same time, drafts an ADR under this number, the overview renumbers and keeps both)

## Context
Architecture section 03: `core:designsystem` holds generic building blocks only, and a new component needs an ADR.
ADR-1 and ADR-4 list no date picker. The design draws one as a base component of the design system,
`TH.DatePicker` in `claude-design/design/shared-pickers.jsx` (foundation design spec section 8 "Pickers", specimen
`cp-pickers-states`), used on `au-holiday-date` (holiday return date, automations R-7.1, R-7.3) and asked for the
presence simulation's end date (automations R-9.3, "Ends"). It knows no feature: it shows one month and reports a day.
Material 3's `DatePicker` draws its own header, mode toggle and year list, and Material day cells; it is not the drawn
sheet with "Cancel" and "Set" and would fail the visual check. One feature uses it today (two screens of
automations); the rule of two of section 03 is written for domain types, and this is a generic part the design system
names as shared, so the decision is the human's.

## Decision
`core:designsystem` gets `component/AppDatePicker.kt`:
`@Composable fun AppDatePicker(title: String, monthTitle: String, dayInitials: List<String>, firstColumn: Int,
daysInMonth: Int, picked: Int?, today: Int?, firstEnabledDay: Int, canGoEarlier: Boolean, onMonthChange: (delta: Int) -> Unit,
onDayClick: (day: Int) -> Unit, onSet: () -> Unit, onDismiss: () -> Unit, setText: String, cancelText: String,
previousText: String, nextText: String, modifier: Modifier = Modifier)`.
- Hoisted like `AppTimePicker` (ADR-4): the caller computes the month (`firstColumn` 0..6 with Monday in column 0,
  as drawn; `daysInMonth` 28..31) and keeps the picked day; chevrons call `onMonthChange(-1 | +1)` (back disabled
  when `canGoEarlier` is false); a day before `firstEnabledDay` is `text-tertiary` and not clickable; "Set" calls
  `onSet`, "Cancel" and a tap on the scrim call `onDismiss`. core:designsystem has no strings: every text is passed in.
- Look (board `au-holiday-date`, spec 8): `AppScrim` plus the modal sheet of ADR-4 (one height, no handle, `narrow`
  on a tablet), title `type-title`, month name `label` with plain `AppIconButton` chevrons, initials `caption`
  `text-tertiary`, seven columns of at least `size-touch`, rows of `size-touch`, a day `body` in a round of
  `size-control-sm`: picked `inverse` + `text-on-inverse`, today a ring of `border` in `outline`. Five or six rows.
- Accessibility: each day is a button with its number and "selected" state; the chevrons carry `previousText` and
  `nextText`. Test tags `date_picker_month`, `date_picker_previous`, `date_picker_next`, `date_picker_day_<d>`,
  `date_picker_set`, `date_picker_cancel`.
- Motion: sheet and scrim `dur-panel`; reduced motion: cross-fade `dur-state`.

## Consequences
- Modules: core:designsystem only; no new dependency (Compose foundation). The month arithmetic (first column, length)
  stays with the caller's UI mapper (kotlinx-datetime 0.8.0, already in the stack from daylight).
- Plans: automations (task C6 builds it; holiday and presence use it). No other plan changes.
- Tests: `AppDatePickerScreenshotTest` (light, dark, five and six rows, font scale 1.5) and `AppDatePickerTest` (a day
  before `firstEnabledDay` sends nothing, chevrons, Set, Cancel). No rule change.

## Alternatives considered
- Material 3 `DatePicker` / `DatePickerDialog`: not the drawn component (header, mode toggle, Material cells).
- A local picker in the automations feature: allowed by section 03 while one feature uses it, but the design names it
  a shared base component beside `AppTimePicker`; a second user would have to move it later.
