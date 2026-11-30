# ADR-3: `AppPanes`, the tablet list beside its detail
Date: 2026-11-30   Raised by plan: heating (also needed by rooms; if the rooms plan drafts the same component under
another number, the overview keeps one and merges the parameters)

## Context
Architecture section 03: `core:designsystem` holds generic building blocks only, and a new component needs an
ADR. ADR-1 lists no two-column layout. Two approved designs draw the same tablet arrangement (width 840 dp and
more): heating ("Tablet: the list beside the dial", `Panes`) and rooms ("Tablet", `Panes`, "the same arrangement as
rooms.jsx `Panes`"; the heating design asks to share it). Both: two columns centred in the window, the list column
`panel-width`, a vertical `hairline` divider `border` wide from under the status bar to the bottom, the detail
column (`panel-width` in heating, `content-max` in rooms), each column with its own `AppTopBar`. Rule of two holds
(rooms, heating). The component knows no feature: it places two slots. `AppPage` cannot express it (one column of
`contentMax`). The Android adaptive skill proposes a Navigation 3 list-detail `SceneStrategy`; section 07 binds this
project to type-safe Navigation Compose, so the panes are one destination's layout, not a scene of two routes.

## Decision
Add to `core:designsystem` `component/`:
`@Composable fun AppPanes(list: @Composable ColumnScope.() -> Unit, detail: @Composable ColumnScope.() -> Unit,
detailWidth: Dp = AppTheme.size.contentMax, modifier: Modifier = Modifier)`: draws the status bar inset (as
`AppPage`), a centred `Row` of the list column (`panelWidth`), the divider and the detail column (`detailWidth`),
both scroll on their own; the navigation bar inset is applied inside each column. It is used only when
`currentAppLayout()` is `Tablet`; below 840 dp each feature shows its phone pages. The open row is drawn by the
caller with `AppRow(state = AppRowState.Selected)` (ADR-1). Test tag of the divider: `panes_divider`.

## Consequences
- Affects heating (T3 builds it) and rooms (uses it); `AppPanesScreenshotTest` (tier 6): two placeholder columns,
  light and dark, 1280x800, widths `panelWidth` and `contentMax`.
- Cost: one small layout composable; no new dependency (window size comes from `currentAppLayout()`, ADR-1).
- No rule changes: `core:designsystem` already exists in sections 01 and 03.

## Alternatives considered
- Each feature draws its own panes: two copies of the same layout and divider; the design asks to share it.
- `ListDetailPaneScaffold` (material3-adaptive-layout): a new library beside ADR-1's window-size-only use, Material
  motion and pane rules the boards do not draw; the adaptive skill itself steers away from it.
- Navigation 3 `ListDetailSceneStrategy`: replaces part of the stack (section 07); not justified by two screens.
