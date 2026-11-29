# 11 weather: the weather outside as text at home level

Boards: `wt-*` (21, `weather.jsx`): phone at rest 6, phone sheet pulled up 5, tablet 7, the
whole list 2, the conditions 1.
Requirement ids: R-1 to R-18 of `weather` (R-2, R-9 and R-18 are where the values come from
and when they are fetched; R-16 and R-17 are what is absent: they have nothing of their own
to draw and stand in the Interactions lines. R-3 and R-4 are drawn by leaving things out).
New tokens: none.
New components: none in the shared files. Local: `ConditionIcon` (14 icons), `Now`,
`NowPlaceholder`, `Hours`, `HoursPlaceholder`, `Forecast`, `HomePanel`.
Asked of the shared files (section 9): the 14 condition icons in `icons.jsx`; the sample
weather of `house-view.jsx` and `layouts.jsx` replaced by these boards' `Now`.
Status: drawn 2026-11-29; waits for the design review and the owner.

Sections: 1 Where the weather stands, 2 Conditions, 3 The weather now, 4 The next 24 hours,
5 Phone, 6 Tablet, 7 Loading, missing and not connected, 8 Interactions and motion,
9 Local compositions and shared changes, 10 Raw values, 11 Decisions and open points.

The frame (menu button, mic, sheet, panel) is `02-house-view-spec.md`; the head and the
actions of the home panel are `09-quick-actions-spec.md`, section 3.

## 1 Where the weather stands

| Part | Phone | Tablet (width 840 and more) |
|---|---|---|
| the weather now | on the ground, top left under the menu button (foundation 11.2; app OQ-14) | in the panel, under the head "Home" (R-5) |
| the next 24 hours | in the sheet, under the whole-house actions; seen when the sheet is pulled up | in the panel, after the rooms; seen when the panel is scrolled |

Home level only (R-16). There is nothing of the weather in the model: no rain, snow, clouds
or wind (R-3), and no control that sets weather or sun (R-4). The weather has no colour: the
only colour on a screen stays the state of the home.

## 2 Conditions (R-14, `wt-conditions-set`)

A condition is always an icon and a word, also in every row of the hours. The words, by
Home Assistant's condition:

| Condition | Word | Condition | Word |
|---|---|---|---|
| `sunny` | Sunny | `snowy` | Snowy |
| `clear-night` | Clear | `hail` | Hail |
| `partlycloudy` | Partly cloudy | `lightning` | Lightning |
| `cloudy` | Cloudy | `lightning-rainy` | Thunderstorm |
| `fog` | Fog | `windy` | Windy |
| `rainy` | Rainy | `windy-variant` | Windy, cloudy |
| `pouring` | Pouring | `exceptional` | Exceptional |
| `snowy-rainy` | Sleet | | |

The icons are drawn like the shared set (foundation, section 6): 24 grid, line only,
`icon-stroke`, round caps, the ink of the word beside them, always in `size-icon-sm`.
`sunny` is the shared `sun`. One cloud outline carries nine of them; what falls under it
tells them apart (three short strokes, four long ones, crosses, rings, a bolt, two lines of
fog, a curl of wind).

## 3 The weather now (`Now`)

One line of three parts, centred on each other: the temperature in `display`; `space-4`
beside it the condition (icon, `space-2`, the word in `label`) and under it, `space-1`, the
wind in `caption`: "Wind 14 km/h". The whole is `size-row` high.

- Temperature without decimals and without a unit letter (foundation, section 4): `7°`,
  `45°`. Below zero with a real minus sign. The unit is the one of Settings > Units (R-6).
- Wind in the unit of Settings: `km/h`, `m/s` or `mph`, a whole number (R-13).
- On the ground the ink follows the house: `on-canvas`, the wind `on-canvas-secondary`. In the
  panel it follows the theme: `text`, `text-secondary`.
- Home Assistant gives no wind speed: the line is left out and the condition stands centred
  beside the figure (R-13.1 asks for the wind only when there is one). Not drawn.

## 4 The next 24 hours (`Hours`, `wt-hours-content`, `wt-hours-imperial`)

Under the caption "Next 24 hours" (`SectionTitle`): a table without rules, one row per hour,
24 rows, starting at the next full hour (R-12).

| Column | Type | Ink | Width |
|---|---|---|---|
| hour | `body` | `text-secondary` | the widest hour |
| icon | `size-icon-sm` | `text` | the icon |
| word | `body` | `text` | the rest |
| temperature | `body`, right-aligned | `text` | the widest value |

- Gap between columns `space-3`, between rows `space-4` (a row is 24 high, so the pitch is
  40); gutter `space-6`, and `space-6` under the last row. Figures are tabular, so hours and
  temperatures stand in columns.
- Hours as Settings > Units says: `14:00` or `2 PM` (R-6.3, R-6.4).
- Where the list passes midnight, the caption "Tomorrow" stands before `00:00`
  (`caption`, `text-secondary`, `space-2` more above it and `space-2` less under it, so it
  belongs to the rows it names: 24 above, 8 below). It is the only division.
- No hairlines, no card, no chart and no highlight of the hottest hour: it is a table to read.

## 5 Phone (`wt-home-*`, `wt-pulled-*`)

| Board | What is shown | Scenario |
|---|---|---|
| `wt-home-content`, `-night` | the weather now on the ground, `space-6` from the left edge, `space-4` under the menu button; the sheet at rest holds the head and the actions | R-1.1, R-1.2, R-3.1, R-4.1, R-6.2, R-7.1, R-13.1, R-14 |
| `wt-home-imperial` | `45°`, "Wind 9 mph" | R-6.1, R-13.2 |
| `wt-pulled-content`, `-night` | the sheet pulled up: head, actions, "Next 24 hours" and the first hours; the list scrolls inside the sheet. At night the list passes midnight | R-1.3, R-12, R-6.4 |
| `wt-home-loading`, `wt-home-empty`, `wt-home-offline-night`, `wt-pulled-loading`, `wt-pulled-nohourly`, `wt-pulled-offline-night` | section 7 | R-8, R-10, R-11, R-15 |

- The weather stands on the bare ground above the model, never on it. At `size-row` high it
  ends above the model also when the connection banner takes the line under the buttons and
  the weather moves under it (`wt-home-offline-night`).
- When the model is zoomed by hand it runs under that place and the weather leaves
  (`hv-home-zoomed`, `02-house-view-spec.md`); it is back with the default framing.
- The boards show the sheet pulled up as far as seven to ten whole hours, so that it covers
  most of the model and leaves the weather on the ground free; the list scrolls inside the sheet.

## 6 Tablet (`wt-home-*-tablet`, `wt-hours-content-tablet`)

The panel beside the model, from the top: `PanelHead` "Home", the weather now (gutter
`space-6`, `space-6` under it), the actions, the rooms, then "Next 24 hours". Nothing of the
weather stands on the ground on a tablet (R-5.1).

| Board | What is shown | Scenario |
|---|---|---|
| `wt-home-content-tablet`, `-night-tablet` | the panel at its start; the hours begin at its lower edge | R-5.1, R-1.1, R-1.2, R-13.1 |
| `wt-hours-content-tablet` | a still of the panel scrolled to the hours | R-5.1, R-1.3, R-12 |
| `wt-home-loading-tablet`, `-empty-tablet`, `-nohourly-tablet`, `-offline-night-tablet` | section 7 | R-8, R-10, R-11, R-15 |

Between 600 and 839 wide the phone layout is used (foundation, section 9).

## 7 Loading, missing and not connected

| State | The weather now | The next 24 hours | Scenario |
|---|---|---|---|
| before the first values | a square of `size-control` in the figure's place and two bars beside it; `on-canvas-fill` on the ground, `fill-pressed` and `fill` in the panel. No text | six rows of bars in the table's columns, without the caption | R-15.1 |
| no weather entity | "No weather in Home Assistant", `body`, `on-canvas-secondary` or `text-secondary`, in the place of the figure | nothing, also no caption | R-10.1 |
| no hourly data | as always | "Hourly forecast not available", `body`, `text-secondary`, in the place of caption and table | R-8.1, R-8.2 |
| not connected | the last known values: figure and word in the secondary ink, the icon at `opacity-disabled`. On a phone it moves under the banner's line | the same: every word and temperature `text-secondary`, the icons at `opacity-disabled` | R-11.1 |

Not connected follows the rule of the foundation (section 8, `stale`): text is never dimmed
below its contrast, icons step back, the panel says "Last known states", the model is at
`opacity-stale`. The two lines of text are statements, not errors: no icon, no button.

## 8 Interactions and motion

- The weather is not a control: a tap on it does nothing and it has no pressed look (R-17.1).
  On the ground a tap there is a tap on the ground.
- Values come from the first weather entity Home Assistant lists; there is no choice
  (R-2, R-9). The mock build shows the sample data of `weather.jsx` (R-7.1).
- The hours are fetched again when the app comes to the foreground and once an hour while it
  is open (R-18); the list is replaced in place, without a spinner.
- Opening a room or a device: the weather leaves the ground with the camera move and is not
  in the room's or the device's panel (R-16.1, R-16.2).
- Motion: a new value replaces the old one without animation. Placeholder to values, values
  to greyed, and the weather leaving or returning on the ground: a cross-fade in `dur-state`.
  The placeholder does not pulse. The sheet and the panel move as in `02-house-view-spec.md`.

## 9 Local compositions and shared changes

Local in `weather.jsx`: `ConditionIcon`, `Now`, `NowPlaceholder`, `Hours`,
`HoursPlaceholder`, `Forecast`, `HomePanel` (head, actions and rooms are sample content of
quick-actions and house-view).

Shared changes asked for (not made: other features were drawn at the same time):

| Change | Why |
|---|---|
| `icons.jsx`: the 14 condition icons of `weather.jsx` (`GLYPH`), and `fd-icons-set` | the foundation keeps every icon in the one set; `ConditionIcon` then becomes `Icon` |
| `house-view.jsx` (`hv-home-*`, `hv-loading-*`, `hv-error-*`), `layouts.jsx` (`ly-home-*`): the local `Weather` | it stacks figure, "Light rain" and "Sunset at 16:24". The real one is section 3: one line, a condition word of section 2, the wind; no sunset |
| `hv-home-rest-tablet`, `hv-loading-plan-tablet`, `hv-error-shown-tablet`, `hv-menu-open-tablet`, `ly-home-rest-tablet`, `-night-tablet`, `qa-home-*-tablet` | on a tablet the weather is in the panel under the head, not on the ground (R-5) |
| `02-house-view-spec.md`, section 9, and `00-foundation-spec.md`, section 9 | "text on the ground" is the phone's; say so |

## 10 Raw values

None. Not design values: the path data of the icons (geometry on the 24 grid) and the sample
weather.

## 11 Decisions and open points

1. Phone (app OQ-14): now on the ground, the hours in the pulled-up sheet. The sheet at rest
   stays the four actions.
2. The weather now is one line, not the stack of the first sample: it is `size-row` high
   instead of 110, so it clears the model also under the connection banner.
3. Tablet: the weather is split. Now stands under the head, the hours after the rooms,
   because 24 rows before the rooms would push them out of the panel. For the owner.
4. Every hour repeats its word ("Clear" six times in a row at night). R-14 asks for icon and
   word wherever a condition is shown, so the boards follow it. Quieter would be the word
   only where the condition changes; that needs a change of R-14. For the owner.
5. "Tomorrow" at midnight is this design's addition; the spec asks only for the hour.
6. The words of section 2 beyond "Rainy" are this design's wording, as is "Wind" before the
   speed. `clear-night` is "Clear": the icon says night.
7. Open (spec gap): the weather entity is there but reports `unavailable`. Proposal: treated
   like "not connected" when there are last known values, like "no weather" when not.
8. Not drawn: no wind speed (section 3), `m/s`, the pulled-up sheet when there is no weather
   entity (head and actions only), 12-hour and °F on a tablet (the same parts), dark theme
   over the day house and light over the night house (waits for foundation 11.6).
