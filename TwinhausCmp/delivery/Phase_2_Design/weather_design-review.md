Verdict: pass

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
