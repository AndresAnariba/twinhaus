# Design: weather
Boards: claude-design/design/weather.jsx (`wt-*`, 25)   Visual spec: claude-design/design/11-weather-spec.md
Brief: claude-design/design/weather-brief.md   Spec notes: delivery/Phase_1_Spec/weather_Approved.md
Visual check config: delivery/Phase_2_Design/weather.visual.json

Units: 1 board px = 1 dp, type in sp. Token names are the `tokens.css` names; `_system_Approved.md`
gives none of them a code name yet ("none yet", chosen in the foundation plan), so this mapping
names tokens and components by their design names. `_inventory.md` does not exist
(`scripts/ds-inventory.sh`: "design system directory not found"): every base component is "new".
Rendered and looked at (scale 1, `claude-design/preview/out/wt-map/`): all 25 boards (day and
column boards light, night boards dark), plus `wt-hours-content` and `wt-conditions-set` dark,
and `wt-home-content` light at scale 2. Reopened 2026-11-30 (owner: the tablet's weather on the ground top
left as on a phone, hidden with a room, device or zone open, rooms before zones; spec R-1.5 to R-1.7,
R-19.2, house-view R-11.6, R-20, R-21): the tablet boards rendered again and looked at; no id changed.

## Mapping summary
- Reused base components (`_system_Approved.md`, status new): Text, Icon (with the 14 condition
  drawings, `sunny` = `sun`), IconButton (`close`, kind `fill`), SectionTitle, ActionTile, Scrim,
  Sheet (`peek=false`, `handle=false`), SidePanel (no `fit`), PanelHead, HouseScreen (StatusBar,
  TopControls, CanvasText), Banner (`offline`, over canvas), Mic (`idle`, `disabled`), Switch (via Place).
- Reused shared domain components (outside `core:designsystem`, location: architect, system OQ-1):
  `Now` (ground, phone and tablet), `Place` (home panel rooms and zones, house-view's). `NowHead` was
  removed from the shared file (2026-11-30, no user left).
- New components (local to the feature):
  - NowPlaceholder: the weather before the first values, on the ground (R-15).
  - Hours: the next 24 hours table, 4 columns, "Tomorrow" at midnight (forecast sheet and panel).
  - HoursPlaceholder: 24 rows of bars in the table's columns and pitch (forecast loading).
  - ForecastSheet: the opened next 24 hours; a modal Sheet on a phone, a full-height SidePanel on a
    tablet; head + Hours | HoursPlaceholder | "Hourly forecast not available".
  - Not components of this feature: `Forecast` (board wrapper: SectionTitle + Hours, used only by the
    column boards `wt-hours-*`) and `HomePanel` (house-view's home panel as sample content; weather
    adds nothing to it).
- Missing tokens: none. Lengths are tokens or sums of tokens (listed per screen).
- Raw values kept literal: `#FFD9A8`, `#FFF4E8`, `#FF9A6B` (sample lamp lights of house-view, device
  data, spec section 10); the real minus sign `−` in sample temperatures (data); condition words and
  sample weather in `weather.jsx` constants `WORD`, `NOW`, `DAY`, `FROM`, `METRIC`, `IMPERIAL`, `NIGHT`
  (fixtures copy them).

## Screens

### Home level, the weather now (phone)
Boards: weather/wt-home-content (light, day), -content-night (dark, night), -imperial, -loading,
-empty, -offline-night (dark)   Spec: R-1.1, R-1.2, R-3.1, R-4.1, R-6.1, R-6.2, R-7.1, R-10.1, R-11.1, R-13, R-14, R-15.1, R-16, R-19.1
Size: 412x915 dp, render scale 2
Layout (the house screen of house-view; weather supplies HouseScreen `onCanvas`):
- Box at left `space-6`, top `board-status`+`space-2`+`size-control`+`space-4` (104; in the app: the
  status bar inset instead of `board-status`); not connected under the banner's line:
  +`space-2`+`size-touch`+`space-2` (152)
  - Now: Row (gap `space-4`, height `size-row`, centred): temperature `type-display` `on-canvas`;
    Row (gap `space-2`): Column [Row (gap `space-2`): Icon condition `size-icon-sm` + word
    `type-body` `on-canvas`; wind "Wind 14 km/h" `type-caption` `on-canvas-secondary`, top `space-1`];
    Icon `chevron` `size-icon-sm` `on-canvas-secondary`
- Sheet at rest: PanelHead "Home" + summary, 2x2 ActionTile grid (gap `space-2`, gutter `space-6`);
  no weather in the sheet (R-1.4). Mic on the sheet's edge.
States:
- loading (R-15.1): NowPlaceholder: empty `size-row` square, `space-4`, Column (gap `space-2`) of bars
  96x`space-3` (96 = 2x`space-12`) and `size-row`x`space-2`, `on-canvas-fill`, `radius-xs`; no chevron
- empty (R-10.1): "No weather in Home Assistant" `type-caption` `on-canvas-secondary`; no chevron
- not connected (R-11.1): Now `stale`: figure and word `on-canvas-secondary`, icon `opacity-disabled`,
  chevron stays; Banner `offline` above; summary "Last known states"; tiles disabled; mic disabled
- °F and mph (R-6.1, R-13.2): "45°", "Wind 9 mph"; no wind from HA: wind line left out (not drawn)
Interactions:
- tap Now (block `size-row` high, words + chevron wide) -> WeatherTapped -> forecast opens (R-19.1)
- tap on placeholder or "No weather..." -> a tap on the ground, nothing opens (OQ-14)
- opening a room or device -> weather leaves with the camera move (R-1.5, R-1.6, R-16.1, R-16.2); opening a
  zone (camera stays) -> weather leaves too (R-1.7, house-view `hv-zone-*`); back at the whole house -> it returns
Motion: pressed: block scales to `press-scale` in `dur-press`, no fill. New value: no animation.
Placeholder -> values, values -> greyed, leaving/returning: cross-fade `dur-state`, `ease`. Placeholder
does not pulse. Reduced motion: the same cross-fades.

### Home level, the weather now (tablet, width 840 and more)
Boards: weather/wt-home-content-tablet (light), -content-night-tablet (dark), -loading-tablet,
-empty-tablet, -offline-night-tablet (dark)   Spec: R-1.1, R-1.2, R-1.5 to R-1.7, R-5, R-10.1, R-11.1, R-13.1,
R-15.1, R-19.1; house-view R-11.6, R-21.3
Size: 1280x800 dp, render scale 2
Layout:
- Now on the ground exactly as on the phone (same box: left `space-6`, top 104; not connected 152), in
  the model's area left of the panel, clear of the house at the default framing (house-view R-21.3)
- SidePanel (house-view's home panel, pixel for pixel `hv-home-rest-tablet`): PanelHead "Home", summary,
  no trailing (no weather in the panel, house-view R-11.6); ActionTile grid, "Rooms" Place list, then
  "Zones" Place grid at the bottom (house-view R-20)
States (all as on the phone, on the ground):
- loading: NowPlaceholder (bars `on-canvas-fill`), no chevron
- empty: "No weather in Home Assistant" `type-caption` `on-canvas-secondary`, no chevron
- not connected: Now `stale` under the Banner `offline` line; summary "Last known states", tiles and
  switches disabled, mic disabled
Interactions:
- tap Now -> WeatherTapped -> the next 24 hours open in the control panel (R-19.1, R-19.2);
  placeholder/empty: nothing (OQ-14); room, device or zone open -> weather hidden (R-1.5 to R-1.7)
Motion: as on the phone.

### Next 24 hours (phone)
Boards: weather/wt-forecast-content (light), -content-night (dark), -imperial, -loading, -nohourly,
-offline-night (dark)   Spec: R-19.1, R-1.3, R-6.1, R-6.3, R-6.4, R-7.2, R-8.1, R-8.2, R-11.1, R-12, R-15.1, R-18
Size: 412x915 dp, render scale 2
Layout (home view unchanged under a Scrim; nothing under it takes a tap):
- ForecastSheet = Sheet `peek=false` `handle=false` (radius-lg top, `shadow-2`, hairline top, `space-6`
  handle zone, bottom padding nav inset + `space-2`)
  - PanelHead "Next 24 hours" `type-headline`, trailing IconButton `close` kind `fill`
  - Hours: grid columns [hour max-content | icon | word 1fr | temperature max-content, end-aligned],
    column gap `space-3`, row gap `space-4` (pitch 40), padding 0 `space-6` `space-6`; hour `type-body`
    `text-secondary`; icon `size-icon-sm` `text`; word and temperature `type-body` `text`; tabular figures
  - "Tomorrow" before 00:00 / 12 AM: `type-caption` `text-secondary`, full row, top `space-2`, bottom -`space-2`
- Sheet top edge `space-4` under the weather's line (184; not connected 232); content always taller:
  the 24 rows scroll inside and the edge cuts the list; `space-6` only under row 24
States:
- loading: HoursPlaceholder: 24 rows, bars `space-3` high, `fill`, `radius-xs`; hour `space-8`, icon
  column empty `size-icon-sm`, word widths cycling `space-12`,`size-row`,`space-12`,`size-row`,`size-row`,`space-12`, temp `space-6`
- nohourly (R-8.2): sheet as tall as its content: head + "Hourly forecast not available" `type-body`
  `text-secondary`, padding 0 `space-6` `space-6`; it sits at the bottom
- not connected (R-11.1): head summary "Last known states"; words and temperatures `text-secondary`,
  icons `opacity-disabled` (OQ-15: the last known hours open)
- content 12-hour/°F: "10 AM", "45°" (R-6.1, R-6.3); 24-hour "10:00" (R-6.4)
Interactions:
- tap close, back, or tap the scrim -> ForecastClosed; home view as it was (OQ-12); no drag, no handle
- refresh on foreground and hourly (R-18.1, R-18.2): an open list is replaced in place, no spinner
Motion: sheet rises from the bottom, scrim fades in, `dur-panel`, `ease`; closing backwards. Reduced
motion: cross-fade `dur-state`.

### Next 24 hours (tablet)
Boards: weather/wt-forecast-content-tablet (light), -content-night-tablet (dark), -loading-tablet,
-nohourly-tablet, -offline-night-tablet (dark)   Spec: R-19.1, R-19.2, R-1.3, R-8.1, R-8.2, R-11.1, R-12, R-15.1
Size: 1280x800 dp, render scale 2
Layout:
- In the control panel (R-19.2): Scrim over the model, the weather on the ground and the home panel;
  ForecastSheet `tablet` = SidePanel without `fit` (top
  status inset + `space-2`, right and bottom `space-4`, width `panel-width`, `radius-lg`, `shadow-2`,
  hairline border, top padding `space-6`) in the home panel's place, full height in every state
  - the same head and Hours as the phone; the panel's lower edge cuts the list
States:
- loading: HoursPlaceholder; nohourly: "Hourly forecast not available" under the head, rest empty;
  not connected: as the phone (summary "Last known states", greyed values)
Interactions: as the phone (close, back, scrim tap -> ForecastClosed; OQ-12)
Motion: the panel cross-fades over the home panel in `dur-panel`; closing backwards; reduced motion:
cross-fade `dur-state`.

### The hours table and the conditions (specimens for the pixel check)
Boards: weather/wt-hours-content (light, dark), wt-hours-imperial (light), wt-conditions-set (light, dark)
Spec: R-1.3, R-6.1, R-6.3, R-6.4, R-12, R-14.1, R-14.2
Size: 412 dp wide, height of the content (`TH.SIZE.column`), background `surface`, render scale 2
Layout:
- wt-hours-*: SectionTitle "Next 24 hours" + Hours from 10:00 (the board wrapper `Forecast`; in the
  app the sheet's PanelHead carries the title, the table is the same)
- wt-conditions-set: grid [icon `size-icon-sm` | word `type-body` | HA name `type-caption`
  `text-secondary`], the Hours grid spacing, top `space-6`; the 15 conditions in `WORD` order
Interactions: none.

## Notes for the plan
- Settled 2026-11-30: R-5 now says the tablet's weather sits top left over the house, as on a phone,
  never in the panel (R-5.1); it agrees with house-view R-11.6 and the tablet boards follow it.
  `ly-home-*-tablet` and `qa-home-*-tablet` were redrawn the same way; `NowHead` was removed from
  `shared-house.jsx`.
- Open (design spec 11.7, spec gap, non-blocking): a weather entity that reports `unavailable`.
  Proposal of the design: like "not connected" with last known values, like "no weather" without.
- Not drawn (design spec 11.8): no wind speed, `m/s`, the pressed block, 12-hour/°F on a tablet,
  mixed theme/house (follows foundation OQ-2: panels follow the theme, the ground the house).
- Checks: every board with the house is `look` (the 3D view is a WebView, not in the screenshot
  test); the table and the condition set are `pixel` (fixed data, no status bar, no WebView).
