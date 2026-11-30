# ADR-6: `AppDayTiles` and `AppFormFoot`, two shared parts of a form
Date: 2026-11-30   Raised by plan: automations (if the scenes plan, written at the same time, uses this number, the
overview renumbers)

## Context
Architecture section 03: `core:designsystem` holds generic building blocks only; a new component needs an ADR; a
composable that knows a feature's domain stays in its feature; a feature never imports another feature. The
automations design (spec section 9, "Notes for the plan") asks for two of its parts to be shared:
- `Days`: seven on/off tiles of the week, drawn the same in automations (heating, lighting and "your own" forms) and
  in vacuum's cleaning schedule (`vc-schedule-*`, vacuum mapping "Days"). The vacuum plan draws it locally
  (`presentation/schedule/components/DayTiles.kt`), so two copies would exist. Rule of two holds.
- `Foot`: the message place of `size-control` height above the one full-width button of a form, built the same by
  automations (every form, NameForm), rooms (RenameForm) and vacuum (ScheduleForm). Rule of two holds.
Neither knows a domain: tiles show labels and on flags, the foot places a message and a button.

## Decision
`core:designsystem` `component/` gets:
- `AppDayTiles.kt`: `data class AppDayTile(label: String, on: Boolean, tag: String)`;
  `@Composable fun AppDayTiles(tiles: List<AppDayTile>, onTileClick: (index: Int) -> Unit, enabled: Boolean = true,
  hint: String? = null, modifier: Modifier = Modifier)`. Seven equal tiles, gap `space-1`, `size-control` high,
  `radius-sm`, `type-label`; on `inverse` + `text-on-inverse`, off `fill` + `text`; disabled is the drawn flat look
  (on `fill-pressed` + `text`, off `fill` + `text-tertiary`, no hint); `hint` a `caption` one line `space-2` under.
  Each tile is a toggleable node (`Role.Checkbox`, its label); test tag = `tile.tag`.
- `AppFormFoot.kt`: `@Composable fun AppFormFoot(button: @Composable () -> Unit, message: (@Composable () -> Unit)? = null,
  tight: Boolean = false, modifier: Modifier = Modifier)`. A message place of `size-control` height (empty when
  `message` is null, so the button never moves), margins `space-4` 0 (`tight`: `space-2` / `space-3`), then the button
  (the caller passes an `AppButton(fullWidth = true)`). The message cross-fades in `dur-state`.

## Consequences
- Modules: core:designsystem only; no new dependency.
- Plans: automations (task C6 builds both and uses them); vacuum: its local `DayTiles.kt` is replaced by `AppDayTiles`
  and its ScheduleForm foot by `AppFormFoot` (late task L3, run in the automations unit, as zones moved `KeyPlan`
  out of rooms); rooms: its RenameForm foot may use `AppFormFoot` (the overview decides; no task here).
- Tests: `AppDayTilesScreenshotTest` (on, off, disabled, hint; light, dark; font scale 1.5), `AppDayTilesTest` (a tap
  calls `onTileClick` with its index; disabled sends nothing), `AppFormFootScreenshotTest` (empty, message, tight).
  Vacuum's `CleaningScheduleScreenshotTest` images must stay unchanged. No rule change.

## Alternatives considered
- Keep each feature's own copy: section 03 forbids one feature using another's; copies would drift from one board.
- core:ui instead of core:designsystem: core:ui holds shared domain-aware UI (device rows, panels); these parts know
  no domain, so the design system is their place.
