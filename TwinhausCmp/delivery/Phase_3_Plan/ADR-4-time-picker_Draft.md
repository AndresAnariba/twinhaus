# ADR-4: `AppTimePicker`, the shared picker of a time of day
Date: 2026-11-30   Raised by plan: vacuum (also drawn for automations; if another plan drafts the same component under
another number, the overview keeps one and merges the parameters)

## Context
Architecture section 03: `core:designsystem` holds generic building blocks only, and a new component needs an ADR.
ADR-1 lists no time picker. The design draws one as a shared base component, `TH.TimePicker` in
`claude-design/design/shared-pickers.jsx` (foundation design spec section 8 "Pickers", specimen `cp-pickers-states`),
used by `vc-schedule-time` (vacuum, R-12) and `au-light-time` (automations). Rule of two holds (vacuum, automations).
It knows no feature: it shows an hour and a minute and reports them. Material 3's `TimePicker` is a clock dial and
`TimeInput` two fields; neither is the drawn wheel, so the component is built from foundation parts.

## Decision
`core:designsystem` gets `component/AppTimePicker.kt`:
`@Composable fun AppTimePicker(title: String, hour: Int, minute: Int, twelveHour: Boolean, onChange: (hour: Int, minute: Int) -> Unit,
onSet: () -> Unit, onDismiss: () -> Unit, setText: String, cancelText: String, modifier: Modifier = Modifier)`.
- `hour` 0..23 and `minute` 0..59 are hoisted: each settled wheel calls `onChange`; the confirm button (`setText`, "Set" or the design's
  `confirm`) calls `onSet`; "Cancel" and a tap on the scrim call `onDismiss`. The caller keeps the value it had.
- Look (board `vc-schedule-time`): `AppScrim` plus a modal sheet with one height and no handle (the `AppSheet` look,
  not its peek behaviour), title `type-title` on the gutter, wheels on `space-4`: hours, a bare ":" and minutes, plus
  AM/PM on `space-4` with `twelveHour`; five lines of `size-control-sm`, the middle one on a band of `fill`
  `radius-xs`; tones text, text-secondary, text-tertiary outwards; buttons quiet "Cancel" and primary "Set" at the end.
  Tablet (`AppLayout.Tablet`): `content-max` plus two gutters wide, centred.
- Wheels: `LazyColumn` with `rememberSnapFlingBehavior(lazyListState, SnapPosition.Center)` (Compose foundation
  `gestures.snapping`, checked 2026-11-30 on developer.android.com); hours and minutes wrap around.
- Accessibility: each wheel is one adjustable node (`stateDescription` with the value, `setProgress`), so TalkBack
  changes it without scrolling. Test tags `time_picker_hours`, `time_picker_minutes`, `time_picker_period`,
  `time_picker_set`, `time_picker_cancel`.
- Motion: sheet and scrim `dur-panel`; reduced motion: cross-fade `dur-state`. core:designsystem has no strings: the
  caller passes `setText` and `cancelText` (core:ui terms "Set", "Cancel").

## Consequences
- Modules: core:designsystem only (no new dependency: Compose foundation is already in the stack).
- Plans: vacuum (task V7 builds it, first user), automations (uses it by name). The heating plan may use it if its
  schedules need it. The `DatePicker` of the same file is not part of this ADR; its first user drafts it.
- Tests: `AppTimePickerScreenshotTest` (24-hour, 12-hour, light, dark, font scale 1.5) and an `AppTimePickerTest`
  (wheel settle calls `onChange`, Set and Cancel). No rule change.

## Alternatives considered
- Material 3 `TimePicker` / `TimeInput`: not the drawn component (dial or fields), fails the pixel check of `schedule-time`.
- A local picker in the vacuum feature: automations draws the same component; two copies would drift.
