# 00 Foundation: tokens, shared components, the frame of a screen

Boards: `fd-*` (4, foundations.jsx), `cp-*` (16, components.jsx), `ly-*` (9, layouts.jsx;
`ly-home-mixed-night-a` keeps its id after the choice of 2026-11-30, section 11.6).
Requirement ids: none (shared by every feature; `covers: 'shared'`).
New tokens: all of `tokens.css`.
New components: all of `shared-ui.jsx`, `shared-house.jsx`, `shared-pickers.jsx` and `icons.jsx` (section 8).
Status: design review round 1 worked in (2026-11-29); shared pass after six features
(2026-11-29, section 8 "Shared pass" and 11.7 to 11.9); "Light as a surface" added with the
spec update of 2026-11-29 (section 8, 11.11; tokens `on-light`, `on-light-fill`, component
`LampTile`, board `cp-light-states`); `Place` moved in from house-view (2026-11-29, section 8);
variants chosen and the open points of the design system mapping decided (orchestrator, owner
delegated, 2026-11-30: 11.5, 11.6, 11.11, 11.12); waits for the owner's approval.

Sections: 1 Direction, 2 Three axes, 3 Colour, 4 Type, 5 Space, radius, size, elevation,
6 Icons, 7 Motion, 8 Components, 9 Frame of a screen (phone and tablet), 10 Raw values,
11 Decisions and open points.

## 1 Direction

The house is an architect's model standing on a sheet of paper. By day the paper is light,
at night it is slate. The interface is made of the same two materials and nothing else:
panels are card lying on that ground, text is the ink of the other material. There is no
brand colour. Colour on a screen is always the state of the home: a lamp's own light, heat,
sound, cleaning; or a warning. Full wording: `../README.md`, "Design direction".

Not used, on purpose: glass and blur over the 3D view, gradients as decoration, coloured
glows, an accent colour, capital-letter labels, cards around every list, icons in the menu.

## 2 Three axes

| Axis | Set by | Changes |
|---|---|---|
| Theme `data-theme` light, dark | the app's setting (System, Light, Dark) | `page`, `surface`, text, fills, state colours, shadows |
| House `data-house` day, night | the time of day in the model | `canvas` and everything drawn directly on it: `on-canvas`, `on-canvas-secondary`, `on-canvas-fill` |
| Size phone, tablet | window width | layout only (section 9) |

The ground around the house follows the house, never the theme (answers settings OQ-15).
So a part that stands on the ground in ink (text on the ground, the mic, the connection
banner over the house) takes `on-canvas` and `canvas`; a part that is a piece of card (the
sheet, the panel, round floating buttons, dialogs) takes the theme. All four combinations
were rendered; `check.py` checks the contrast of each.

## 3 Colour

Materials: `paper-0`, `paper-100` (day ground, sampled from the example home's day render),
`paper-300`, `paper-500`; `slate-400` to `slate-800` (`slate-800` is the night ground,
sampled from the night render). Boards use roles, not materials.

| Role | Use |
|---|---|
| `page` | background of a screen that is not the house; lists lie directly on it |
| `surface` | sheet, panel, dialog, floating button, card |
| `raised` | the chosen part of a segmented control |
| `fill`, `fill-pressed` | quiet buttons, tiles, pressed rows; they work on `page` and on `surface` |
| `track` | the unfilled part of a slider, the off switch, the sheet's handle |
| `inverse`, `text-on-inverse` | primary button, on switch, slider fill, snackbar, applied action, a banner that needs the user |
| `text`, `text-secondary`, `text-tertiary` | three text roles; tertiary only for placeholders and chevrons |
| `outline` | the edge of a control without fill (field, off switch, hollow dot): 3:1 or more |
| `hairline`, `hairline-strong` | dividers and card edges; never the only sign of a control |
| `heat`, `sound`, `clean` | device states, the same hues the model uses for its own indicators |
| `danger`, `caution` | errors and deleting; warnings. In the light theme `heat` is orange, `caution` olive and `danger` crimson, so the three stay apart at dot size |
| `gradient-hue`, `gradient-kelvin`, `light-white` | the colour field and the warmth track; lamp light, the same in both themes |
| `on-light`, `on-light-fill` | ink and a quiet button's fill on a lamp's light used as a surface (section 8, "Light as a surface"); the same in both themes |
| `scrim` | behind a dialog and behind the menu on a tablet |
| `canvas-veil` | behind the status bar while the model is zoomed and runs under it: the ground's colour at 0.92 across the bar, fading to nothing over the same height below it. Follows the house (section 9) |

Contrast: text roles 4.5:1 on `page` and `surface`; `text-tertiary` and `outline` 3:1.
`python claude-design/preview/check.py --contrast` prints every ratio.

## 4 Type

One family: Jost (variable, SIL OFL 1.1, bundled in `vendor/`). A geometric sans in the
tradition of the 1920s German grotesques, which is where the name twinhaus points; its
light figures carry the large temperature. Weights 300 (display only), 400, 500.

| Role | Size / line | Weight | Use |
|---|---|---|---|
| `display` | 64 / 64 | 300 | one large value on a screen: a temperature |
| `headline` | 30 / 36 | 400 | the name of a place: a room, a page, a menu entry |
| `title` | 22 / 28 | 500 | dialog and state titles, the name of a scrolled page |
| `body` | 17 / 24 | 400 | running text, field input, the title of a row, a value in a row (a radiator's target) |
| `label` | 15 / 20 | 500 | buttons, tiles, banner, the value of a slider |
| `caption` | 13 / 18 | 400 | summaries, help, group names, the name of a control (field, slider, a choice in a panel) |

Weight follows rank: nothing inside a row or a control is heavier than the name that leads its
panel or list. So a value in a row is `body`, and the name of a control is `caption` in
`text-secondary` (`ControlLabel`), never `label`.

Figures are tabular everywhere (`TH.type` sets it). Sentence case everywhere. Temperatures
have one decimal and a degree sign without a unit letter (`21.5°`); the weather value has none.

## 5 Space, radius, size, elevation

Spacing in steps of 4: `space-1` 4, `-2` 8, `-3` 12, `-4` 16, `-6` 24, `-8` 32, `-12` 48.
Gutter of a page and of a panel: `space-6`. Gap between tiles: `space-2`.

Radius by size: `xs` 8 (inside a control), `sm` 12 (buttons, fields, tiles, banner,
snackbar), `md` 20 (dialogs, cards), `lg` 28 (sheet, panel), `full` (round things only:
floating buttons, mic, switch, thumb, dot, swatch). Nothing that holds text is a pill.

Sizes: touch target at least `size-touch` 48 also where the drawn control is `size-control-sm`
36; row `size-row` 64; tile `size-tile` 56; mic `size-mic` 64. Tablet panel `panel-width` 400;
lists and forms never wider than `content-max` 560; sheet at rest `sheet-peek` 264.

Elevation: `shadow-1` (floating buttons, thumbs), `shadow-2` (sheet, panel, dialog, mic), both
tinted with slate and paired with a hairline. On the night ground a shadow shows little; the
surface step and the hairline do the work.

## 6 Icons

`icons.jsx`: one line set on a 24 grid, stroke `icon-stroke`, round caps, colour of the text
beside it. Names: menu, back, close, chevron, check, external, plus, minus, undo, reset, power,
mic, wave, lamp, radiator, speaker, vacuum, sun, thermometer, play, pause, previous, next, alert,
offline. The weather conditions by Home Assistant's name (`TH.CONDITIONS`, a second group on
`fd-icons-set`; drawn by `11-weather-spec.md`, section 2; `sunny` is `sun`).
`TH.Mark drawing size on`: the assistant's mark, the model of a house as a line drawing, and its
waiting state (`16-assistant-spec.md`, section 5); `on="ink"` draws it in the ink of the `Mic`.
The menu has no icons. A feature that needs an icon adds it to this set.

## 7 Motion

One curve `ease` (ease-out). `dur-press` 100 ms: a pressed button scales to `press-scale` or
steps to `fill-pressed`. `dur-state` 200 ms: switch, selection, banner in and out.
`dur-panel` 320 ms: sheet, panel, menu, dialog. `dur-camera` 700 ms: the model moves between
home, room and device; the panel's content cross-fades during it. The spinner turns once a
second, linear. Nothing moves on its own except the spinner and what the model shows. With
reduced motion: no scale, no slide; changes cross-fade in `dur-state`.

## 8 Components

All on `window.TH`. States are props, shown on the named board.

| Component | Board | Notes |
|---|---|---|
| `Button` primary, secondary, quiet, danger; `control`, `control-sm`; icon; full width | `cp-buttons-states` | default, pressed, disabled, loading. Loading keeps the width: the spinner takes the icon's place, or the label's when there is no icon. Disabled: primary and danger are flat (`fill`, label `text-tertiary`), never the kind's colour greyed; secondary and quiet go `opacity-disabled` |
| `IconButton` plain, fill, float | `cp-buttons-states`, `cp-floating-states` | float is the only shape allowed on the model |
| `ActionTile` | `cp-buttons-states` | one-tap action; `active` = applied, a second tap switches back; disabled keeps the flat `fill`, icon and label go `text-tertiary`. The icon is the device, the action is in the words |
| `Switch`, `Segmented`, choice rows | `cp-toggles-states` | the switch flips at once (optimistic), no loading state |
| `Slider`, `LabeledSlider` | `cp-sliders-states` | `dot`: the lamp's light in the thumb; `track`: a gradient, always with a `hairline` edge |
| `ColorPicker` | `cp-picker-modes` | Colour (field and swatches) and White (warmth and swatches) |
| `Field` | `cp-fields-states` | empty, focus, checking, error, stored key, disabled |
| `Row`, `SectionTitle` | `cp-rows-states` | on the page: no card; in a panel: inside the card |
| `DeviceRow`, `LightDot` | `cp-device-states` | the dot is the state. `stale` (last known state): name and summary stay at full contrast, the icon, the dot and switches or buttons go `opacity-disabled`; a trailing value (a radiator's target) is a last known value too and stays `text-secondary` at full opacity. `disabled` (not available): the whole row goes `opacity-disabled` |
| `Banner`, `Snackbar`, `Dialog` | `cp-feedback-kinds` | banner: reconnecting and offline are quiet (`surface`, `hairline`, `text-secondary`); retry and login are ink (`over="canvas"` on the house, `"page"` elsewhere). Touch target `size-touch`, text may wrap |
| `StateBlock`, `SkeletonRows` | `cp-placeholder-states` | empty, loading, error; left-aligned, one action |
| `Mic` | `cp-floating-states`, `-night` | idle; listening = a still ring of `on-canvas-fill` inside `size-mic`, the disc stepped in by `space-2`, so no gap round the button changes; thinking = the assistant's `Mark` being drawn in the button's ink (2026-11-29, was the spinner); off = a piece of card (`surface`, `hairline`, icon `text-secondary`); disabled = the idle look at `opacity-disabled` |
| `StatusBar`, `NavHandle`, `House`, `TopControls`, `CanvasText`, `Sheet`, `SidePanel`, `PanelHead`, `AppBar`, `Menu`, `Scrim` | `ly-*` | the frame, section 9 |

Added with the ha-connection design review (2026-11-29); optional props, the old look is the
default; shown on the `hc-*` boards named, not yet on a `cp-*` board:
- `Snackbar over="canvas"`: on the ground around the house its ink follows the house, like the
  banner (`on-canvas`, text `canvas`); `over="page"` stays `inverse` (`hc-command-failed`, `-night`).
- `Row trailing="choice"`: a choice that is not chosen ends in a ring (`size-icon-sm`, `border`
  in `outline`, in the box of the check); the chosen one has `check` (`hc-switch-ask`).
- `Sheet handle={false}`: a sheet with one height shows no handle; `nav={false}`: the sheet
  stands on the keyboard and does not reach the navigation bar (`hc-setup-*`, `hc-setup-typing`).
- `SidePanel fit`: as tall as its content, anchored at the top (`hc-setup-empty-tablet`).

Added with the settings design review (2026-11-29); optional, the old look is the default;
shown on the boards named, not yet on a `cp-*` board:
- `Page` (`shared-house.jsx`): the whole frame of a page that is not the house: `StatusBar`,
  `AppBar` (`back`, `compact`), the content in one column of `content-max`, `NavHandle` unless
  `tablet`; `banner`: the connection banner at the end of the AppBar's row; `over`: a dialog
  centred on a `Scrim` (`set-*`, `hc-connection-*`, `hc-address-*`, `hc-switch-*`).
- `Masked count tail`: a secret that is never shown in full: round marks of `space-2`, gap
  `space-1`, then its last characters, in the ink of the text around it (`hc-token-rejected`,
  `set-assistant-stored`).
- `Note tone icon title body`: a notice inside a form or a page: icon `icon-sm` in the tone,
  title `label` in the tone, body `caption` `text-secondary`; no tone = a plain reason without
  icon; children stand under the body (`hc-setup-http`, `hc-setup-selfsigned`).
- `Dialog actions`: a question with more than two answers: full-width buttons one under the
  other, gap `space-2`, the way out last and quiet (`set-privacy-automations`).
- `Button flat`: gone as a prop. Its look is now what every disabled primary and danger button
  has (the table above; decided 2026-11-29, section 11.7).
- `Button tone`: another ink for the label of a secondary or quiet button, `danger` for an
  action that deletes (`set-privacy-content`).
- `Row trailing="external"` and the icon `external` (an arrow leaving a box): the row leaves
  the app; `text-tertiary`, in the chevron's box (`set-about-content`).

Added with the device-linking design review (2026-11-29); optional, the old look is the
default; shown on the boards named, not yet on a `cp-*` board:
- `Banner text action`: a notice of a feature in the banner's line, in place of a `kind`:
  always the quiet look (`surface`, inset `hairline`, `shadow-1`, `radius-sm`, `type-label`),
  no icon, padding `space-4` on both sides, the text in `text-secondary` and the action
  `space-2` after it in `text`; as wide as its words (`dl-banner-shown`, `-night`).

Added with the quick-actions design review (2026-11-29); additive, `active` is unchanged;
specimen on `cp-buttons-states`:
- `ActionTile state="switched"`: a quick action that has acted and that the next tap brings
  back: `fill-pressed`, an inset edge of `border` in `hairline-strong`, the `undo` icon, words
  in `text`. Never ink: in the rows under it ink is a switch that is on, and a switched
  action has turned things off (`qa-room-pulled-night`, `10-quick-actions-spec.md`, 1).

Shared pass (2026-11-29, after six features). Fixes the reviews left open, and what three
files built locally (rule of two). Every part has a specimen on the `cp-*` board named.

| Part | Board | Rule |
|---|---|---|
| `LightDot off` | `cp-device-states` | a flat dot in `track` without an edge: darker than the ground, so it is never taken for a lit white, which is a pale disc with a `hairline-strong` edge. The hollow ring is gone |
| `ControlLabel`, `LabeledSlider` | `cp-sliders-states`, `cp-panels-states` | the name of a control is `caption` in `text-secondary` (`text-tertiary` when disabled); the value stays `label` and goes `text-tertiary` with it, so a disabled slider has no live ink. The same for the choices of `VacuumPanel` |
| `SceneTile name lights state` | `cp-buttons-states` | `size-tile`, `fill`, the lights of the scene as dots in a box three dots wide, so the name starts at one x on every tile, then the name on one line. `active` (applied last): an inset ring of `border-focus` in `text`, so the dots read the same on every tile. A ring means "the one of several that is on"; the inverse fill of `ActionTile` means "applied, tap to undo". `disabled`: name `text-tertiary`, dots `opacity-disabled` |
| `Row title` | `cp-rows-states` | always one line, cut with an ellipsis |
| `Row state="selected"` | `cp-rows-states` | the one that is open beside the list: a band of `fill`, `radius-sm`, `space-3` inside the edge; no hairline; `trailing="chevron"` leaves its place empty |
| `Row leading` | `cp-rows-states` | an icon name, or a node that leads the row (a dot, a drawing) |
| `Row detail`, `DeviceRow detail` | `cp-device-states` | a third line in `caption`, under the summary's words (past the dot): what a speaker plays |
| `Row trailing="check"`, `"choice"` | `cp-toggles-states` | the same round size (`size-icon-sm` in the icon's box): a ring in `outline`, and for the chosen one a disc in `inverse` with the check in `text-on-inverse` |
| `Reason title body` | `cp-rows-states` | what can't be done here, in the place of the row that would do it: title `body` in `text-tertiary`, the reason `caption` in `text-secondary`, may wrap; nothing to tap |
| `Page trailing` | `cp-rows-states` | the one action of a page at the end of the AppBar's row, after the banner |
| `ColorPicker modes` | `cp-picker-modes` | `['Colour', 'White']` or one of them; with one there is no `Segmented`. `swatches` may be left out |
| `SkeletonRows icon={false}` | `cp-placeholder-states` | rows that will have no leading icon |
| `Dialog cancel={null}`, `loading` | `cp-feedback-kinds` | a notice with one button; a confirm that waits: spinner in the button, the way out disabled |
| icons `previous`, `next` | `fd-icons-set` | a bar and a triangle, line only |
| icons of the weather conditions, `Now` (2026-11-29) | `fd-icons-set`, `wt-home-*`, `ly-home-*` | moved from weather (`11-weather-spec.md`, sections 2, 3, 9): the weather now on the ground top left, phone and tablet, with its chevron; `stale`, `plain`. `NowHead` (the weather in the tablet panel's head) removed 2026-11-30: since house-view R-11.6 the weather is never in the panel |
| `StatusBar veil`, token `canvas-veil` | `cp-frame-zoomed`, `-night-tablet` | section 9 |
| `House view opacity` | `cp-frame-zoomed` | `view` = `{ x, y, zoom }`: a stand-in for the viewer's room and device cameras on the example home's render; not a design value |
| `Sheet mic notice narrow` | `cp-frame-zoomed`, `hv-room-portrait-tablet` | the mic and a snackbar ride on the sheet's edge, `space-4` above it, the notice centred on the mic; `narrow`: `content-max` plus two gutters, centred |
| `HouseScreen` | `cp-frame-zoomed`, `-night-tablet` | the whole frame of a house screen, phone and tablet (section 9); every feature draws its house screens with it. On a tablet a `notice` stands at the bottom left of the model's area; `beside` (2026-11-29, `as-mic-*-tablet`): right next to the mic, `panel-width` wide, `space-4` before it |
| `DeviceControl`, `DeviceList` | `cp-device-states` | the control at the end of a device row by kind (switch; play or pause as `IconButton` `fill`; a radiator's target in `body`; a robot vacuum has none) and the rows of a room from data; `stale`, `blocked`, `more` |
| `LampPanel`, `RadiatorPanel`, `SpeakerPanel`, `VacuumPanel` | `cp-panels-states` | the panel of one device, drawn by device-control (`05-device-control-spec.md`, sections 3 to 6, has the rules); data comes in as props, the words of the controls are the panel's. `more={false}`: the phone sheet at rest. Under the last thing a panel draws there is `space-6`, like the gutter (a row or a slider that ends the panel brings part of it) |

Light as a surface (2026-11-29, spec update "home panel": house-view R-15 to R-20,
device-control R-23 to R-25, rooms R-15.2 and R-26, scenes tiles). The owner likes how a lamp
app shows the colours of lamps and scenes; the idea is taken, the look stays the foundation's:
the light dot grows into a surface. The surfaces stay flat and matt, never a glow; only the
light itself (the lamps' colours) blends, in OKLCH (`TH.light`). All additive:
without the new props every component draws as before. Specimens: `cp-light-states`, and
`cp-buttons-states` for the scene tile.

| Part | Board | Rule |
|---|---|---|
| tokens `on-light`, `on-light-fill` | `cp-light-states` | what is drawn on a lamp's light: one ink (`slate-800`) in both themes, because the light is the surface there; `on-light-fill` is a quiet round button on it. There is no second text role on light: a summary on light is `on-light` too. 4.5:1 or more on every light of `gradient-hue` and `gradient-kelvin` and on every blend between two lights (measured over the sample lights, 2026-11-29: lowest 4.79:1, the deep tone of a rose light; a blend never goes under the lower of its two lights). A lamp's light is always shown as the picker shows it: its hue at the picker's strength, its white on the warmth track, never the raw, darker colour a lamp may report; that is what keeps the ink readable (for the plan: the mapping from a lamp's state to this light) |
| tones of a light (`light-top-*`, `light-deep-*`, `light-c-min`, `light-c-max`) | `cp-light-states` | owner, 2026-11-29: lights were pastel and cut by hard lines; now rich and soft. Each light the lamp reports (data) is worked out in OKLCH with its hue kept: **top** = L - `light-top-l` (at least `light-top-l-min`), C x `light-top-c`; **deep** = L - `light-deep-l` (at least `light-deep-l-min`), C x `light-deep-c`; C kept between `light-c-min` (a white keeps a warm body) and `light-c-max`, then stepped down until it fits sRGB. The floors keep `on-light` at 4.5:1 or more everywhere on the surface |
| `TH.light(lights, part)` | `cp-light-states`, `dc-room-colour-night-b` | the surface of the lamps that are on, in the order of the lamps (lamps with the same light count once). Drawn in `light.js` and blended in OKLCH, never in sRGB: one light is a vertical gradient from its top to its deep; several run from the top left to the bottom right (135deg), the first at its top, the last at its deep and each one between at its own tone between the two, so the surface goes from bright to deep once, through every light. Between two lights `STEPS` stops are worked out by one rule (owner, 2026-11-29: no hue that belongs to no lamp, no hard or streaky line): **close hues** (at most `NEAR` apart, such as amber and gold) blend the shorter way round, so every hue on the way lies between two neighbouring lamps; **distant hues** (gold and sky, gold and violet) never blend their hues: each side keeps its own hue and gives up its chroma towards the middle, the way two lamps' light meets, so the surface crosses the colourless axis at one point and goes on in the other lamp's hue (gold to sky no longer passes yellow-green and teal). The chroma falls over the whole way between the two (`WIDTH`), eased out, so it stays up near each lamp, the change is spread and the crossing is a point, not a grey band; at the crossing L rises by `LIFT`, so it reads as light. L never falls under the lower of the two lights: `on-light` holds 4.5:1 on every point. No hard edge between lights. `part` `top` or `deep`: the lights side by side left to right, each at that tone, with the same stops between them (for `LightBands`). No light: `null`, the caller keeps its normal look. Not connected: no light is passed, a last known light is never shown as light |
| `TH.swatch(lights)` | `cp-buttons-states`, `cp-device-states`, `sc-list-content` | the round form of the head's fill (`light.js`): a flat disc filled the way `LightBands` fills a room's or a zone's head, which the caller clips to a circle (owner, 2026-11-29: the glossy disc looked like a sphere; it should be the top bar's background inside the circle). Several lights: side by side left to right in their top tone (`TH.light(lights, 'top')`), their deep tone (`TH.light(lights, 'deep')`) fading in downwards; one CSS background takes no mask, so the deep is laid in `ROWS` layers, each from its row to the bottom, at the mask's strength in the row's middle. One light: top to deep, downwards. No light point, no highlight, no darker rim. `on-light` holds on it as on a head (the disc lies between the top and deep tones). The scene swatch, a scene's swatch in a list and the `LightDot`. `shared-ui.jsx` takes `light`, `swatch` and `lights` from `TH` and draws no blend of its own |
| `LightBands lights`, `TH.lights` | `cp-light-states` | the light behind words: the lights side by side in their top tone, blending softly, with their deep tones laid over them and fading in downwards, so the surface is bright at the top and deeper at the bottom with no hard line. The caller rounds it (`radius-lg`) so it ends softly on the page. Used by `PanelHead light`, `AppBar light` and a place's tile |
| `LightDot stale` | `cp-light-states` | a last known light on a grey tile, where no word names it: the edge of `border` in `hairline-strong` stays at full strength, the fill steps back to `opacity-disabled` |
| `LampTile name summary light on blocked state` | `cp-light-states` | one lamp in a room's panel. `radius-sm`, padding `space-3`; the name in `label` on one line, `space-2` under it the summary in `caption` and the `Switch` at the end. Lit: the fill is the lamp's light as `TH.light` draws it, top to deep (its colour, the white of its colour temperature, warm white when it reports neither), an inset edge of `border` in `hairline`, words and switch in `on-light`. Off: `fill`, name `text`, summary `text-secondary`: grey. `blocked` (unreachable, not connected): grey, switch disabled; a lamp last known as on keeps its light as a `LightDot stale` before the summary. A tile's name is `label` like every tile's (`ActionTile`, `SceneTile`, a place's tile), a row's title is `body`: two forms, each with its own role, also where tiles and rows follow each other in one list. The summary is short ("60%", "Off", "Unreachable"): the colour is not put in words. The switch acts at once (touch target `size-touch`); a tap elsewhere opens the lamp. `pressed`: `fill-pressed` |
| `Place name lights lamps state` | `hv-home-pulled-night`, `wt-home-content-night-tablet` | moved from house-view 2026-11-29 (rule of two: house-view and weather draw the home panel), in `shared-ui.jsx` beside the other tiles; it takes `LightBands` from `TH` when it draws. A room or a zone in the home panel: `size-tile`, `radius-sm`, padding `space-4` left and `space-3` right, the name in `label` on one line. Lamps on: `LightBands` of their lights, an inset edge of `border` in `hairline`, name in `on-light`; none on: `fill`, name `text`. `lamps` (a room): ends in one `Switch` for all its lamps (`over="light"` on light); without it (a zone) the `chevron` in `text-tertiary` (`on-light` on light). `pressed`: `fill-pressed`. `stale` (not connected): grey, the switch disabled, no last known light. No icon, no brightness. Layout and rules: `02-house-view-spec.md`, section 2 |
| `DeviceList lamps="tiles"` | `cp-light-states` | the room's panel: the lamps of the list first, as `LampTile` in two columns (gap `space-2`, inside the gutter, `space-2` before the rows), then the other devices as rows. A device's `level` is the tile's summary. Without the prop: rows, as before |
| `PanelHead light` | `cp-light-states`, `dc-room-colour-night-b` | the head of a room (or a zone) with lamps on: `LightBands` in the panel's top zone only (the handle's zone of the sheet, the top padding of the side panel, `space-6` high), its top corners `radius-lg`; the title and the summary stay on `surface` in `text` and `text-secondary`, `space-4` under the zone; the close button keeps its plain look. The handle stands on the lights (`Sheet light`: `on-light` at `opacity-disabled`). Chosen 2026-11-30 (orchestrator, owner delegated; design review of device-control, round 4): quieter beside the house, no word stands on light. The page head (`AppBar light`, `rm-room-*`) is not changed by this choice |
| `Sheet light`, `HouseScreen light` | `dc-room-rest-night`, `-night-tablet` | tells the sheet its head is tinted: the handle is `on-light` at `opacity-disabled` and stands above the tint. `SidePanel` needs nothing (the prop is accepted) |
| `AppBar light`, `Page light`, `StatusBar over="light"` | `rm-room-content`, `-tablet` | the head of a room's page tinted: `LightBands` from the top of the screen to under the name (compact: to under the row), bottom corners `radius-lg`, name, back arrow and status bar in `on-light`, `space-2` before the content |
| `Switch over="light"`, `IconButton over="light"` | `cp-light-states` | on light a switch that is on is `on-light` with a `light-white` knob; an icon button's ink is `on-light`, its `fill` is `on-light-fill` |
| `SceneTile` (same props) | `cp-buttons-states` | the three dots became one round swatch: `size-swatch`, `TH.swatch` of the scene's lights (a flat disc, filled as a head is), edge `border` in `hairline-strong`, `space-2` from the tile's left edge, `space-3` before the name. `active` keeps the ink ring, `disabled` steps the swatch back. The tile's size did not change |

Pickers (2026-11-30, rule of two: the vacuum's cleaning schedule and the times and dates of
automations). In `shared-pickers.jsx`, because `shared-ui.jsx` is at the size limit. Specimens:
`cp-pickers-states`; used on `vc-schedule-time`, `au-light-time`, `au-holiday-date`. No new token.

| Part | Board | Rule |
|---|---|---|
| frame of both | `cp-pickers-states` | a modal `Sheet` over the page and its `Scrim`, no handle (one height), `narrow` on a tablet; the title in `title` on the gutter, the picker `space-4` under it on `space-4`, then `Cancel` (quiet) and `Set` (primary, the caller may name it) at the end, `space-4` under the picker. A sheet, not a `Dialog`: the seven columns of a month need `size-touch` each, which `dialog-width` does not hold; the vacuum spec's "dialog" (09, section 7) is this sheet. `sheet={false}`: the same body on card (`radius-lg`, `shadow-2`, `hairline` edge) for a specimen |
| `TimePicker title hour minute twelve` | `cp-pickers-states`, `vc-schedule-time`, `au-light-time` | wheels of five lines of `size-control-sm`, the values in `title`: the value in `text`, the next line out `text-secondary`, the outer line `text-tertiary`; one band of `fill`, `radius-xs`, `size-control-sm` high behind the middle line across the wheels. Hours and minutes (`00` to `59`, every minute), the colon between them in its own narrow wheel; with `twelve` (the device shows 12-hour times) hours run 1 to 12 and a third wheel `space-4` apart holds AM and PM. Each number wheel at least `size-control` wide, gap `space-2`, centred |
| `DatePicker title month first days picked today from earlier` | `cp-pickers-states`, `au-holiday-date` | the month's name in `label` with `chevron` buttons (plain `IconButton`, the one back mirrored; disabled when `earlier` is false); the day initials in `caption` `text-tertiary`, Monday first; seven columns of at least `size-touch`, rows of `size-touch`; a day is `body` in a round of `size-control-sm`: picked = `inverse` with `text-on-inverse`, today = a ring of `border` in `outline`, a day before `from` = `text-tertiary` and nothing to tap. A month is five or six rows; the sheet grows with it |

Signature detail: the light dot. A lamp's row, its slider thumb and its swatches show the
lamp's actual light; radiators, speakers and the vacuum use `heat`, `sound`, `clean`. Off is
a flat dot in `track`. Where the app speaks about lamps as a group (a room's panel, a room's
head, the home panel, a scene), the dot becomes a surface: the same light, flat, with `on-light` ink.

## 9 Frame of a screen

Content is drawn edge to edge; the status bar and the navigation bar are the system's
(`board-status`, `board-nav` exist only to draw them on a board).

House screens (`ly-home-rest`, `-night`, `-tablet`, `-night-tablet`, `ly-home-offline-night`):
- The 3D view fills the window. The app tells the viewer the free area with `setPadding`:
  on a phone above the sheet and under the floating buttons; on a tablet left of the panel.
- Floating buttons top left (menu, later back) and top right (reset camera, shown after a
  rotation). The connection banner has its own line under them, `space-2` below, starting at
  the left edge of the menu button; text on the ground moves down under it. At 360 wide the
  banner has 328 and still fits on one line; in a longer language it wraps inside its line and
  never meets the buttons.
- Text on the ground (the weather at home level, `Now`) stands top left under the buttons, never
  on the model, on a phone and on a tablet alike; never in the panel (house-view R-11.6, R-21.3;
  2026-11-30). On the tablet's home panel the entries follow house-view: actions, rooms, then
  the zones at the bottom (`ly-home-rest-tablet`, sample content).
- Phone: the panel is a `Sheet`, at rest `sheet-peek` high; pulled up it covers the model.
  The mic floats above it, right. Tablet (width 840 and more): the panel is a `SidePanel`
  of `panel-width`, a card with `space-4` around it; the mic stands at the bottom right of
  the model's area. Between 600 and 839 the phone layout is used.
- The sheet at rest ends on a whole block. Nothing is drawn under the navigation handle: the
  content ends `space-1` above the handle's zone (`Sheet` cuts there), and the panel gives
  the sheet at rest only what fits whole: the head and two rows of a list (the second keeps
  its hairline when the list goes on), or the first block of a device. The rest shows when
  the sheet is pulled up.
- Not connected: the model at `opacity-stale`, controls disabled, banner. Text is never dimmed:
  the panel says "Last known states" and the rows follow `stale` (section 8).
- The status bar. At home level the model is framed below the bar (the viewer's top padding)
  and the bar stands on the bare ground. As soon as the model is zoomed (room level, device
  level, a setup step that shows one device, a zoom by hand) it runs under the bar, and
  `canvas-veil` stands behind the clock: the ground's colour across the bar, fading out over
  the bar's height below it. It lies under the floating buttons and the panel, follows the
  house like the bar's ink, and is the only gradient over the model (`StatusBar veil`).
- `HouseScreen` draws all of this (`cp-frame-zoomed`, `-night-tablet`): the house or what
  stands in its place (`ground`), what the viewer draws on it (`marks`), the status bar, the
  floating buttons (`left`: menu, back or none; `reset`), the banner's line, text on the
  ground (`onCanvas`), the sheet with the mic and a notice on its edge, or the side panel with
  the mic at the bottom right of the model's area. `fit`: the panel is as tall as its content
  and on a phone the model takes what the sheet leaves. Feature boards do not build the frame.

Pages (`ly-page-list`, `-tablet`): `AppBar` (back, then the page name as `headline`; compact
with the name beside the arrow once scrolled), rows directly on `page`. On a tablet one
column of `content-max`, centred, not stretched.

Menu (`ly-menu-open`): on a phone the whole screen, words only in `headline`, a dot at the
current place, Settings set apart at the bottom. On a tablet a panel of `menu-width` from
the left over `scrim` (drawn with the feature house-view).

The content inside the panel and the page on the `ly-*` boards is sample content.

## 10 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `components.jsx` | sample lamp light (device data), warm white |
| `#FFF4E8` | `components.jsx` | sample lamp light, neutral white |
| `#FF9A6B` | `components.jsx` | sample lamp light, amber |
| `#FFD9A8` | `layouts.jsx` | sample lamp light, warm white: lit entries of `ly-home-*-tablet` (2026-11-30) |
| `#FFF4E8` | `layouts.jsx` | sample lamp light, neutral white (`ly-home-*-tablet`) |
| `#FF9A6B` | `layouts.jsx` | sample lamp light, amber (`ly-home-*-tablet`) |
| `#8FC8FF` | `components.jsx` | sample lamp light, sky |
| `#B79CFF` | `components.jsx` | sample lamp light, violet |
| `#9BE0B0` | `components.jsx` | sample lamp light, leaf |
| `16` (`STEPS`) | `light.js` | stops worked out in OKLCH between two lights; enough that the eased chroma of a distant pair shows no step on a head |
| `60` (`NEAR`) | `light.js` | degrees of hue: two lights at most this far apart blend their hues (every hue on the way within 30deg of a lamp); further apart they meet through the colourless axis |
| `1` (`WIDTH`) | `light.js` | the part of the way between two distant lights over which their chroma falls: all of it, so the change draws no line |
| `0.04` (`LIFT`) | `light.js` | OKLCH L added where two distant lights meet, so the crossing reads as light, not as a grey shade |
| `16` (`ROWS`) | `light.js` | layers in which a swatch of several lights lays its deep tone over its top tone, downwards; a step of 1/16 of the way from top to deep shows no band at scale 3 |
| `0.005` (`NO_HUE`) | `light.js` | under this C a light has no hue of its own and takes the warm end of `gradient-kelvin` |

Also raw, outside the board files: board sizes in `th-core.js` (`TH.SIZE`: phone 412 x 915,
tablet 1280 x 800, column 412, wide 840, in dp) and the gallery's own styles in `index.html`.

## 11 Decisions and open points

1. Navigation stays a menu button on phone and tablet (the feature map allows another
   proposal; a rail would take width from the model for nine text entries).
2. Phone, home level: weather as text on the ground, whole-house actions in the sheet.
3. The day ground is the colour the committed render has (`#F4F1EC`). A warm off-white is a
   common look; here it is the model's own ground and the app sets the same colour in the
   viewer with `setBackground` / `setNightBackground`.
4. Open: lamp colours in the picker are sample values; the real swatches are a product
   decision of device-control.
5. Decided (orchestrator, owner delegated, 2026-11-30): no `Stepper`. A value with minus and
   plus is two `IconButton`s (`minus`, `plus`) beside the value, as heating and the radiator
   panel draw it.
6. Decided (orchestrator, owner delegated, 2026-11-30; design review, finding 5): when theme
   and house disagree (light theme at night, dark theme by day), the sheet, the panel and the
   floating buttons follow the theme, as section 2 says (a white sheet under the night house);
   the ground and what stands on it follow the house. `ly-home-mixed-night-a` shows it and
   keeps its id (ids are stable, section "Ids" of the folder rules); variant b is deleted.
7. Decided for the whole app (orchestrator, 2026-11-29, for the owner to confirm): a disabled
   primary button is always flat; the grey slab is gone and `Button flat` with it. Renaming a
   room is a page of its own with one fixed message place (`rm-rename-*`), opened by a
   "Rename" row from Rooms and from Devices and model. In "Pick rooms" the way out beside
   "Clean n rooms" is "Cancel" (`05-device-control-spec.md`, 11.4).
8. Shared pass, look changes beyond the fixes asked for, all from one rule replacing two:
   a radiator's target in a row is `body` everywhere (it was `title` on `hv-room-*`,
   `rm-room-*` and `cp-device-states`); the notice beside the mic is centred on the mic
   (`hv-error-shown`, `dc-lamp-failed` had it on the mic's bottom line); `cp-device-states`
   lost the sample "Dock" button in the robot's row (the room panel has none).
9. Open after the shared pass: `layouts.jsx` still builds the home level from the frame's
   parts instead of `HouseScreen` (same look; not edited in this pass). `Stepper` (point 5)
   is not needed (point 5). Not used by a board yet, specimen only: `Page trailing`, `Row leading`
   as a node, `SkeletonRows icon={false}`, `Dialog loading` and `cancel={null}`,
   `ColorPicker` with colour only.
10. Design review round 3 (2026-11-29): findings 1 to 4 fixed (one wording for the type roles
    in `fd-type-scale` and `tokens.css`; the sheet at rest, section 9; the dot box of
    `SceneTile`; `space-6` under every device panel). Notes: the disabled slider's value and
    specimens of `outline` and `canvas-veil` on `fd-color-roles` are in; the three buttons of
    `VacuumPanel` keep their own widths (`05-device-control-spec.md`, section 9). Stays: a
    stale lit dot loses its edge with its fill (the words carry the state); `layouts.jsx` (9).
11. Light as a surface (2026-11-29, section 8), for the owner to look at: the tinted head and
    the lamp tiles are the loudest thing the panels have had. They are drawn at the lamp's full
    light because the spec asks for a tinted head and lamps "in their colour"; the look stays
    flat and matt (no glow; only the lamps' colours blend into each other, `TH.light`). Open: features drawn before this (quick-actions, heating,
    speakers, vacuum, weather, daylight, `layouts.jsx`, `cp-frame-*`) still show a room's lamps
    as rows and a plain head; `DeviceList lamps="tiles"` and `light` are opt-in so that their
    boards did not change under them. The contrast of `on-light` is not checked by `check.py`;
    the lowest value, 4.79:1 (section 8), is accepted as stated (orchestrator, owner delegated,
    2026-11-30).
12. Decided (orchestrator, owner delegated, 2026-11-30): the head of a room or zone is the
    top-zone look of `dc-room-colour-night-b` (section 8, `PanelHead light`); the full tinted
    head, its board `dc-room-colour-night` and the prop `PanelHead band` are gone. This also
    changes the heads of `hv-room-*`, `hv-zone-*`, `sc-room-*` and `as-*` that pass a
    light. `SkeletonRows` stays a base component though no feature board uses it yet.
