Verdict: pass

Unit: device-control, round 2 (2026-11-29), replaces round 1. All 41 `dc-*` boards rendered again in light and dark (82 renders, scale 1, none failed, to `claude-design/preview/out/dc-review2/`); `check.py` passes ("design folder: ok"). Looked at again: 22 renders, which cover every board a round-1 finding named or its representative (`dc-room-on`, `dc-room-pulled-night`, `dc-room-rest-night-tablet`, `dc-lamp-rest`, `-rest-night`, `-unplaced-night`, `dc-radiator-off`, `-rest-night`, `dc-speaker-rest-night`, all nine `dc-vacuum-*`, one of them in the light theme). The other boards were judged in round 1 and were not looked at again; of the lamp boards with the old cut, `-unreachable`, `-failed` and `-offline-night` share the panel of the three seen. `harness/verify.conf` does not exist (only `verify.conf.example`); the render command of the dispatch was used. This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 had 10 findings. 6 are fixed, 2 are fixed in this file with their other half asked of the shared files, 2 stay with a written reason, and both reasons hold. Nothing in this unit blocks.

For the owner, the most important first:

1. `dc-vacuum-pick-night`, `dc-vacuum-picked`, `dc-vacuum-list-night`, `dc-vacuum-picked-night-tablet` (round-1 finding 2, open point 11.4): "Done" still stands beside "Clean 2 rooms" and leaves without cleaning. The approved spec names the word (R-11.5), so the designer could not change it; the three ways out are written in 11.4. This is the one thing on these boards that will mislead a user as drawn; it needs the owner's choice before the feature is built.
2. Spec 11.5 and 11.6 are behaviour the design added and marks "for the owner to confirm": "Stop" disabled unless the robot cleans or returns, "Dock" disabled while docked; and the room list in the mode as a second way to pick beside the model (R-11 says "picked by tapping them in the 3D house"; the list adds to it). Both are what round 1 asked for; only the owner can take them.
3. `dc-room-on` shows what the shared pass has to solve (round-1 finding 7): in the light theme the dots of "Dining pendant, on, neutral white" and "Kitchen spots, on" are pale rings next to the hollow ring of "Uplight". Until `LightDot` has an off state that cannot be taken for white, the signature detail does not work for white light on paper. Look at this board first after the shared pass.

Round-1 findings, state:

1. Sheet at rest cuts through text: fixed. Lamp, speaker and robot end on a whole block with empty card under it; the rule is in section 2 ("the edge may cut a row of a list, never a label, a sentence or a control").
2. "Done" discards: kept with a reason, see point 1 above. The reason holds: the word is the approved spec's.
3. Rooms too small to tap on the phone: fixed. The mode's panel lists the rooms as choice rows (`dc-vacuum-list-night`, the tablet), the sheet at rest cuts the second row as a list, and section 6 says pinch, pan, rotate and tilt stay on.
4. "Stop" and "Dock" without effect: fixed (`dc-vacuum-rest` shows both disabled); the buttons share the line by one rule, so `dc-vacuum-basic-night` fills the width with two.
5. Hierarchy from weight: fixed in this file (the row's target and the robot's state are `type-body`; the room's and the device's name lead again). The label of `LabeledSlider` and `type-title` at 500 are asked of the shared files (11.11): "Brightness" and "Volume" still outweigh "On" and the track title above them.
6. "Off" twice on `dc-radiator-off`: fixed. The figure keeps the last target in `text-secondary`, the caption says "Now 19.5°", only the row says "Off".
7. White lamp's dot looks like the off dot in the light theme: the board that shows it is drawn (`dc-room-on`); the fix is the shared `LightDot`'s (11.11). See point 3 above.
8. Picked rooms not drawn by day: fixed (`dc-vacuum-picked`: `clean` of the light theme reads over wood and pale walls; the dark primary button on paper is drawn).
9. Speaker rows taller, the track twice: kept with a reason (section 1). The reason holds: R-4.4 asks for the group, and behind the track it would be what the ellipsis takes at 412 wide.
10. One radiator in two rooms: fixed (the bedroom's is "Window radiator", the living room's stays "Radiator").

Seen new in round 2, no finding: on `dc-vacuum-pick-night` and `dc-vacuum-picked` the system handle lies in the cut second row, right of "Bedroom"; that is the list rule and the same case as house-view round 2, point 3. The three ids renamed in this round (`dc-vacuum-pick-night`, `dc-vacuum-picked`, `dc-vacuum-basic-night`) were not approved yet, so the rule about stable ids is not touched.

Checked, no finding: no gradients beyond the two data gradients of the foundation, no glows, capital labels, emoji, pills or badges; one icon set at one stroke; spacing on the 4 scale; sentence case, no trailing periods, no exclamation marks; touch targets of 48dp or more on every button and switch; the only colour is the state of the home; raw values are listed in section 10.

Template check: passes. The robot's panel was the weakest in round 1; with the buttons that follow the robot's state and the mode that shows the picked rooms in the model and in the list at once, it now belongs to this app.
