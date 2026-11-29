Verdict: pass

The first line is the verdict of the newest round: "Owner update (hourly forecast), round 1", at the end of this file. Round 2 was `pass`, round 3 was `fix`, round 4 was `pass`; all are kept below as the record.

Unit: house-view, round 2 (2026-11-29), replaces round 1. All 24 `hv-*` boards rendered again in light and dark (48 renders, scale 1); `check.py` passes. Looked at again: every board a round-1 finding named (room, device, `hv-loading-reveal`, `hv-error-shown-tablet`), 14 renders; the home, loading-plan, error-phone and menu boards have no change in their source and were judged in round 1. `harness/verify.conf` does not exist (only `verify.conf.example`); the render command of the dispatch was used. This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 had 11 findings. 9 are fixed, 2 stay with a written reason, and both reasons hold. Nothing blocks; three points go to the owner with the gallery.

For the owner, the most important first:

1. Spec section 1 and decision 11.5 (round-1 finding 5), `hv-room-*`, `hv-device-*`: the reset button now shows at room and device level only while the camera was moved by hand, as at home level. The two neighbours with one result are gone and a level at rest has one drawn way out (close). But this narrows the approved requirement: R-7 says the app offers a reset-camera button that goes "Back to home", and R-7.2 and R-7.3 do not make it depend on a moved camera. The designer marks it "for the owner to confirm"; it is a decision about behaviour, not about looks, and only the owner can take it. If the owner wants the button always there at room and device level, the round-1 finding returns on the wide layout.
2. `house-view/hv-home-zoomed` is the only board that draws the reset button, and it claims R-7.2 and R-7.3. No board shows it at room or device level, on the wide layout, where it stands 8dp from the panel on the line of the close button. Not a defect of a drawn board; if decision 11.5 is confirmed, one board `hv-room-moved-tablet` would give the visual check a reference for that state.
3. `house-view/hv-room-rest`, `-night`, `hv-room-portrait-tablet`: the third row is now cut by the edge, as asked, and the system's navigation handle lies in that row, 36dp right of "Uplight". A longer device name runs under the handle. It is the system's bar over edge-to-edge content and reads as that; worth one look on the phone.

Round-1 findings, state:

1. `hv-device-rest-tablet`, empty full-height panel: fixed (`SidePanel fit`; the change of height between levels is in section 8).
2. Panel at rest ends cleanly: fixed on `hv-room-rest`, `-night`, `hv-room-portrait-tablet` (third row cut). Kept on `hv-room-landscape` with a reason (section 3): at 412 high four rows end 2dp above the edge, and the divider under the last row says the list goes on. The reason holds: it is this height's coincidence, and the rule "a list that ends has no divider under its last row" is written down.
3. A ready house waits for the drawing: fixed in section 6 (step 4 starts the moment `ready` comes; the longest addition is written: `dur-panel` during step 1, `dur-camera` after it, nothing within step 0).
4. `hv-loading-reveal` borrowed `opacity-stale`: fixed (lines in `on-canvas-secondary`, no lit room, model at a raw 0.5 listed in section 10 with its reason).
5. Reset beside close: changed by a decision, see point 1 above.
6. `hv-device-rest`, "Off" twice: fixed (no value on a disabled slider; said in section 4).
7. `hv-error-shown-tablet`, widow: fixed (one line, `panel-width` to `content-max`).
8. Room boards do not say which room is open: fixed as far as a crop can (`VIEW.room` moved; the living room fills the free area, the bed is cut by the corner; section 3 says the viewer sets the room apart).
9. `hv-room-portrait-tablet`, three right edges: fixed (the sheet is `content-max` plus twice `space-6`, centred, mic on its edge, ground beside it).
10. Status bar on the model at device level: fixed in the spec (section 1: the ink follows the house, the fallback is the viewer's top padding).
11. Radiator target in `type-title` 500: kept with a reason (open point 11.8, for `heating` and `device-control`). The reason holds: it is the foundation's token and their content.

Checked, no finding: no gradients, glows, capital labels, emoji, pills or badges; one icon set at one stroke; spacing on the 4 scale; sentence case, no trailing periods, no exclamation marks; touch targets of 48dp or more; the only colour is the state of the home; the error snackbar follows the house in all four combinations; the weather stands on the ground and leaves when the model comes under it; raw values are listed in section 10.

Template check: passes, and best in the loading animation: the plan of the user's own home drawn in ink where the model will stand, then replaced by it, cannot belong to another app and needs no asset. The mixed combinations (white sheet under the night house) wait for the owner's choice in the foundation (11.6) and were not judged here.

## Round 3 (owner change)

Verdict: fix

Unit: house-view after the spec update "home panel" (2026-11-29; R-15 to R-20, R-11.4; notes `delivery/Phase_1_Spec/notes/home-panel-update.md`). All 32 `hv-*` boards and `components/cp-light-states`, `cp-buttons-states` rendered in light and dark (scale 1, none failed, to `claude-design/preview/out/r3/`); `check.py` says "design folder: ok". Looked at: every board the change touched (home 9, zone 4, room 7) in the theme of its house and, where a light surface is on it, in the other theme too; one or two renders of each untouched group (device, loading, error, menu), which were judged in rounds 1 and 2 and show nothing new. Spot-check of `rooms`: `rm-room-content`, `-tablet`, `rm-room-offline`, `rm-room-scrolled`. The round-2 points for the owner stay open as written above. This is a record, not an approval.

What works: by day with every lamp off the home panel is as quiet as before, two greys and one type size per group (`hv-home-pulled`, `hv-home-rest-tablet`). A room's entry is a name and one switch, nothing else. The scene swatch reads at a glance and the tile kept its size. The light is flat and matt everywhere: no blend, no glow, one ink (`on-light`) on it, and that ink reads on every sample light in both themes. The lamp tiles and the room entries could not belong to another app: they show this home's lamps in their own light.

Findings, the most important first. 1, 2 and 6 are shared parts (`shared-ui.jsx`, `shared-house.jsx`); they show here and in device-control and rooms.

1. `hv-room-rest-night`, `hv-room-pulled`, `hv-room-rest-night-tablet`, `hv-room-landscape`, `hv-home-pulled-night`, `hv-home-rest-night-tablet`, `cp-light-states` (text over a busy ground): the edge between two bands runs through words. Bands have equal widths, so the edge falls where the count puts it: through "2 lights on, 19.5°, 2 speakers playing" in every tinted room head, and through "rooms" of the zone tile "Day rooms" (phone and tablet). A hard colour edge inside a word is the one place where "flat bands" looks like a rendering fault. Fix in `TH.light` and its callers, no new token: words stand on one light. Either the first band is as wide as the words need (the name's and the summary's width plus `space-4`, the tile's name plus `space-4`) and the other bands share the rest, or the bands take the end of the surface after the words. Write the rule in foundation section 8.
2. `hv-zone-rest-night`, `hv-zone-pulled-night`, `hv-zone-rest-night-tablet`, `hv-room-rest-night`, `hv-room-pulled`, all in the light theme (surface without an edge): a white light (`#FFF4E8`) on `surface` has no visible end. The head reads as half a head: a peach block that stops in the middle, and under it the band runs into the sheet without a line. `LampTile` and `Place` have an inset edge of `border` in `hairline` for this case; `PanelHead light` has none. Fix: the same edge under the band (`border` in `hairline`, the full width).
3. `hv-home-pulled`, `hv-home-rest-tablet`, `hv-home-pulled-night` (two things that look the same and do different things): a zone's tile and an action tile are the same `fill` tile of `size-tile` in the same two columns, eight dp apart in the list. "All lights off" acts at once; "Day rooms" opens a panel. A room's entry has its switch to say what it is; a zone's has nothing, and nothing says it opens. Fix: the zone's tile ends in the `chevron` icon in `text-tertiary` (`on-light` on light), as `Row trailing="chevron"` does, in the place the room's switch has.
4. `hv-home-pulled`, `-night`, tablets; `hv-zone-pulled-night` (hierarchy from weight): tile names stand in two roles on one sheet. `ActionTile`, `SceneTile` and `LampTile` use `type-label` (500), `Place` uses `type-body` (400), so the actions outweigh the rooms under them, and in a zone's panel "Floor lamp" (15, 500) is heavier and smaller than "Radiator" (17, 400) one row below, in one list of devices. `tokens.css` gives `label` to tiles and `body` to the title of a row. Fix: decide it once and write it down: `Place` is a tile (`type-label`) or a row (`type-body`, then section 2 calls it a row); `LampTile`'s name in `type-body` in `text` would give one size for every device name of a list. If it stays, the reason goes into section 2.
5. No board: the home panel while not connected, and a pressed `Place`. Section 2 says "not drawn here, the frame is `ly-home-offline-night`", but that frame is the old home sheet without places; grey entries with disabled switches are a state of the new component and the visual check has no reference for it. Fix: one board `hv-home-offline-night` (pulled up), and the pressed look in section 2 (`fill-pressed`, as `LampTile`).
6. `hv-zone-rest-night`, `hv-zone-pulled-night`, `hv-zone-rest-night-tablet` (data that contradicts itself): "Evening" has the ring of the scene applied last and its swatch is warm white and amber; no lamp of the zone is amber, the head and the tiles show warm white and neutral white. A user reads the ring and the head together and sees a scene that did not arrive. Fix in the sample data: the lamps show what "Evening" sets, or no tile has the ring.
7. `hv-room-pulled`, `hv-room-rest-night-tablet`, `hv-zone-pulled-night`, tablet (one wording): the speaker rows say "Playing, volume 30%"; device-control says "Playing, 30%" for the same shared `DeviceList` (its 11.7 names the difference). Fix: the sample summaries of `house-view.jsx` use the wording of `05-device-control-spec.md`, section 1.

For the owner, with the gallery:

- The tint is the loudest thing the app has had, and at night it stands beside the house (`hv-home-rest-night-tablet`, `hv-home-pulled-night`): the amber of "Night rooms" and "Bedroom" is stronger than any light in the model. The designer says so (11.13, foundation 11.11) and followed R-19.2; the look is honest and flat. Whether the house is still the one rich element is the owner's call. Look at these two boards first.
- R-19.3, spec gap 11.12: "Bathroom" has no lamp and has a switch that does nothing. Hidden or disabled is a decision the spec has to take before the build.
- 11.11: the pulled-up home sheet now covers the whole house on a phone with five rooms (`hv-home-pulled`). Scenes and the weather's hours are still to come into the same sheet. The order proposed there needs the owner's yes before weather and quick-actions redraw their boards.

Seen, no finding: a room or zone with one lamp leaves half the row empty (`hv-zone-pulled-night`, "Desk lamp"); equal things keep one size, which is the better rule. The sheet at rest ends on a whole block with empty card under it on the zone and room boards, as section 3 says. The close button on light (`on-light-fill`) and the handle on light read in both themes. The outline that sets a zone's rooms apart is a stand-in (11.10). No capital labels, emoji, pills, badges, blends or glows came in with the change; `TH.light` is written as a gradient with hard stops and renders flat.

Spot-check of rooms (not this unit): finding 1 shows on `rm-room-content` (the edge runs through "Living room", the page's headline) and the head there is a band of three colours across the whole screen top; finding 2 shows on `rm-room-content-tablet` less, because the page is `page`, not `surface`. `rm-room-offline` in the light theme: the stepped-back dot of the last light can hardly be seen on `fill` (device-control round 3, finding 4).

Template check: passes. The change added colour, and all of it is data of this home.

## Round 4 (owner change, second round)

Verdict: pass

Unit: house-view after the designer's fixes of round 3 (record: `02-house-view-spec.md`, 11.14; foundation section 8, `LightBands`). Rendered again in light and dark: the 12 `hv-*` boards the round-3 findings named or that are new (`hv-home-pulled`, `-night`, `hv-home-offline-night`, `hv-home-rest-tablet`, `-night-tablet`, `hv-zone-rest-night`, `-pulled-night`, `-rest-night-tablet`, `hv-room-rest-night`, `-pulled`, `-rest-night-tablet`, `-landscape`) and `cp-light-states`, `cp-device-states`, to `claude-design/preview/out/r4/`, none failed; `check.py` says "design folder: ok"; the unit has 33 boards now. Looked at: 10 of these renders, at least one per finding. The other boards have no finding from round 3 and were not looked at again. This is a record, not an approval.

Round 3 had 7 findings; all 7 are fixed. Nothing blocks.

1. Band edges through words: fixed. The first band is as wide as the words, the others share the rest (`hv-room-rest-night`, `hv-zone-pulled-night`, "Day rooms" and "Living room" on `hv-home-pulled-night` and the tablet). No word stands on two lights on any board seen.
2. A white band without an end in the light theme: fixed. A `hairline` ends the tinted head (`hv-room-rest-night` and `hv-zone-pulled-night` in the light theme, `cp-light-states`).
3. Zone tile like an action tile: fixed. The zone's tile ends in the chevron, in `text-tertiary` on grey and `on-light` on light (`hv-home-pulled`, `-night`).
4. Two type roles for tile names: fixed by one rule. `Place` is a tile and its name is `label`; the reason for `LampTile` beside rows is written (tiles and rows are two forms). The reason holds.
5. No board for the home panel while not connected: fixed. `hv-home-offline-night` shows the banner, "Last known states", flat disabled actions, grey entries, switches disabled in their last position, no light shown as light; it reads in both themes.
6. "Evening" ring against the lamps: fixed. The swatch of "Evening" is the warm white and the neutral white the zone's lamps show.
7. "Playing, volume 30%": fixed, "Playing, 30%".

Seen new, no finding: because the first band follows the words, the band edges of the entries in the home list stand at different x ("Day rooms", "Living room"). It reads as what it is, a name on its light, and a fixed width would bring finding 1 back with a long name. On `hv-home-offline-night` a room's switch keeps its last position in the disabled look, the same rule as the lamp tiles.

For the owner, unchanged from round 3: how loud the tint may be beside the night house (`hv-home-rest-night-tablet`; 11.13); the switch of a room without a lamp (11.12); the order of the pulled-up home sheet across features (11.11). With device-control: the choice between `dc-room-colour-night` and `dc-room-colour-night-b` decides the head of `hv-room-*` and `hv-zone-*` too. The round-2 points (reset button, 11.5) stay open.

Template check: passes.

## Owner update (hourly forecast), round 1

Verdict: pass

Unit: house-view after the spec update of 2026-11-29 (R-11.5, R-21; notes `delivery/Phase_1_Spec/notes/owner-review-update.md`; design record `02-house-view-spec.md`, section 2b and point 15). Rendered in light and dark: the 10 `hv-home-*` boards, `hv-menu-open-tablet` and `hv-zone-rest-night-tablet` (to `claude-design/preview/out/ou1/`, none failed); `check.py` says "design folder: ok". Looked at: `hv-home-rest-night` (light), `hv-home-pulled` (light), `hv-home-rest-tablet` (light), `hv-home-rest-night-tablet` (dark), `hv-zone-rest-night-tablet` (dark), and the weather boards the tap opens (`wt-forecast-*`, judged in the weather review). The other boards have no change but the shared weather text and were judged before. This is a record, not an approval.

Nothing blocks.

- R-11.5: `hv-home-pulled` ends with the rooms; no weather page, no hours. The pulled-up sheet is shorter than the one the owner called "too much".
- R-21: the weather on the ground is the shared `Now` with the condition icon and one chevron in `on-canvas-secondary`; it reads over the day and the night house and says "this opens" with the app's own row sign, nothing louder. On the tablet the weather moved from the ground into the panel's head (`NowHead`), figure in `headline` under the size of "Home", its chevron in `text-tertiary` on the right edge with the zone tiles' and rows' chevrons below it. With a zone open the panel is the zone's and the weather is not there (`hv-zone-rest-night-tablet`), as R-16 asks.
- The old local `Weather` (figure, a `label` word, "Sunset at 16:24") is gone; house-view and weather now draw one weather text with one set of words.
- 11.11 is updated: the hours are out of the proposed order of the home sheet.

Seen, no finding: on `hv-home-rest-night-tablet` the head's summary ("3 lights on, heating in 4 rooms") and the weather's line share the summary's line and both fit; with a longer summary it wraps beside the weather (weather review, round 2 open note; weather's sample panel shows it). The touch target of the head's weather is the whole two-line block, at least `size-touch` high.

For the owner, unchanged: the points of rounds 2 to 4 above. With weather: its tablet boards still draw an older home panel than `hv-home-rest-tablet` (weather review, finding 2 of this round).

Template check: passes.
