Verdict: pass

Unit: vacuum, round 2 (2026-11-29). All 23 `vc-*` boards rendered again and looked at (25 renders, scale 1): every board in the theme of its house (day boards and the schedule pages light, night boards dark), and `vc-schedule-long` and `vc-schedule-filled` in dark too. The other 21 boards were not seen in their second theme in this round. `check.py` reports "design folder: ok". No sign from the slop list (no gradient, glow, pill, uppercase label, emoji, hype copy); the one raw value (`HANG`, `-0.06em`) is listed in section 9 of the spec with its reason. This file is a record, not an approval: the owner approves by looking at the gallery.

The 12 findings of round 1, as seen in the renders:

1. Fixed. `vc-page-cleaning-night`, `-pulled-night`, `-cleaning-night-tablet`: "Stop" is the primary while the robot cleans, "Start" is the flat disabled one, the places stay.
2. Fixed. Tablet boards: "Rooms" stands `space-12` from the choices and reads as its own part; `vc-list-content-night` shows the same distance before "Cleaning schedules".
3. Fixed. `vc-list-content-night`, `vc-list-offline-night`: the sheet keeps the pulled-up height, the top of the model and a mark stay in sight, a `hairline` under the head shows that the list runs under it.
4. Fixed. `vc-schedule-blank`: "Pick at least one day" stands directly under the days.
5. Fixed. The row "Whole home" leads the rooms on the schedule's page and in the panel's "Rooms"; checked while no room is picked.
6. Fixed. `vc-schedule-long`: four rooms on five days take two lines and stay clear of the button, light and dark; the constant sentence has its own line under the button.
7. Fixed. "Cleans with the mode and levels the robot is set to at that time" reads at once.
8. Answered in the spec (section 4, 2 and 8.16): 46.9 dp at 360, for the owner to accept or to ask for two lines of tiles. Not drawn at 360, so not seen.
9. Fixed. `vc-schedule-edit`, `-long`, `-delete`: the "1" of "10:30" stands on the gutter with the title and the tiles.
10. Fixed in the spec (section 5): the figure opens the picker too. Behaviour, nothing to see.
11. Fixed. `vc-page-basic-night` is drawn at rest with the whole unmarked house; the new `vc-page-suction-night` shows the short panel with "Suction" and keeps most of the house.
12. Fixed in the spec (section 1, 1 and 8.17): "All rooms", and a count from four on. Not drawn.

Nothing new that asks for a fix. For the owner, not findings:

- `vc-schedule-blank`: with the hint moved up, the message place between "Hall" and the button is empty, about 110 dp of nothing above a dead button. It is the price of a button that never moves; look at it once.
- `vc-schedule-edit`, `-long`: "Delete schedule" now stands in the bar at the top in `danger`. It is the only colour on the page and the first thing the eye meets on a schedule one only wanted to change. It is far from "Save schedule", which was the point; an overflow or a quiet row at the end of the page would be calmer if it bothers you.
- `vc-list-offline-night`: the room rows keep their check marks at full strength while nothing can be picked. The spec lists it as a shared change (`Row state="stale"` steps the mark back, section 7); shared, so not a finding here.
- Still open from round 1: open point 8.2 ("Clean 2 rooms" on the button instead of "Start" with the rooms in `caption` above), the look of the real room marks in the viewer (8.12), and the four cream blocks of `vc-schedule-filled` in the dark theme.
- 8.17: "All rooms" in the head beside a row called "Whole home" in the list are two names for what a person will take as the same thing. The spec has to say whether they are.
