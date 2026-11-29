Verdict: pass

The first line is the verdict of the newest round: "Owner update (hourly forecast), round 2", at the end of this file. Rounds 1 and 2 (round 2 was `pass`) and the owner update's round 1 (`fix`) are kept below as the record.

Unit: weather, round 2 (2026-11-29), replaces round 1. All 21 `wt-*` boards rendered again in light and dark (42 renders, scale 1; `wt-conditions-set` also at scale 3). Looked at: the icon set, the five pulled-up boards, the tablet panels and the phone states that changed; the 21 ids are unchanged. `check.py`: "design folder: ok". This file is a record, not an approval: the owner approves by looking at the gallery. This was the second and last round.

Round 1 findings, as seen in the new renders:

1. Pulled-up sheet at a height chosen per board: fixed. `wt-pulled-content`, `-night`, `-offline-night`, `-loading` stand at one stop (top edge at 160 dp, under the banner's line), the mic rides above it, the sheet covers the weather now on the ground. The stop under the banner's line instead of under the menu button is said in section 5 and holds: the banner stays readable when not connected.
2. List ended on a whole row: fixed. The rows run to the sheet's lower edge and the edge cuts the next one (`wt-pulled-content`: 21:00 is cut).
3. Seven cloud icons alike: fixed. At scale 1 rainy (two strokes), pouring (three long ones), sleet, snowy, hail, lightning and thunderstorm can be told apart in the table's column, in both themes.
4. The sun of `partlycloudy`: fixed. It is an arc behind the cloud's shoulder with three rays and reads as sun and cloud at 20 dp.
5. Two heads in the tablet's panel: fixed. The figure stands in `headline` at the end of the line of "Home", condition and wind in `caption` on the summary's line; the head is one block and the home leads. See the open note below.
6. Avatar-style placeholder: fixed. No block; two bars in one fill beside the empty place of the figure, on the ground and in the panel.
7. Chequered table placeholder: fixed. One fill, three bars per row; the local placeholder is explained in section 9.
8. The word in `label`: fixed. `body` beside the figure and in the table; no medium weight on the ground.
9. "No weather in Home Assistant" in `body`: fixed. `caption` in the secondary ink; on the tablet it is the second line of the head.
10. `exceptional` as an error sign: fixed. The mark stands inside a cloud and belongs to the weather set.
11. One ink in the table when not connected: kept, with a reason that holds (the foundation's `stale` rule: last known values are secondary, text is never dimmed further). The faint icons and "Last known states" carry the state.

Open note, not a reason for fix (small change for the designer, or for the owner with the gallery):

1. `wt-home-content-night-tablet` (both themes): with the weather at the end of the summary's line, the night summary breaks after "3" and leaves "speakers playing" on a second line; the actions and the rooms stand 18 dp lower than by day. Night with speakers playing is an everyday state. Fix: the summary takes the full width on its own line and the weather's `caption` line goes under the figure only when both fit, or the weather's second line is right-aligned on the line of "Home" so the summary keeps the panel's width.

For the owner, not findings:
- Decision 4 (the word in every row, "Clear" six times): the icons now carry themselves, so the word only where the condition changes would be the quieter table; it needs a change of R-14.
- Decision 3 (tablet: now in the head, the hours after the rooms): look at `wt-hours-content-tablet`; "Next 24 hours" stands far from the figure and does not say of what.
- `wt-pulled-loading`: twelve rows of bars fill the sheet. It is quiet in one fill; if it reads as heavy, six rows and a shorter sheet (the frame's "as tall as its content") is the alternative.
- `wt-home-loading`: the two bars on the ground stand beside an empty place; that is on purpose, so nothing jumps when the figure arrives.
- `wt-home-*-tablet`: "Pause all speakers" breaks into two lines in its tile; sample content of quick-actions, not of this section.

## Owner update (hourly forecast), round 1

Verdict: fix

Unit: weather after the spec update of 2026-11-29 (R-1.4, R-19, R-17 removed; notes `delivery/Phase_1_Spec/notes/owner-review-update.md`; design record `11-weather-spec.md`, 11.10 and 11.11). All 25 `wt-*` boards rendered in light and dark (50 renders, scale 1, none failed, to `claude-design/preview/out/ou1/`); for the shared move also `fd-icons-set`, `ly-home-rest-tablet`, `ly-home-offline-night`, `dy-home-dusk`, `dy-home-turn-tablet`. `check.py`: "design folder: ok". Looked at: `wt-home-content`, `-loading`, every phone and tablet `wt-forecast-*` state in at least one theme, `wt-home-content-night-tablet`, `-offline-night-tablet`, and the shared-move boards above. `harness/verify.conf` does not exist; the command of `verify.conf.example` was used. This is a record, not an approval. Earlier rounds passed; only the change and what it broke were judged.

What works: the way in is one quiet chevron in the ink of the wind line, no pill, no underline, no button, and it reads over the day and the night house (`wt-home-content`, `hv-home-rest-night`). The sheet stands just under the figure that was tapped, so the figure stays whole on the scrim and the sheet visibly comes from it. The table is unchanged and calm; "Tomorrow" is the only division. The phone's sheet is the "All speakers" pattern and the tablet's panel the menu's pattern: nothing new was invented. The condition icons sit in the one icon set (`fd-icons-set`, second group) and read in both themes. The removed boards (`wt-pulled-*`, `wt-home-nohourly-tablet`, `wt-hours-content-tablet`) are gone from the list.

Findings, the most important first:

1. `wt-forecast-nohourly-tablet` (both themes; the designer's own rule): the short `SidePanel fit` lies over the top of the home panel; the weather that was tapped is covered, and under the forecast panel's lower edge a sliver of the action tiles and then the rest of the home panel (actions, "Rooms") show on the scrim. Two panels in one place, one cut by the other, reads as a layout fault, and it contradicts section 6 ("in the home panel's place") and section 8 ("on a tablet the panel cross-fades over the home panel": after a cross-fade the home panel is not there). The content and loading states already take the full height. Fix: the opened panel is a `SidePanel` without `fit` in every state, "Hourly forecast not available" under its head in `body`, `text-secondary`, and `space-6` gutter; correct 11.11 and section 6.
2. `wt-home-*-tablet`, `wt-forecast-*-tablet` (home panel under the scrim), `wt-home-*`, `wt-forecast-*` phone (sheet at rest): the home panel is an outdated one: rooms as rows with summaries and chevrons, no "Zones", actions "All radiators off" and "Pause all speakers". `hv-home-rest-tablet`, `ly-home-rest-tablet` and `quick-actions` draw "Radiators to low", "Pause speakers", and the zones and room entries of house-view R-15 to R-20. The same screen now exists in two versions, and these boards become the reference images of the visual check. It also keeps round 2's open note alive: on `wt-home-content-night-tablet` the summary still breaks after "3", now with the chevron taking more of the line. Fix: `HomePanel` of `weather.jsx` takes the content of house-view's home panel (actions' words, zones, room entries; `Place` moves to the shared file on this second user, as house-view section 9 says), or the night sample summary is the house-view one ("3 lights on, heating in 4 rooms").
3. `wt-forecast-content-night`, `-offline-night`, `-content-night-tablet`, `-offline-night-tablet` (data that contradicts itself): the status bar says 9:30 directly above a list that starts at 22:00; R-12 starts the list at the next full hour. In the old pulled-up sheet the clock and the list were not seen together; now they are. Fix in the sample data, no token: the night boards' frame time is 21:30 (`FRAME.time` per board in `shared-house.jsx`, or a `time` prop of `HouseScreen`), or `FROM.night` follows the clock.

Seen, no finding: the nohourly sheet on a phone is short and sits at the bottom over the home sheet, not under the weather: a sheet as tall as its content is the expected bottom sheet, and the "All speakers" pattern does the same. On the tablet's head the weather's chevron is centred on its two lines and stands on the right edge with the rows' and tiles' chevrons below. Not connected, the chevron stays and the last known hours open, as OQ-15 decided. The pressed weather block is not drawn (11.8); its rule (`press-scale`, `dur-press`, no fill) is written.

For the owner, not findings:
- `wt-forecast-content`: with 24 rows the sheet covers the whole house; only the menu button and the weather stay above it on the scrim. 11.10 says "the home stays visible under the scrim"; on a phone that is true for the weather only. A shorter sheet (about half the screen, rows scrolling inside) would keep the house in view; the cost is fewer hours at a glance.
- Not this unit: `dy-home-turn-tablet` (daylight) has no weather in the panel's head and the old home panel; `qa-home-*-tablet` are listed as open in section 9. Those units redraw them.

Template check: passes. The chevron is the app's own row sign, the sheet and panel are patterns the app already has.

## Owner update (hourly forecast), round 2

Verdict: pass

Unit: the fixes of the owner update's round 1 (2026-11-29). Rendered in light and dark, scale 1, to `claude-design/preview/out/fin/`: the ten tablet boards (`wt-home-content-tablet`, `-content-night-tablet`, `-loading-tablet`, `-empty-tablet`, `-offline-night-tablet`, `wt-forecast-content-tablet`, `-content-night-tablet`, `-loading-tablet`, `-nohourly-tablet`, `-offline-night-tablet`), the phone boards `wt-home-content`, `wt-forecast-content-night`, `-offline-night`, and `hv-home-rest-tablet` to compare. `check.py`: "design folder: ok". `harness/verify.conf` still does not exist; the command of `verify.conf.example` was used. A record, not an approval.

Round 1 findings, as seen in the new renders:

1. Short `SidePanel fit` over the home panel: fixed. `wt-forecast-nohourly-tablet` opens a full-height panel in the home panel's place, "Next 24 hours" and close, then "Hourly forecast not available" in `body`, `text-secondary`; no sliver of the home panel shows under it, in both themes.
2. Outdated home panel: fixed. `HomePanel` of `weather.jsx` now draws the shared `Place` from `shared-ui.jsx` (no local copy) and the house-view content: "All lights off", "Radiators to low", "Pause speakers", "Vacuum to dock"; "Zones" with two zone tiles and a chevron; "Rooms" as room tiles with one switch each, lit rooms on their light. Next to `hv-home-rest-tablet` the panel matches in widths, gaps, roles and the weather's place in the head; the phone sheet (`wt-home-content`) has the same actions. Not connected (`wt-home-offline-night-tablet`) the tiles and switches step back and no last known light is shown, as `Place stale` says.
3. Clock above a list that starts at 22:00: fixed. The night boards show the 12-hour format (status bar 9:30, list from 10 PM, "Tomorrow" before 12 AM); the board list in `weather.jsx` says so. Day boards keep 24-hour from 10:00 under 9:30. Both are the two formats of R-6, so nothing contradicts itself.

Round 1's open night-summary note: fixed. `wt-home-content-night-tablet` reads "3 lights on, heating in 4 rooms" on one line beside "Clear, wind 9 km/h"; actions, zones and rooms stand at the same y as by day.

Open note, not a reason for fix:
1. `wt-home-loading-tablet` (both themes): the placeholder bar in the head is one line, so the actions and everything under them stand 2 dp lower than in `wt-home-content-tablet` (166 against 168 at scale 1). Small, but round 2 asked that nothing jumps when the figure arrives. Fix: the head's placeholder takes the height of the figure's two lines (`headline` line height), no new token.

Template check: passes. One home panel, drawn once, shared by house-view and weather.
