# ADR-1: The first core:designsystem: theme, tokens and App* components
Date: 2026-11-30   Raised by plan: _foundation

## Context
Architecture section 03 and 13.5: every new `core:designsystem` component needs an ADR. The
design system mapping (`delivery/Phase_2_Design/_system_Approved.md`) lists every token as
missing and every base component as new, and leaves the code names to this plan. Section 03
keeps domain components out of the design system; they are not in this ADR (see the
foundation plan, decision OQ-1).

## Decision
`core:designsystem` (package `com.twinhaus.core.designsystem`, `kmp.compose`, libraries only)
gets the theme, the tokens and the components below. Each component takes `modifier: Modifier =
Modifier` (omitted here). Names follow the mapping's base component table one to one; the
board's prop becomes the parameter of the same meaning.

Theme and tokens (`theme/`):
- `@Composable fun AppTheme(darkTheme: Boolean, content: @Composable () -> Unit)`: theme roles.
- `@Composable fun AppGround(night: Boolean, content: @Composable () -> Unit)`: ground roles,
  independent of the theme (spec section 2, OQ-2 of the mapping).
- `object AppTheme { val colors: AppColors; val ground: AppGroundColors; val light: AppLightColors;
  val type: AppTypography; val space: AppSpacing; val radius: AppRadii; val size: AppSizes;
  val motion: AppMotion; val opacity: AppOpacity }` (each `@Composable get()`, `@Immutable` classes).
- `AppColors(page, surface, raised, fill, fillPressed, track, inverse, text, textSecondary,
  textTertiary, textOnInverse, hairline, hairlineStrong, scrim, knob, outline, heat, sound, clean,
  danger, caution: Color)`; `AppGroundColors(canvas, onCanvas, onCanvasSecondary, onCanvasFill:
  Color, canvasVeil: Brush)`; `AppLightColors(white, onLight, onLightFill: Color, hue, kelvin: Brush)`.
- `AppTypography(display, headline, title, body, label, caption: TextStyle)`: Jost, tabular figures
  (`fontFeatureSettings = "tnum"`).
- `AppSpacing(s1, s2, s3, s4, s6, s8, s12: Dp)`, `AppRadii(xs, sm, md, lg, full)`, `AppSizes(border,
  borderFocus, touch, control, controlSm, row, tile, mic, icon, iconSm, iconStroke, dot, thumb, track,
  swatch, picker, switchW, switchH, switchKnob, handleW, handleH, panelWidth, sheetPeek, menuWidth,
  dialogWidth, contentMax: Dp)`, `AppOpacity(disabled, stale: Float)`,
  `AppMotion(ease: Easing, press, state, panel, camera: Int /* ms */, pressScale: Float)`.
- `fun Modifier.appShadow(level: AppElevation): Modifier`; `enum class AppElevation { Level1, Level2 }`.
- `enum class AppLayout { Phone, Tablet }`; `@Composable fun currentAppLayout(): AppLayout`: Tablet
  when `currentWindowAdaptiveInfo().windowSizeClass.isWidthAtLeastBreakpoint(
  WindowSizeClass.WIDTH_DP_EXPANDED_LOWER_BOUND)` (840 dp; 600 to 839 is Phone, foundation spec 9).
- Shared enums: `AppTone { Text, Heat, Sound, Clean, Danger, Caution }`, `AppOver { Page, Canvas, Light }`.

Light surface (`light/`, a port of `light.js`, same numbers):
- `object LightMath { fun blend(lights: List<Color>): List<Color>; fun swatchRows(lights: List<Color>): List<Brush> }`
- `fun Modifier.lightSurface(lights: List<Color>): Modifier`, `AppSwatch(lights: List<Color>, size: Dp)`,
  `AppLightBands(lights: List<Color>)`.

Components (`component/`):
- `AppIcon(icon: AppIcons, contentDescription: String?, size: AppIconSize = Regular, tint: Color = Unspecified)`;
  `enum class AppIcons` (the 25 line icons of the mapping's notes plus the 14 weather drawings);
  `fun AppIcons.Companion.forCondition(condition: String): AppIcons`; `AppMark(drawing: AppMarkDrawing, size: AppIconSize, over: AppOver)`.
- `AppSpinner(size: AppIconSize = Small, tint: Color = Unspecified)`
- `AppButton(text: String, onClick: () -> Unit, kind: AppButtonKind = Primary, size: AppButtonSize = Control,
  enabled: Boolean = true, loading: Boolean = false, icon: AppIcons? = null, tone: AppTone = Text, fullWidth: Boolean = false)`;
  `AppButtonKind { Primary, Secondary, Quiet, Danger }`, `AppButtonSize { Control, Small }`
- `AppIconButton(icon: AppIcons, contentDescription: String, onClick: () -> Unit, kind: AppIconButtonKind = Plain,
  enabled: Boolean = true, tone: AppTone = Text, over: AppOver = Page)`; `AppIconButtonKind { Plain, Fill, Float }`
- `AppSwitch(checked: Boolean, onCheckedChange: (Boolean) -> Unit, enabled: Boolean = true, loading: Boolean = false, over: AppOver = Page)`
- `AppSegmented(options: List<String>, selectedIndex: Int, onSelect: (Int) -> Unit, enabled: Boolean = true)`
- `AppSlider(value: Float, onValueChange: (Float) -> Unit, onValueChangeFinished: () -> Unit = {},
  track: AppSliderTrack = Plain, dot: Color? = null, enabled: Boolean = true)`; `AppSliderTrack { Plain, Hue, Kelvin }`;
  `AppLabeledSlider(label: String, valueText: String, <AppSlider parameters>)`; `AppControlLabel(text: String, enabled: Boolean = true)`
- `AppColorPicker(mode: AppColorMode, onModeChange: (AppColorMode) -> Unit, color: Color?, onColorChange: (Color) -> Unit,
  kelvin: Int, kelvinRange: IntRange, kelvinText: String, onKelvinChange: (Int) -> Unit, swatches: List<Color>,
  selectedSwatch: Int?, onSwatchClick: (Int) -> Unit, modes: List<AppColorMode> = AppColorMode.entries)`; `AppColorMode { Colour, White }`
- `AppLightDot(color: Color?, tone: AppTone = Text, off: Boolean = false, stale: Boolean = false)`
- `AppField(value: String, onValueChange: (String) -> Unit, label: String, placeholder: String? = null, help: String? = null,
  error: String? = null, enabled: Boolean = true, trailing: (@Composable () -> Unit)? = null,
  keyboardOptions: KeyboardOptions = Default, visualTransformation: VisualTransformation = None)`
- `AppRow(title: String, onClick: (() -> Unit)? = null, subtitle: String? = null, detail: String? = null, value: String? = null,
  leading: (@Composable () -> Unit)? = null, trailing: AppRowTrailing = None, tone: AppTone = Text,
  state: AppRowState = Default, divider: Boolean = true)`; `sealed interface AppRowTrailing { None, Chevron, External,
  Check, Choice(chosen: Boolean), Node(content: @Composable () -> Unit) }`; `AppRowState { Default, Selected, Disabled, Stale }`
- `AppSectionTitle(text: String)`, `AppReason(title: String, body: String)`, `AppNote(title: String?, body: String, tone: AppTone = Text, icon: AppIcons = Alert)`
- `AppActionTile(icon: AppIcons, label: String, onClick: () -> Unit, state: AppActionTileState = Default)`; `AppActionTileState { Default, Active, Switched, Disabled }`
- `AppStateBlock(kind: AppStateKind, title: String, body: String? = null, actionText: String? = null, onAction: (() -> Unit)? = null)`; `AppStateKind { Empty, Error }`
- `AppSkeletonRows(widths: List<Float>, icon: Boolean = true)` (OQ-4)
- `AppDialog(title: String, onDismiss: () -> Unit, body: String? = null, confirmText: String? = null, onConfirm: (() -> Unit)? = null,
  cancelText: String, danger: Boolean = false, actions: List<AppDialogAction> = emptyList(), loading: Boolean = false)`;
  `AppDialogAction(label: String, onClick: () -> Unit, danger: Boolean = false)`
- `AppMasked(tail: String, count: Int = 4)`
- `AppBanner(text: String, kind: AppBannerKind, actionText: String? = null, onAction: (() -> Unit)? = null, over: AppOver = Page)`;
  `AppBannerKind { Reconnecting, Offline, Retry, Login, Info }`
- `class AppSnackbarHostState { suspend fun show(message: String, actionLabel: String? = null): AppSnackbarResult }`;
  `AppSnackbarHost(state: AppSnackbarHostState, over: AppOver = Page)`; `AppSnackbarResult { Dismissed, ActionPerformed }`
- `AppScrim(visible: Boolean, onClick: () -> Unit)`
- `AppSheet(peek: Dp = sizes.sheetPeek, handle: Boolean = true, mic: (@Composable () -> Unit)? = null,
  notice: (@Composable () -> Unit)? = null, content: @Composable ColumnScope.() -> Unit)`;
  `AppSidePanel(fit: Boolean = false, content: @Composable ColumnScope.() -> Unit)`
- `AppPanelHead(title: String, summary: String? = null, lights: List<Color> = emptyList(), trailing: (@Composable () -> Unit)? = null)` (lights in the top zone only, OQ-3)
- `AppTopBar(title: String, onBack: (() -> Unit)?, compact: Boolean = false, lights: List<Color> = emptyList(), trailing: (@Composable () -> Unit)? = null)` (the board's `AppBar`)
- `AppPage(title: String, onBack: (() -> Unit)?, banner: (@Composable () -> Unit)? = null, lights: List<Color> = emptyList(),
  trailing: (@Composable () -> Unit)? = null, content: LazyListScope.() -> Unit)`: one column of `contentMax` on a tablet.
- `AppHouseScreen(house: @Composable () -> Unit, left: AppHouseLeft, onLeftClick: () -> Unit, showReset: Boolean,
  onReset: () -> Unit, veil: Boolean, onFreeAreaChange: (AppFreeArea) -> Unit, banner: (@Composable () -> Unit)? = null,
  marks: (@Composable () -> Unit)? = null, onCanvas: (@Composable () -> Unit)? = null, mic: (@Composable () -> Unit)? = null,
  notice: (@Composable () -> Unit)? = null, panelFit: Boolean = false, panel: @Composable ColumnScope.() -> Unit)`;
  `AppHouseLeft { Menu, Back, None }`; `AppFreeArea(top, right, bottom, left: Dp)` (what the viewer gets with `setPadding`).
  Draws StatusBar (with `canvasVeil`), TopControls and CanvasText; the 3D view stays a slot (section 14).
- `AppMic(state: AppMicState, onClick: () -> Unit)`; `AppMicState { Idle, Listening, Thinking, Off, Disabled }`
- `AppMenu(entries: List<AppMenuEntry>, footer: List<AppMenuEntry>, currentKey: String?, onEntryClick: (String) -> Unit,
  onClose: () -> Unit)`; `AppMenuEntry(key: String, label: String)`: whole screen on Phone, a `menuWidth` panel over
  `AppScrim` on Tablet; test tag `menu-entry-<key>` per entry (OQ-5: generic, it knows words and keys, not features).

Font: `Jost[wght].ttf` and `OFL.txt` from `google/fonts`, `ofl/jost/` (the upstream of the design's web build,
Jost 5.3.0, SIL OFL 1.1), in `core/designsystem/src/commonMain/composeResources/font/`; the commit hash is written in
the font folder's README. Weights 300, 400 and 500 through `FontVariation.Settings(FontVariation.weight(n))`.
Icons: vector drawables in `composeResources/drawable/`, drawn from the path data in `claude-design/design/icons.jsx`.

## Consequences
- Affects every feature plan: they use these names and never redefine a token or a base component.
- Cost: one more library pair, `org.jetbrains.compose.material3.adaptive:adaptive` 1.3.0 (window size only; it brings
  `window-core` 1.5.1). No Material theme: the components draw with foundation and the tokens.
- A variable font on Android API 24 and 25 ignores the weight axis (variation settings need API 26); there the text
  falls back to the font's default instance. Accepted for the minimum SDK; above it the weights match the boards.
- One ScreenshotTest per component (tier 6), against the `cp-*` and `fd-*` boards.
- No rule changes: `core:designsystem` already exists in sections 01 and 03.

## Alternatives considered
- Material 3 components restyled with a `MaterialTheme`: the boards are not Material (no tonal elevation, own sheet,
  own menu), and restyling would fight the defaults.
- Static Jost TTF instances: none are published for 5.3.0; making them would need a font tool in the build.
- `AppMenu` in house-view: the menu reaches every feature, so its routing lives in `shared` (foundation plan, OQ-5);
  a feature cannot host it.
