Verdict: pass

The first line is the verdict of the newest round: round 4 (second round of the owner change), at the end of this file. Round 2 was `pass`, round 3 was `fix`; both are kept below as the record.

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

## Round 3 (owner change)

Verdict: fix

Unit: device-control after the spec update "home panel" (2026-11-29; R-23 to R-25; notes `delivery/Phase_1_Spec/notes/home-panel-update.md`). All 42 `dc-*` boards and `components/cp-light-states`, `cp-buttons-states` rendered in light and dark (scale 1, none failed, to `claude-design/preview/out/r3/`); `check.py` says "design folder: ok". Looked at: all 11 `dc-room-*` boards, most of them in both themes, and both `cp-*` boards; of the lamp, radiator, speaker and robot boards, which the change did not touch, 14 renders across all four kinds. They show the round-2 state, with "Cancel" in "Pick rooms" (11.4) and the flat off dot. Spot-check of `rooms`: `rm-room-content`, `-tablet`, `rm-room-offline`, `rm-room-scrolled`. This is a record, not an approval.

What works: a lamp's tile says everything a row said with fewer words ("60%" on its own light), and the question round 1 and 2 could not close is gone: on `dc-room-on` a white lamp is a pale tile with an ink switch and a lamp that is off is a grey tile, and they cannot be mixed up in either theme. Everything off (`dc-room-rest`, `dc-room-rest-tablet`) is as quiet as before. `on-light` reads on amber, sky and both whites; the switch on light is clear. Unreachable and not connected step back to grey as the spec says, and no last known light is shown as light.

Findings, the most important first. 1, 2 and 4 are shared parts (`shared-ui.jsx`, `shared-house.jsx`) and show in house-view and rooms too.

1. `dc-room-rest-night`, `dc-room-pulled-night`, `dc-room-on`, `dc-room-fahrenheit-night`, `dc-room-rest-night-tablet`, `dc-room-colour-night` (text over a busy ground): the edges between the bands of the head run through the words. With three lights the first edge cuts "Living room" inside "room" and the summary inside "19.5°"; with four (`dc-room-colour-night`) one edge cuts the name and the next the summary. The name of the room is the headline of the panel and stands on two colours. Fix in `TH.light` and `PanelHead light`, no new token: words stand on one light. Either the first band is as wide as the name and the summary need plus `space-4` and the other bands share the rest, or the bands stand after the words. Write the rule in foundation section 8.
2. `dc-room-hall-night`, `dc-room-on`, `dc-room-rest-night`, `dc-room-pulled-night`, all in the light theme (surface without an edge): a white light on `surface` has no visible end. The hall's head, all neutral white, reads as an untinted head on slightly dirtier paper; in the living room the middle band looks like a gap between two blocks. `LampTile` has an inset edge of `border` in `hairline` for exactly this; the head has none. Fix: the same edge under the band of `PanelHead light`, the full width.
3. `dc-room-colour-night`, `dc-room-rest-night-tablet` (one rich element; the same thing twice): pulled up and on a tablet the head shows the same lights, in the same order, as the tiles that start `space-4` under it. With four different lights the head is a strip of four colours over four tiles of the same four colours, and the panel is louder than the night house beside it. The head earns its tint at rest, where two tiles are in view; with all tiles in view it repeats them. This follows R-24.1 as written, so it is the owner's call (foundation 11.11); the option that keeps R-24 and is not drawn: the tint in the top zone only (the handle's zone of the sheet, the top padding of the side panel, which `Sheet light` and `SidePanel light` already have), the name and the summary on `surface` in `text`. It would also close findings 1 and 2. Asked of the designer: draw it as `dc-room-colour-night-b` next to the present one so the owner chooses from two renders, and delete the other after the choice.
4. `dc-room-offline-night` in the light theme, `rm-room-offline` (a mark that cannot be seen): the last light as a `LightDot` at `opacity-disabled` on a `fill` tile is a peach or white dot at 38% on grey; for the two whites it is not there. Foundation 11.10 let a stale lit dot lose its edge because "the words carry the state"; on a tile the words no longer name the light, the dot is its only carrier. Fix: the stale dot keeps its edge of `border` in `hairline-strong` at full opacity, the fill steps back; or the dot is dropped on grey tiles and section 7 says so.
5. `dc-lamp-plain-night-tablet` against `dc-room-pulled-night` (one lamp, two lights): "Kitchen spots" reports no temperature and its tile is warm white (R-23.5), but the dot in its brightness thumb is a paler, pinkish white. Fix in the sample data: the lamp's panel shows the light its tile shows.
6. Spec `05-device-control-spec.md` (three sentences, one board): section 2 says a list runs to the edge and its next row is cut; section 6 says "the first row, the second cut by the edge"; section 9 says the "Pick rooms" sheet at rest shows one whole row and "never cuts a row". `dc-vacuum-pick-night` and `dc-vacuum-picked` show one whole row with a divider under it. Fix: one sentence in all three places. In section 1 the table still says "else hollow" three times with a later line that corrects it, and the head of the file still lists what was "asked of the shared files" and has been delivered: write the present state.
7. `dc-room-rest-night` (a colour without a source): at rest the head has an amber band, the light of "Shelf light", which is not in the model and whose tile is under the edge; nothing amber is in view in the panel or in the house. Section 1 says lamps that are not in the model count, and by R-24 they should; say in section 1 that the order of the bands is the order of the tiles, so the eye finds the lamp when the sheet is pulled up (it is so on the boards), or leave it out of the head at rest. Low; a reason is enough.

For the owner, with the gallery:

- Finding 3: how loud the room's head may be. Look at `dc-room-colour-night` and `dc-room-rest-night-tablet` first.
- The lamp's own panel is not tinted (`dc-lamp-colour-night`): from an amber tile the user comes to a panel whose only amber is the thumb's dot and a swatch. The spec asks for the tint on rooms and zones only, and the quiet device panel is the better half of the design; said here so it is a choice and not an oversight.
- The round-2 points 1 and 2 (the word "Cancel" against R-11.5, the disabled "Stop" and "Dock", the room list in the mode) still wait for the owner.

Seen, no finding: a room with one lamp leaves half the row empty (`dc-room-hall-night`, twice); equal tiles keep one size. The switch in a tile keeps `size-touch` and leaves more than 100dp of the tile to open the lamp. The sheet at rest ends on one row of tiles, a whole block. `dc-room-empty` has one height and no handle. No capital labels, emoji, pills, badges, blends or glows came in with the change. The lamp tile's name in `type-label` beside row titles in `type-body` is house-view round 3, finding 4, a shared decision.

Template check: passes. A room's lamps as tiles in their own light is the strongest thing these boards have; the head needs the two fixes above before it is as good.

## Round 4 (owner change, second round)

Verdict: pass

Unit: device-control after the designer's fixes of round 3 (record: `05-device-control-spec.md`, status line and sections 1, 2, 6 and 9; foundation section 8, `LightBands`, `LightDot stale`, `PanelHead band="top"`). Rendered again in light and dark: the 10 `dc-*` boards the round-3 findings named or that are new (`dc-room-rest-night`, `-pulled-night`, `-colour-night`, `-colour-night-b`, `-on`, `-hall-night`, `-offline-night`, `-rest-night-tablet`, `dc-lamp-plain-night-tablet`, `dc-vacuum-pick-night`), `cp-light-states`, `cp-device-states` and, as a spot-check, `rm-room-content`, `rm-room-offline`, to `claude-design/preview/out/r4/`, none failed; `check.py` says "design folder: ok"; the unit has 43 boards with the variant. Looked at: 9 `dc-*` renders, `cp-light-states` and `rm-room-content`, at least one per finding. The other boards have no finding from round 3 and were not looked at again. This is a record, not an approval.

Round 3 had 7 findings; 6 are fixed and 1 is drawn as the variant it asked for. Nothing blocks.

1. Band edges through the name and the summary: fixed. The first band is as wide as the words, the others share the rest (`dc-room-rest-night`, `-colour-night`, the tablet; `rm-room-content` too).
2. A white head without an end in the light theme: fixed. A `hairline` ends the head (`dc-room-hall-night` in the light theme now reads as a tinted head).
3. The head repeats the tiles: the variant is drawn. `dc-room-colour-night-b` has the lights as equal bands in the handle's zone only, the name and the summary on `surface` in their own ink. It reads in both themes, the handle is clear on the bands, and the panel under it is as quiet as an untinted one. The choice is the owner's; one of the two boards and its code go after it (section 1 says so).
4. The last light that could not be seen: fixed. `LightDot stale` keeps its edge in `hairline-strong`; on `dc-room-offline-night` in the light theme both whites are marks now.
5. "Kitchen spots" in two lights: fixed, warm white in the thumb of `dc-lamp-plain-night-tablet`.
6. Three sentences about the "Pick rooms" sheet, "hollow" in the table: fixed. Section 6 says one whole row, the sentences "cut by the edge" and "never cuts a row" are gone, the table says "the flat off dot". Checked in the text, not by a render.
7. The amber band without a source at rest: taken from the designer's record (worked in, section 1); `dc-room-rest-night` still shows the band, last and narrow, in the order of the tiles. A reason was enough.

Seen new, for the owner's choice between the two heads: in the present look (`dc-room-colour-night`) the first lamp's light now fills the head as far as the words run, about two thirds of it, and the other lights are narrow bands at the end. The head is calmer than the four equal stripes of round 3 and says less about the room: it is mostly the first lamp. In `-b` every light has the same share and no word stands on light. My recommendation is `-b`: it keeps R-24, it is the quieter chrome beside the house, and it needs neither the rule for the first band nor `on-light` ink in the head. It would apply to `hv-room-*`, `hv-zone-*` and the head of `rm-room-*` as well; the lamp tiles and the entries of the home panel are not touched by the choice.

For the owner, unchanged: the round-2 points 1 and 2 ("Cancel" against R-11.5, the disabled "Stop" and "Dock", the room list in the mode), and the plain head of a lamp's own panel (round 3).

Template check: passes.
