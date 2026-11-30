# ADR-2: The ground follows the daylight level (amends ADR-1 `AppGround`)
Date: 2026-11-30   Raised by plan: daylight

## Context
Architecture section 03 and 13.5: a change to a `core:designsystem` component needs an ADR. ADR-1
gives `AppGround(night: Boolean, content)`: two fixed ground role sets, and `canvasVeil` as two
fixed gradients. The daylight design (`delivery/Phase_2_Design/daylight_Approved.md`, "Mapping
summary") asks for more: through the twilight the ground behind the 3D slot is the viewer's mix of
`canvas` day `#F4F1EC` and night `#1E2028` by the daylight level, mixed in linear light as the viewer
mixes `setBackground` and `setNightBackground`; the StatusBar veil is built from that ground of the
moment (92% at 0% and 50%, 0 at 100%); one ink set at a time, day ink from level 0.21 up, night ink
below; `on-canvas-secondary` only on the full day or night ground, `on-canvas` for both lines in
between (spec 4.2); the ink turn is one cross-fade of `AppMotion.state` with `AppMotion.ease`, none
with reduced motion. A Boolean cannot carry this. Compose's `lerp(Color, Color, Float)` mixes in
Oklab (checked in `androidx.compose.ui.graphics.Color.kt`), so the linear mix is named here.

## Decision
`AppGround(night: Boolean, content)` is replaced by `@Composable fun AppGround(daylight: Float,
content: @Composable () -> Unit)` (`daylight`: 1 = day, 0 = night, the level the viewer gets with
`setDaylight`). `AppGroundColors(canvas, onCanvas, onCanvasSecondary, onCanvasFill: Color,
canvasVeil: Brush)` gains `isNightInk: Boolean`; inside `AppGround`, `canvas` is the mix of the two
canvas tokens converted to `ColorSpaces.LinearSrgb`, mixed per channel and converted back to
`ColorSpaces.Srgb`; `canvasVeil` is the vertical gradient of that `canvas` at alpha 0.92 (0%, 50%) and
0 (100%); `isNightInk` is `daylight < AppGroundDefaults.NightInkBelow`; the ink roles are the day or
night set by `isNightInk`, animated with `animateColorAsState(tween(AppMotion.state, easing =
AppMotion.ease))`, snapped when reduced motion is on (the signal of house-view AQ-3);
`onCanvasSecondary` equals `onCanvas` while `0 < daylight < 1`. New: `object AppGroundDefaults {
const val NightInkBelow: Float = 0.21f; const val VeilAlpha: Float = 0.92f }`. `AppHouseScreen`,
`AppMic` and every component that reads `AppTheme.ground` keep their signatures; they get the ground
of the moment through `AppTheme.ground`. `AppGround` stays independent of `AppTheme(darkTheme)`
(daylight R-14).

## Consequences
- Affects ADR-1 (`AppGround`, `AppGroundColors`), the foundation's F3 task, house-view (its
  `HouseContent` calls `AppGround(daylight = state.daylight)`; `HouseUiState.night` is no longer
  needed) and every later plan that puts native UI on the ground (ha-connection Setup, device-linking,
  scenes editor).
- Cost: none in dependencies; one more test class (`AppGroundTest`) and four ground screenshots.
- Weather's `Now` needs no `plain` parameter: the ground roles already give `on-canvas` for both lines
  in the twilight.
- No rule changes: `core:designsystem` already exists in sections 01 and 03.

## Alternatives considered
- Keep `AppGround(night: Boolean)` and let each feature pass its own `canvas` colour: every house
  screen would repeat the linear mix and the veil, and a feature would draw design tokens itself.
- Mix in sRGB or Oklab (`lerp`): the app's ground would not match the viewer's background around the
  model, which the design forbids (daylight design spec 3).
- A third, toned twilight ground: open for the owner in the design (open point 2), not part of this.
