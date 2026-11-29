Verdict: pass

Unit: zones (`zn-*`, 31 boards, `claude-design/design/zones.jsx`, `13-zones-spec.md`). Round 2, 2026-11-29; replaces round 1.
All 31 boards rendered again in the light and the dark theme and looked at. `check.py`: nothing for zones.
No open finding. Round 1 had 8; 7 are fixed on the boards, 1 stays with a reason that holds.

Round 1 findings and what the boards show now:

1. Fixed. `zn-zone-whole`, `zn-zone-noscenes`, `zn-zone-rest*`, `zn-edit-content-night`, `zn-zone-pulled-night-tablet`: the mark is one outline around the zone's rooms together (`border-focus`, `on-canvas`, `on-canvas-fill`); no inner edges, "Whole home" is one line around the house. Rooms that do not touch (`zn-pick-shared`, `zn-pick-picked-*`) keep two shapes, which is right.
2. Fixed. The pulled-up sheet starts at one height on `zn-zone-pulled-night`, `zn-zone-end-night`, `zn-zone-wholeend-night`, `zn-zone-offline*`, `zn-zone-limited-night`, `zn-zone-failed-night`, `zn-zone-delete-night` and `zn-pick-list-night`; no piece of the house above the edge, the mic in one place, short ends leave `surface`.
3. Fixed. `zn-edit-content-night`: the line says "No changes yet" (`caption`, `text-secondary`) under the disabled "Save zone".
4. Fixed. `zn-pick-picked-night`, `zn-pick-noarea`, `zn-pick-saving`, `zn-pick-leave`, `zn-pick-list-night`, `zn-pick-typing`, `zn-pick-picked-tablet`: the line's place is kept and empty once name and rooms are there; "Save zone" stands where it stood.
5. Fixed. `zn-pick-list-night`: the `Reason` of "Bathroom" has the same `hairline` under it as a `Row`.
6. Fixed. `zn-zone-pulled-night-tablet`: the device rows run under the panel's edge, the last one cut by it.
7. Stays, accepted. `zn-zone-failed-night` and `zn-pick-noarea`: the notice's place is the shared `Sheet notice` (beside the mic in the mic's row; the whole row where a screen has no mic). It is one rule seen on two kinds of screen, now written in spec section 3 and recorded in 8.11. Not a zones matter; if the rule is to change, it changes in the shared file for every feature.
8. Fixed. `zn-pick-leave`: "Discard" is the `Dialog`'s `danger` button as "Delete zone" is on `zn-zone-delete-night`; "Keep editing" and "Cancel" are the quiet ones.

Noted, no fix asked: the model's mark is a stand-in drawn over the render, so near walls cross the line; the viewer's own mark decides the final look (spec 7). Open spec gaps 6 and 7 (a failed save, a zone under two rooms) are not drawn and stay with the owner.
