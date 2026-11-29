# 11 weather: the weather outside as text at home level

Boards: `wt-*` (21, `weather.jsx`): phone at rest 6, phone sheet pulled up 5, tablet 7, the
whole list 2, the conditions 1.
Requirement ids: R-1 to R-18 of `weather` (R-2, R-9 and R-18 are where the values come from
and when they are fetched; R-16 and R-17 are what is absent: they have nothing of their own
to draw and stand in the Interactions lines. R-3 and R-4 are drawn by leaving things out).
New tokens: none.
New components: none in the shared files. Local: `ConditionIcon` (14 icons), `Now`, `NowHead`,
`NowPlaceholder`, `Hours`, `HoursPlaceholder`, `Forecast`, `HomePanel`.
Asked of the shared files (section 9): the 14 condition icons in `icons.jsx`; the sample
weather of `house-view.jsx` and `layouts.jsx` replaced by these boards' `Now`.
Status: drawn 2026-11-29; design review round 1 worked in (section 11.9); waits for the owner.

Sections: 1 Where the weather stands, 2 Conditions, 3 The weather now, 4 The next 24 hours,
5 Phone, 6 Tablet, 7 Loading, missing and not connected, 8 Interactions and motion,
9 Local compositions and shared changes, 10 Raw values, 11 Decisions and open points.

The frame (menu button, mic, sheet, panel) is `02-house-view-spec.md`; the head and the
actions of the home panel are `09-quick-actions-spec.md`, section 3.

## 1 Where the weather stands

| Part | Phone | Tablet (width 840 and more) |
|---|---|---|
| the weather now | on the ground, top left under the menu button (foundation 11.2; app OQ-14) | in the head of the panel, at the end of the line of "Home" (R-5) |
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
`icon-stroke`, round caps, the ink of the word beside them; `size-icon-sm` everywhere, and
`size-icon` beside the figure in the tablet's head. `sunny` is the shared `sun`.

- Eight of them are one small cloud in the upper two thirds of the grid; what falls has the
  lower third and tells them apart at 20 dp: `rainy` two strokes, `pouring` three longer
  ones, `snowy` two crosses, `snowy-rainy` a stroke and a cross, `hail` three rings,
  `lightning` a bolt, `lightning-rainy` a bolt between two strokes, `fog` two lines,
  `windy-variant` a curl of wind.
- `partlycloudy`: the sun of the shared set's radius stands behind the cloud's shoulder and
  is cut by it, with three rays.
- `exceptional` is weather out of the ordinary, not a failure: the full cloud with the mark
  inside it. The ring or the triangle with a mark stay the app's own signs for an error.

## 3 The weather now (`Now`, `NowHead`)

On the ground of a phone (`Now`): one line of three parts, centred on each other: the
temperature in `display`; `space-4` beside it the condition (icon, `space-2`, the word in
`body`) and under it, `space-1`, the wind in `caption`: "Wind 14 km/h". The whole is
`size-row` high. Ink `on-canvas`, the wind `on-canvas-secondary`: it follows the house.

In the head of the tablet's panel (`NowHead`, the `trailing` of `PanelHead`): right-aligned,
the icon (`size-icon`) and `space-2` beside it the temperature in `headline` on the line of
"Home"; under it, `space-1`, one line in `caption`, `text-secondary`, on the summary's
line: "Rainy, wind 14 km/h". `display` stays the ground's: in the panel the home is the
largest thing. A long summary wraps beside it (`wt-home-content-night-tablet`).

- The condition's word has the type of running text everywhere (`body`, or `caption` in
  the head), never `label`: the weather is not a control (R-17).
- Temperature without decimals and without a unit letter (foundation, section 4): `7°`,
  `45°`. Below zero with a real minus sign. The unit is the one of Settings > Units (R-6).
- Wind in the unit of Settings: `km/h`, `m/s` or `mph`, a whole number (R-13).
- Home Assistant gives no wind speed: the wind is left out; on the ground the condition
  stands centred beside the figure, in the head the line is the word alone (R-13.1 asks for
  the wind only when there is one). Not drawn.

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
- The list is always the 24 rows. Where a sheet or a panel is shorter, its edge cuts the
  list (`02-house-view-spec.md`, section 3); `space-6` stands only under the 24th row.

## 5 Phone (`wt-home-*`, `wt-pulled-*`)

| Board | What is shown | Scenario |
|---|---|---|
| `wt-home-content`, `-night` | the weather now on the ground, `space-6` from the left edge, `space-4` under the menu button; the sheet at rest holds the head and the actions | R-1.1, R-1.2, R-3.1, R-4.1, R-6.2, R-7.1, R-13.1, R-14 |
| `wt-home-imperial` | `45°`, "Wind 9 mph" | R-6.1, R-13.2 |
| `wt-pulled-content`, `-night` | the sheet pulled up to its stop: head, actions, "Next 24 hours" and the hours as far as the edge, which cuts the list; it scrolls inside the sheet. At night the list passes midnight | R-1.3, R-12, R-6.4 |
| `wt-home-loading`, `wt-home-empty`, `wt-home-offline-night`, `wt-pulled-loading`, `wt-pulled-nohourly`, `wt-pulled-offline-night` | section 7 | R-8, R-10, R-11, R-15 |

- The weather stands on the bare ground above the model, never on it. At `size-row` high it
  ends above the model also when the connection banner takes the line under the buttons and
  the weather moves under it (`wt-home-offline-night`).
- When the model is zoomed by hand it runs under that place and the weather leaves
  (`hv-home-zoomed`, `02-house-view-spec.md`); it is back with the default framing.
- The pulled-up sheet has the frame's two stops (`02-house-view-spec.md`, section 3): as
  tall as its content, at most up to under the floating buttons. With the hours its content
  is always longer, so it stands at that stop in every board that has them, also while they
  load. The stop, exactly: the sheet's top edge is `space-4` under the line the connection
  banner takes (`board-status` + `space-2` + `size-control` + `space-2` + `size-touch` +
  `space-4` from the top, 160), so the banner stays and the mic on the sheet's edge stands
  beside it. `space-2` under the menu button, as the review proposed, would cover the banner
  and push the mic into the status bar.
- At that stop the sheet covers the place of the weather now, so the weather leaves the
  ground (cross-fade, section 8) and is back when the sheet is at rest; the first row of the
  hours says nearly the same. Where the sheet stays short (no hourly data, no weather
  entity: `wt-pulled-nohourly`) the weather stays on the ground.
- Where the edge cuts the list depends on the window's height and on "Tomorrow": on
  `wt-pulled-content` through a row, on `-night` and `wt-pulled-loading` just under one.
  There is never `space-6` under a row that is not the last.

## 6 Tablet (`wt-home-*-tablet`, `wt-hours-content-tablet`)

The panel beside the model, from the top: `PanelHead` "Home" with the weather now at its
end (section 3), the actions, the rooms, then "Next 24 hours". Nothing of the weather
stands on the ground on a tablet (R-5.1).

| Board | What is shown | Scenario |
|---|---|---|
| `wt-home-content-tablet`, `-night-tablet` | the panel at its start; the hours begin at its lower edge | R-5.1, R-1.1, R-1.2, R-13.1 |
| `wt-hours-content-tablet` | a still of the panel scrolled to the hours | R-5.1, R-1.3, R-12 |
| `wt-home-loading-tablet`, `-empty-tablet`, `-nohourly-tablet`, `-offline-night-tablet` | section 7 | R-8, R-10, R-11, R-15 |

Between 600 and 839 wide the phone layout is used (foundation, section 9).

## 7 Loading, missing and not connected

| State | The weather now | The next 24 hours | Scenario |
|---|---|---|---|
| before the first values | no block and no text. Ground: two bars in the place of the condition and the wind (`space-3` and `space-2` high, `on-canvas-fill`), the figure's place left empty, `size-row` wide. Head of the panel: one bar on the summary's line (`space-2` high, `fill`), the figure's line empty | the rows that will come: three bars a row (hour, word, temperature) in the table's columns and pitch, one fill (`fill`), without the caption; 24 rows, cut by the edge like the list | R-15.1 |
| no weather entity | "No weather in Home Assistant", `caption`, secondary ink. Ground: in the place of the figure (`on-canvas-secondary`). Panel: a second line of the head's summary (`text-secondary`), so it belongs to the head | nothing, also no caption | R-10.1 |
| no hourly data | as always | "Hourly forecast not available", `body`, `text-secondary`, in the place of caption and table | R-8.1, R-8.2 |
| not connected | the last known values: figure and word in the secondary ink, the icon at `opacity-disabled`. On a phone it moves under the banner's line | the same: every word and temperature `text-secondary`, the icons at `opacity-disabled` | R-11.1 |

The figure's width is not known before its value, so the bars on the ground stand where
the words of a one-digit temperature will; with two digits they move by one digit's width.

Not connected, the table has one ink on purpose: the foundation's `stale` rule keeps a
trailing last known value in `text-secondary` at full opacity (section 8, `DeviceRow`), and
the temperatures are such values. The table then differs from the live one by its ink and
its stepped-back icons, and the panel's summary and the banner say why.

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

Local in `weather.jsx`: `ConditionIcon`, `Now`, `NowHead`, `NowPlaceholder`, `Hours`,
`HoursPlaceholder`, `Forecast`, `HomePanel` (head, actions and rooms are sample content of
quick-actions and house-view).

`HoursPlaceholder` stays local and does not use the shared `SkeletonRows`: that one draws
list rows of `size-row` with a disc and two lines, in two fills; the hours are a table of
four columns at a pitch of 40. A third user of such a table would move it to the shared file.

Shared changes asked for (not made: other features were drawn at the same time):

| Change | Why |
|---|---|
| `icons.jsx`: the 14 condition icons of `weather.jsx` (`GLYPH`), and `fd-icons-set` | the foundation keeps every icon in the one set; `ConditionIcon` then becomes `Icon` |
| `house-view.jsx` (`hv-home-*`, `hv-loading-*`, `hv-error-*`), `layouts.jsx` (`ly-home-*`): the local `Weather` | it stacks figure, "Light rain" and "Sunset at 16:24". The real one is section 3: one line, a condition word of section 2, the wind; no sunset |
| `hv-home-rest-tablet`, `hv-loading-plan-tablet`, `hv-error-shown-tablet`, `hv-menu-open-tablet`, `ly-home-rest-tablet`, `-night-tablet`, `qa-home-*-tablet` | on a tablet the weather is in the head of the panel (`NowHead`), not on the ground (R-5) |
| `02-house-view-spec.md`, section 3: "at most up to under the floating buttons" | say where exactly: section 5 here gives the stop these boards use (160 from the top), for every pulled-up sheet |
| `qa-home-pulled-*`, `hv-room-pulled` | the same stop once it is the frame's rule |
| `02-house-view-spec.md`, section 9, and `00-foundation-spec.md`, section 9 | "text on the ground" is the phone's; say so |

## 10 Raw values

None. Not design values: the path data of the icons (geometry on the 24 grid) and the sample
weather.

## 11 Decisions and open points

1. Phone (app OQ-14): now on the ground, the hours in the pulled-up sheet. The sheet at rest
   stays the four actions.
2. The weather now is one line, not the stack of the first sample: it is `size-row` high
   instead of 110, so it clears the model also under the connection banner.
3. Tablet: the weather is split. Now stands in the head, the hours after the rooms,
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
9. Design review round 1 (`delivery/Phase_2_Design/weather_design-review.md`), all eleven
   findings worked in: one stop for the pulled-up sheet and the list cut by its edge (1, 2;
   the stop is under the banner's line, not under the menu button, section 5); the icons
   redrawn with a smaller cloud and fewer, longer marks, the sun behind the cloud, the mark
   of `exceptional` inside a cloud (3, 4, 10); the weather in the tablet's head in
   `headline` (5); placeholders without a block and in one fill, the local table
   placeholder explained (6, 7); the word in `body` (8); "No weather in Home Assistant" in
   `caption` (9); the one ink of the table when not connected kept and explained (11).
