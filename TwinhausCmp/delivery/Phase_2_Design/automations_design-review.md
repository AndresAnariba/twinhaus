Verdict: pass

Unit: automations, round 2 (2026-11-29). All 36 `au-*` boards rendered again and looked at in light and dark (scale 1; the heating schedule, Holiday, presence simulation, the rooms, the radiators, the timer and the blank form also at scale 2). `check.py` has no finding in this section (`automations.jsx`, `15-automations-spec.md`); its findings in other sections were left out as asked. No sign from the slop list: no gradient, glow, pill, uppercase label, emoji or hype copy; the only colour on a page is `heat` on the chart, and `danger` or `caution` where something is wrong; the one raw value (`HANG`) is listed in section 12 of the spec. This file is a record, not an approval: the owner approves by looking at the gallery.

The 14 findings of round 1, as seen in the renders:

1. Fixed (orchestrator decision, spec 11.3). `au-heat-*`: the chart is a window around the schedule (15° to 25°, 57° to 77° in `au-heat-fahrenheit`). The day has a shape now: 17.0°, 21.0°, 18.0° and 21.5° are four clearly different heights, one step is 9.6 dp, and the `fill` under the line is no longer a slab. The window is the same on "Mon to Fri" and "Sat, Sun", so the two lines compare.
2. Fixed. `Change`: `space-3` between the time's line and "Add a change"; the touch targets no longer overlap.
3. Fixed in another way, accepted (spec 11.13). "Add a line" is a compact quiet `Button` in words at the end of the lines' row in every state, and "Add a change" lost its plus, so the only plus on the page is "warmer". It did not move under the days and the `Segmented` is not full width. The reason holds (it adds to what that row lists, and the page with the name row just fits the window), and the render reads well: three parts and the button fit on `au-heat-newline`.
4. Fixed. `au-holiday-on` opens with "Paused until 6 Dec" and `au-presence-running` with "Running until 12 Dec", in `body` and `text`; neither can be mistaken for its off state any more. The `caption` says only what stopping does.
5. Fixed. `au-heat-*`: "Radiators" is the first row, "Name" the last, as on every form; the kind is no longer said twice under the headline. `au-details-content` is the radiators only.
6. Fixed. The message place is empty on a saved schedule; the constant sentence is said once on `au-create-*`. Holiday speaks only when a date is set.
7. Fixed. No hairline runs through the chart; ticks under the base mark 6, 12 and 18 hours, and no label meets a line.
8. Fixed. One order in `Change` and `Figure`: the value, then minus and plus.
9. Fixed. "Your own" on the page and in the templates; `au-blank-empty` has no made-up name ("Named after what you pick").
10. Fixed. `au-list-*`: "Switches off in 30 min", "3 radiators, 2 lines over the week", "1 radiator, the same every day", "Living room and Hall".
11. Fixed. `au-rooms-content`: "Whole home" apart, then "Zones" and "Rooms" under a `SectionTitle` each; the spec says what a zone's mark means.
12. Fixed. `au-details-content`: the unlinked radiator stands last and apart.
13. Fixed. `au-heat-blank`: no band, and the thumb at midnight stays inside the chart.
14. Fixed. `au-list-content`, `-holiday`, `-empty`: "New" in the AppBar; not shown while not connected.

Nothing new that asks for a fix. For the owner, not findings:

- `au-heat-*`: the page is exactly as high as a phone's window (spec 11.10): "Save schedule" ends 11 dp above the handle and the distances were tightened to make it fit. On a lower phone or with a larger font it scrolls, and the button leaves the first screen. It is the price of the chart, the controls, the days and the name on one page; look at it once on the phone.
- `au-heat-blank` against `au-heat-content`: the lines' row is 8 dp lower with the `Segmented` than with the sentence, so the chart moves by that much when a second line is added. Small; a `min-height` of `size-control` on that row would hold it.
- `au-list-empty`: "New" in the bar and the button "New automation" under the empty text do the same, 290 dp apart. Harmless, and the bar keeps its place in every state.
- The chart while its window widens during a drag is not drawn (spec 11.12); it is the one moment of this feature that only the phone can show.
- "Delete" in `danger` in the bar, the ink day tiles beside the `heat` line, and the word "line" for two things are as in round 1: decisions for the owner, shared with `vc-schedule-*`.
- Not drawn and so not seen: a tablet (11.8), more than three lines, the time and date pickers, the 360 window.
