# ADR-7: `AppCard`, and a fixed foot, a label-less field and one notice line for the assistant
Date: 2026-11-30   Raised by plan: assistant (amends ADR-1; if another plan drafted ADR-7 meanwhile, the overview renumbers)

## Context
Architecture section 03: `core:designsystem` holds generic building blocks only, and a new component, or a changed
one, needs an ADR. The approved assistant design (`assistant_Approved.md`, "Notes and open points") asks for shared
changes ADR-1 does not have:
- A card on a page or over the house: `surface`, `hairline` edge `border` 1, `radius-sm` 12 (one row or one state) or
  `radius-md` 20 (two or more rows, or buttons), shadow `shadow-1` only over the house. Drawn by the chat's ActionCard
  and the permission card (feature `assistant`) and by core:ui `LiveCard` (house-view, zones, vacuum). Rule of two holds.
- A page with a fixed foot: the ChatBar stands on the navigation bar inset (`space-2` above it, tablet `space-4`) and on
  the IME inset while the keyboard is open; the list fills the space above, stands at its foot and opens at its end.
  `AppPage` (ADR-1) has a `LazyListScope` body only, no foot and no bottom alignment.
- A field without a label: the ChatBar's Field has no label space (`AppField.label` is a required `String`).
- The Sheet's notice and the Mic on one bottom line (phone: notice flex, gap `space-4`, aligned to the bottom, `space-4`
  above the sheet); tablet `beside`: the notice `panel-width` 400 wide, `space-4` left of the Mic at the bottom right of
  the model's area. ADR-1 has both slots (`AppSheet`, `AppHouseScreen`) but does not place them on one line.
None of them knows a domain: a surface, two layout slots and an optional label.

## Decision
`core:designsystem` `component/` gets `AppCard.kt`: `enum class AppCardShape { Small, Medium }`;
`@Composable fun AppCard(shape: AppCardShape, over: AppOver = AppOver.Page, modifier: Modifier = Modifier,
content: @Composable ColumnScope.() -> Unit)` (`over = Canvas` adds `shadow-1`; no padding of its own). Changed:
`AppPage` + `foot: (@Composable () -> Unit)? = null` (drawn under the list on the navigation bar and IME insets, the
list ends `space-6` above it), `listState: LazyListState? = null`, `bottomAligned: Boolean = false` (the list's
`verticalArrangement = Arrangement.Bottom`), `compactTitle: Boolean = false` (the compact `AppTopBar`, chosen by the
caller); `AppField.label: String?` (null: no label line, `contentDescription` from `placeholder`); `AppSheet` and
`AppHouseScreen` draw `notice` and `mic` on one bottom line as described above when both are given (unchanged
signatures). Test tags: `app_card`, `page_foot`.

## Consequences
- Affects: assistant (ChatContent, ActionCard, permission card), core:ui `LiveCard`, and every caller of `AppField`
  (named argument `label` keeps compiling) and of `AppPage`/`AppSheet`/`AppHouseScreen` (defaults keep them unchanged).
- Tests (tier 6): `AppCardScreenshotTest` (both shapes, page and canvas, light and dark), `AppPageScreenshotTest` +
  foot with the IME open, `AppFieldScreenshotTest` + no label, `AppHouseScreenScreenshotTest` + notice beside mic
  (phone, tablet).
- Cost: one small composable and three optional parameters; no new dependency.
- No rule changes.

## Alternatives considered
- Feature-local cards: three copies of one surface (chat, permission note, LiveCard in core:ui), which the design asks to share.
- Material3 `Card`, `Scaffold(bottomBar)`: Material shapes, tonal elevation and insets rules the boards do not draw;
  ADR-1 already wraps the theme's own parts.
- The ChatBar drawn outside `AppPage`: the page would apply the navigation bar inset twice and lose the tablet column.
