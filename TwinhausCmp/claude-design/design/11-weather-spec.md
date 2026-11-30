# 11 weather: the weather outside as text at home level, and the next 24 hours it opens

Boards: `wt-*` (25, `weather.jsx`): phone at home level 6, the next 24 hours opened on a
phone 6, tablet 10 (5 of them opened), the whole list 2, the conditions 1.
Requirement ids: R-1 to R-19 of `weather` (R-2, R-9 and R-18 are where the values come from
and when they are fetched; R-16 is what is absent and stands in the Interactions lines;
R-1.4 is drawn by `hv-home-pulled`, the home sheet without the hours. R-3 and R-4 are drawn by
leaving things out). R-17 was removed by the spec update of 2026-11-29.
New tokens: none.
New components: moved to the shared files 2026-11-29 (section 9): the 14 condition icons in
`icons.jsx` (`Icon name=<condition>`, `TH.CONDITIONS`), `Now` in
`shared-house.jsx`. Local: `NowPlaceholder`, `Hours`, `HoursPlaceholder`, `Forecast`,
`ForecastSheet`, `HomePanel`; the home panel's entries are the shared `Place` (house-view's tile,
moved 2026-11-29).
Status: drawn 2026-11-29; design review round 1 worked in (section 11.9). Spec update
2026-11-29 (R-1.4, R-19): the hours left the home sheet and open from the weather text
(sections 5, 6, 8; 11.10); boards `wt-pulled-*`, `wt-home-nohourly-tablet` and
`wt-hours-content-tablet` removed, `wt-forecast-*` added; owner-update review round 1 worked
in (11.12). Spec update 2026-11-30 (R-1.5 to R-1.7, R-19.2; house-view R-11.6, R-20, R-21):
on a tablet the weather now stands on the ground top left as on a phone, out of the panel's
head; it is hidden while a room, a device or a zone is open; the panel lists rooms, then zones
(sections 1, 3, 6, 7; 11.13); no id changed; waits for the owner.

Sections: 1 Where the weather stands, 2 Conditions, 3 The weather now, 4 The next 24 hours,
5 Phone, 6 Tablet, 7 Loading, missing and not connected, 8 Interactions and motion,
9 Local compositions and shared changes, 10 Raw values, 11 Decisions and open points.

The frame (menu button, mic, sheet, panel) is `02-house-view-spec.md`; the home panel around
the weather (summary, actions, zones, rooms) takes house-view's words and order (`02-house-view-spec.md`,
R-15 to R-20; section 6 here).

## 1 Where the weather stands

| Part | Phone | Tablet (width 840 and more) |
|---|---|---|
| the weather now | on the ground, top left under the menu button (foundation 11.2; app OQ-14; house-view R-21.2) | the same: on the ground, top left under the menu button, never in the control panel (house-view R-11.6, R-21.3) |
| the next 24 hours | a sheet of their own over the home view, opened by a tap on the weather now (R-19); never in the home sheet (R-1.4) | in the control panel: a panel in the place of the home panel, over the scrim, opened by a tap on the weather now (R-19.2) |

Only while the whole house is shown (R-1, R-16): hidden when a room, a device or a zone is
open (R-1.5 to R-1.7), back when the whole house is. There is nothing of the weather in the model: no rain, snow, clouds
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
`icon-stroke`, round caps, the ink of the word beside them; `size-icon-sm` everywhere.
`sunny` is the shared `sun`.

- Eight of them are one small cloud in the upper two thirds of the grid; what falls has the
  lower third and tells them apart at 20 dp: `rainy` two strokes, `pouring` three longer
  ones, `snowy` two crosses, `snowy-rainy` a stroke and a cross, `hail` three rings,
  `lightning` a bolt, `lightning-rainy` a bolt between two strokes, `fog` two lines,
  `windy-variant` a curl of wind.
- `partlycloudy`: the sun of the shared set's radius stands behind the cloud's shoulder and
  is cut by it, with three rays.
- `exceptional` is weather out of the ordinary, not a failure: the full cloud with the mark
  inside it. The ring or the triangle with a mark stay the app's own signs for an error.

## 3 The weather now (`Now`)

On the ground of a phone and of a tablet (`Now`): one line of three parts, centred on each other: the
temperature in `display`; `space-4` beside it the condition (icon, `space-2`, the word in
`body`) and under it, `space-1`, the wind in `caption`: "Wind 14 km/h". The whole is
`size-row` high. Ink `on-canvas`, the wind `on-canvas-secondary`: it follows the house.
`space-2` after the words, centred on them, the `chevron` that says it opens (section 5).

Until 2026-11-30 the tablet drew the weather in the head of its panel (`NowHead`); the owner
moved it to the ground as on a phone (11.13). The shared `NowHead` is no longer used here.

- The condition's word has the type of running text everywhere (`body`),
  never `label`: the weather opens something, but it is not a button; its sign
  is the chevron (R-19).
- Temperature without decimals and without a unit letter (foundation, section 4): `7°`,
  `45°`. Below zero with a real minus sign. The unit is the one of Settings > Units (R-6).
- Wind in the unit of Settings: `km/h`, `m/s` or `mph`, a whole number (R-13).
- Home Assistant gives no wind speed: the wind is left out; on the ground the condition
  stands centred beside the figure (R-13.1 asks for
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
- The boards' status bar says 9:30 (shared frame). By day that is 09:30 and the list starts at
  `10:00`; the night boards (`wt-forecast-content-night`, `-offline-night` and their tablet
  boards) are a phone set to 12-hour at 9:30 PM, so their list starts at `10 PM`, with °C
  and km/h (the three units are set apart, R-6). The clock and the first hour agree.
- Where the list passes midnight, the caption "Tomorrow" stands before `00:00`
  (`caption`, `text-secondary`, `space-2` more above it and `space-2` less under it, so it
  belongs to the rows it names: 24 above, 8 below). It is the only division.
- No hairlines, no card, no chart and no highlight of the hottest hour: it is a table to read.
- The list is always the 24 rows. Where the sheet or the panel that shows them is shorter,
  its edge cuts the list (sections 5 and 6); `space-6` stands only under the 24th row.

## 5 Phone (`wt-home-*`, `wt-forecast-*`)

| Board | What is shown | Scenario |
|---|---|---|
| `wt-home-content`, `-night` | the weather now on the ground, `space-6` from the left edge, `space-4` under the menu button, with its chevron; the sheet at rest holds the head and the actions | R-1.1, R-1.2, R-3.1, R-4.1, R-6.2, R-7.1, R-13.1, R-14, R-19.1 |
| `wt-home-imperial` | `45°`, "Wind 9 mph" | R-6.1, R-13.2 |
| `wt-forecast-content`, `-night` | the weather text tapped: the sheet "Next 24 hours" over the home view on the scrim, its edge cutting the list; at night in 12-hour from 10 PM, the list passes midnight (section 4) | R-19.1, R-1.3, R-7.2, R-12, R-6.2, R-6.3, R-6.4 |
| `wt-forecast-imperial` | the same in 12-hour and °F | R-6.1, R-6.3 |
| `wt-home-loading`, `wt-home-empty`, `wt-home-offline-night`, `wt-forecast-loading`, `wt-forecast-nohourly`, `wt-forecast-offline-night` | section 7 | R-8, R-10, R-11, R-15 |

- The weather stands on the bare ground above the model, never on it. At `size-row` high it
  ends above the model also when the connection banner takes the line under the buttons and
  the weather moves under it (`wt-home-offline-night`).
- When the model is zoomed by hand it runs under that place and the weather leaves
  (`hv-home-zoomed`, `02-house-view-spec.md`); it is back with the default framing.
- The home sheet has no weather: at rest the head and the actions, pulled up the rooms and
  the zones at the bottom (`hv-home-pulled`, R-1.4, house-view R-11.5).
- The sign that the weather opens: the shared `chevron` at `size-icon-sm`, `space-2` after
  the words (condition and wind), centred on them, in `on-canvas-secondary`. It is the same
  sign a row that opens carries; no pill, no underline, no button. The whole block is the
  touch target (`size-row` high, the width of the words and the chevron).

The sheet "Next 24 hours" (`ForecastSheet`) follows "All speakers" (`08-speakers-spec.md`): a
modal `Sheet` with no handle on a `Scrim`, a `PanelHead` with the title in `headline` and the
close button (`IconButton close`, `fill`), then the table of section 4 without its caption.

- Its top edge stands `space-4` under the weather's line (`board-status` + `space-2` +
  `size-control` + `space-4` + `size-row` + `space-4` from the top, 184), so the figure that
  was tapped stays whole above it on the scrim: the sheet comes from it. Not connected, the
  weather stands under the banner's line and the sheet with it (232).
- With the hours its content is always longer than the window, so its edge cuts the list
  and the 24 rows scroll inside it; `space-6` stands only under the 24th row. No hourly
  data: the sheet is as tall as its head and its line.
- The home view under the scrim is as it was: the weather on the ground, the home sheet at
  rest, the mic. Nothing on it takes a tap while the sheet is open.

## 6 Tablet (`wt-home-*-tablet`, `wt-forecast-*-tablet`)

The weather now stands on the ground, top left under the menu button, as on a phone (section 3;
house-view R-21.3): left `space-6`, `space-4` under the row of the menu button, under the
banner's line when not connected. It stands in the model's area, clear of the house at the
default framing. The panel beside the model has no weather (house-view R-11.6): `PanelHead`
"Home" with its summary, the actions, "Rooms", "Zones". The panel has no hours (OQ-13).

Around the weather the panel is house-view's (`hv-home-rest-tablet`): the summary "Lights off,
heating off" by day and "3 lights on, heating in 4 rooms" at night, the actions "All lights
off", "Radiators to low", "Pause speakers", "Vacuum to dock", the zones in the order they were
made (each opens) at the bottom, under the rooms A to Z (each with the switch of its lamps; at
night Bedroom and Living room on). The entries are the shared `Place` tiles, laid out as on
`hv-home-rest-tablet` (rooms one under the other, zones in two columns, gap `space-2`, `space-4` under the last; on
their light at night, grey and with the switches disabled when not connected): the panel is
house-view's, pixel for pixel.

| Board | What is shown | Scenario |
|---|---|---|
| `wt-home-content-tablet`, `-night-tablet` | the weather now on the ground top left, the panel at its start without weather | R-1.1, R-1.2, R-13.1, R-19.1; house-view R-11.6, R-21.3 |
| `wt-forecast-content-tablet`, `-night-tablet` | the weather tapped: "Next 24 hours" in the control panel, a panel in the home panel's place, over the scrim, its lower edge cutting the list | R-19.1, R-19.2, R-1.3, R-12 |
| `wt-forecast-loading-tablet`, `-nohourly-tablet`, `-offline-night-tablet` | the phone's states of section 7 in the panel: the rows to come cut by its edge; "Hourly forecast not available" under the head (`body`, `text-secondary`, `space-6` gutter) in the full-height panel; the last known hours under "Last known states" | R-15.1, R-8.1, R-8.2, R-11.1 |
| `wt-home-loading-tablet`, `-empty-tablet`, `-offline-night-tablet` | section 7 | R-10, R-11, R-15 |

The opened hours are a `SidePanel` with the same head and table as the phone's sheet. It
lies where the home panel is, because the owner wants the hours in the control panel
(R-19.2), and the scrim covers the model, the weather on the ground and the home panel beside it, like the menu on the other side (`hv-menu-open-tablet`).
It is a `SidePanel` without `fit` in every state, the home panel's full height, so it covers
the home panel whole; with no hourly data the rest of it stays empty under its line. A short
panel would leave the lower part of the home panel showing under it on the scrim: two panels
in one place, and not the cross-fade of section 8.

Between 600 and 839 wide the phone layout is used (foundation, section 9).

## 7 Loading, missing and not connected

| State | The weather now | The next 24 hours | Scenario |
|---|---|---|---|
| before the first values | no block and no text, and no chevron: nothing opens (OQ-14). Ground: two bars in the place of the condition and the wind (`space-3` and `space-2` high, `on-canvas-fill`), the figure's place left empty, `size-row` wide; the same on a tablet | the weather now is there, the hours are not yet (`wt-forecast-loading`): under the sheet's head the rows that will come, three bars a row (hour, word, temperature) in the table's columns and pitch, one fill (`fill`); 24 rows, cut by the edge like the list | R-15.1 |
| no weather entity | "No weather in Home Assistant", `caption`, secondary ink, no chevron: nothing opens (OQ-14). On the ground, phone and tablet: in the place of the figure (`on-canvas-secondary`) | nothing opens | R-10.1 |
| no hourly data | as always, with the chevron | the sheet opens with "Hourly forecast not available", `body`, `text-secondary`, in the place of the table (`wt-forecast-nohourly`) | R-8.1, R-8.2 |
| not connected | the last known values: figure and word in the secondary ink, the icon at `opacity-disabled`, the chevron stays. It moves under the banner's line | the last known hours open (OQ-15): every word and temperature `text-secondary`, the icons at `opacity-disabled`, the head's summary "Last known states" (`wt-forecast-offline-night`) | R-11.1 |

The figure's width is not known before its value, so the bars on the ground stand where
the words of a one-digit temperature will; with two digits they move by one digit's width.

Not connected, the table has one ink on purpose: the foundation's `stale` rule keeps a
trailing last known value in `text-secondary` at full opacity (section 8, `DeviceRow`), and
the temperatures are such values. The table then differs from the live one by its ink and
its stepped-back icons, and the head of the sheet and the banner say why.

Not connected follows the rule of the foundation (section 8, `stale`): text is never dimmed
below its contrast, icons step back, the panel says "Last known states", the model is at
`opacity-stale`. The two lines of text are statements, not errors: no icon, no button.

## 8 Interactions and motion

- A tap on the weather now opens the next 24 hours (R-19.1, house-view R-21.1): on a phone
  the sheet, on a tablet the panel. On the placeholder and on "No weather in Home
  Assistant" a tap does nothing (OQ-14); it is a tap on the ground.
- Pressed: the weather block scales to `press-scale` in `dur-press`; no fill appears behind it.
- Close: the close button, back, or a tap on the scrim; the home view is as it was (OQ-12).
  The sheet has no handle and cannot be dragged, as "All speakers".
- Values come from the first weather entity Home Assistant lists; there is no choice
  (R-2, R-9). The mock build shows the sample data of `weather.jsx` (R-7).
- The hours are fetched again when the app comes to the foreground and once an hour while it
  is open (R-18); an open list is replaced in place, without a spinner.
- Opening a room or a device: the weather leaves the ground with the camera move and is not
  in the room's or the device's panel (R-1.5, R-1.6, R-16.1, R-16.2). Opening a zone (the
  camera stays): the weather leaves the ground too (R-1.7; `hv-zone-*`). It is back when the
  whole house is shown again.
- Motion: a new value replaces the old one without animation. Placeholder to values, values
  to greyed, and the weather leaving or returning on the ground: a cross-fade in `dur-state`.
  The placeholder does not pulse. The sheet rises from the bottom and the scrim fades in, in
  `dur-panel`; on a tablet the panel cross-fades over the home panel in `dur-panel`. Closing
  is the same backwards. Reduced motion: cross-fades in `dur-state`.

## 9 Local compositions and shared changes

Shared since 2026-11-29: the condition icons (`icons.jsx`, `Icon name=<condition>`; `sunny`
is `sun`), `Now` (`shared-house.jsx`; `now` = `{ temperature, condition, word,
detail, line }`, `stale`, and `plain` for daylight's twilight, where the second line takes the
first ink). `weather.jsx` builds `now` from its sample data and the units (`nowOf`).

Local in `weather.jsx`: `NowPlaceholder` (on the ground, section 7), `Hours`,
`HoursPlaceholder`, `Forecast` (the list under its caption, for the column boards),
`ForecastSheet` (the shared `Sheet` or `SidePanel` with `PanelHead` and the table),
`HomePanel` (head, actions, rooms and zones are sample content of house-view, section 6).

House-view's `Place` (a room or a zone on its light) has two users now that these boards draw the
home panel's entries; by the rule of two it moved to `shared-ui.jsx` (2026-11-29), and
`HomePanel` draws the zones and rooms with it (section 6). The sample lights of the rooms are
house-view's (`LIGHT`, section 10).

`HoursPlaceholder` stays local and does not use the shared `SkeletonRows`: that one draws
list rows of `size-row` with a disc and two lines, in two fills; the hours are a table of
four columns at a pitch of 40. A third user of such a table would move it to the shared file.

Shared changes asked for:

| Change | Why | State |
|---|---|---|
| `icons.jsx`: the 14 condition icons of `weather.jsx` (`GLYPH`), and `fd-icons-set` | the foundation keeps every icon in the one set; `ConditionIcon` then becomes `Icon` | made 2026-11-29; `fd-icons-set` shows them as a second group |
| `shared-house.jsx`: `Now` and `NowHead` with their chevron | house-view draws the weather text and its chevron on every home board (R-21). Rule of two | made 2026-11-29; house-view now shows the condition icon. `NowPlaceholder` stays local (one user) |
| `layouts.jsx` (`ly-home-*`), `daylight.jsx`: the local `Weather` | it stacked figure, word and a detail; the real one is section 3, with the chevron | made 2026-11-29: both use `Now`; daylight's twilight passes `plain` |
| `ly-home-rest-tablet`, `-night-tablet`, `qa-home-*-tablet` | on a tablet the weather is in the head of the panel (`NowHead`), not on the ground (R-5) | made 2026-11-29 (`ly-*`, then `qa-home-*-tablet`); undone 2026-11-30 (house-view R-11.6, R-21.3): the weather on the ground (`Now`); `NowHead` had no user left and was removed from `shared-house.jsx` |
| `02-house-view-spec.md`, section 9, and `00-foundation-spec.md`, section 9 | "text on the ground" is the phone's; say so | foundation made 2026-11-29; house-view section 9 updated |
| `shared-ui.jsx`: house-view's `Place` | the home panel's zones and rooms on `wt-home-*-tablet` are house-view's tiles, not `Row`s. Rule of two | made 2026-11-29; `HomePanel` uses it, `Row` and `Switch` left this file |

## 10 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `weather.jsx` | sample lamp light (device data), warm white: the living room's, as in `house-view.jsx` |
| `#FFF4E8` | `weather.jsx` | sample lamp light, neutral white: the living room's, as in `house-view.jsx` |
| `#FF9A6B` | `weather.jsx` | sample lamp light, amber: the bedroom's, as in `house-view.jsx` |

Not design values: the path data of the icons (geometry on the 24 grid) and the sample
weather.

## 11 Decisions and open points

1. Phone (app OQ-14): now on the ground; the hours open from it in a sheet of their own
   (11.10). The home sheet at rest stays the four actions.
2. The weather now is one line, not the stack of the first sample: it is `size-row` high
   instead of 110, so it clears the model also under the connection banner.
3. Tablet: now stands on the ground top left, as on a phone (since 2026-11-30, 11.13); the
   hours open from it in the control panel, in the home panel's place (OQ-13: the panel
   itself has no hours since 2026-11-29).
4. Every hour repeats its word ("Clear" six times in a row at night). R-14 asks for icon and
   word wherever a condition is shown, so the boards follow it. Quieter would be the word
   only where the condition changes; that needs a change of R-14. For the owner.
5. "Tomorrow" at midnight is this design's addition; the spec asks only for the hour.
6. The words of section 2 beyond "Rainy" are this design's wording, as is "Wind" before the
   speed. `clear-night` is "Clear": the icon says night.
7. Open (spec gap): the weather entity is there but reports `unavailable`. Proposal: treated
   like "not connected" when there are last known values, like "no weather" when not.
8. Not drawn: no wind speed (section 3), `m/s`, the pressed weather block (section 8),
   12-hour and °F on a tablet (the same parts), dark theme
   over the day house and light over the night house (waits for foundation 11.6).
9. Design review round 1 (`delivery/Phase_2_Design/weather_design-review.md`), all eleven
   findings worked in: one stop for the pulled-up sheet and the list cut by its edge (1, 2;
   the stop is under the banner's line, not under the menu button, section 5); the icons
   redrawn with a smaller cloud and fewer, longer marks, the sun behind the cloud, the mark
   of `exceptional` inside a cloud (3, 4, 10); the weather in the tablet's head in
   `headline` (5); placeholders without a block and in one fill, the local table
   placeholder explained (6, 7); the word in `body` (8); "No weather in Home Assistant" in
   `caption` (9); the one ink of the table when not connected kept and explained (11).
10. Spec update 2026-11-29 (owner: "too much for the hourly weather", R-1.4, R-19, house-view
    R-11.5, R-21; OQ-12 to OQ-15 accepted as proposed): the hours left the home sheet and the
    tablet's panel. A tap on the weather opens them: a modal sheet on a phone, the pattern of
    "All speakers", standing just under the weather it came from; on a tablet a panel in the
    home panel's place over the scrim, the pattern of the tablet's menu. The weather carries
    one chevron as the sign that it opens, nothing louder. Boards `wt-pulled-*` (5),
    `wt-home-nohourly-tablet` and `wt-hours-content-tablet` are removed (no longer a state of
    the screen); `wt-forecast-*` (8) added. A sheet instead of a page: the hours are a glance,
    and the home stays visible under the scrim.
11. Shared move 2026-11-29 (section 9): the condition icons to `icons.jsx`, `Now` and `NowHead`
    to `shared-house.jsx`; house-view, layouts and daylight use them. The opened panel on a
    tablet drawn in its three other states (`wt-forecast-loading-tablet`, `-nohourly-tablet`,
    `-offline-night-tablet`). Without hourly data the panel was first drawn short
    (`SidePanel fit`); corrected in 11.12.
12. Owner-update review round 1 (`weather_design-review.md`, "Owner update (hourly forecast)"),
    three findings and the open note worked in: (1) the opened panel on a tablet is full
    height in every state, "Hourly forecast not available" under its head (section 6); (2) the
    home panel around the weather takes house-view's words, zones and rooms (section 6), the
    entries as shared `Row`s until `Place` is shared (section 9, open); (3) the night boards'
    list follows the clock: 12-hour from 10 PM under "9:30" (section 4), since the frame's
    time is shared and fixed; (open note) with house-view's night summary the head no longer
    wraps on `wt-home-content-night-tablet`, so actions and rooms stand as by day.
13. Spec update 2026-11-30 (owner: "in tablet, the weather should also look like in phone. So
    at the top left of the screen, not inside the control panel"; house-view R-11.6, R-20,
    R-21; weather R-1.5 to R-1.7, R-19.2): `wt-home-*-tablet` show the weather on the ground
    top left, `Now` and `NowPlaceholder` as on a phone, "No weather in Home Assistant" on the
    ground; the panel's head is plain and lists rooms, then zones. The forecast boards did
    not change (the hours already open in the control panel). Open: weather R-5 ("the panel
    beside the model ... SHALL show the weather") still stands and contradicts house-view
    R-11.6; the boards follow the owner's words and R-11.6. `ly-home-*-tablet` and
    `qa-home-*-tablet` were redrawn the same day; `NowHead` had no user left and was removed
    from `shared-house.jsx`.
