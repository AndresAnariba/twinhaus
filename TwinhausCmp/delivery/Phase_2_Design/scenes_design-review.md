Verdict: pass

The first line is the verdict of the newest round: round 3, at the end of this file. Round 2 (`fix`) is kept below as the record.

Unit: scenes (`sc-*`, 39 boards, `claude-design/design/scenes.jsx`, `14-scenes-spec.md`), with the shared lamp colours. Round 2, 2026-11-29; it replaces round 1.
All 39 scene boards rendered in the light and the dark theme (78 renders, none failed), plus `cp-light-states`, `dc-room-colour-night`, `rm-room-content`, `zn-zone-rest` and `zn-zone-rest-night` in both themes, and `dc-room-colour-night` and `sc-home-pulled-night` again at scale 3 to look at the gradients up close. `check.py` and `check.py --contrast`: ok.
The tones were also worked out in Python with the same OKLCH steps as `light.js` and the `light-*` tokens, for 14 lights (the picker's hues, the sample lights, the whites), to measure `on-light` on them.

## Round 1 findings

All 13 are fixed:

1. Fixed. The pulled-up sheet has one height on every board (spec 6.4). The floating button is never cut, and the zone editor keeps its head and the way back.
2. Fixed. `sc-editor-offline-night`: "Not connected" is under the back button and the sheet's edge is below it.
3. Fixed. `sc-room-partial-night`: the snackbar and the mic sit on the sheet's edge under the menu button and do not touch it.
4. Fixed. On the lamp and radiator level the only way out is close; there is no floating button (spec 6.2).
5. Fixed. A radiator "Left as it is" ends in the chevron.
6. Fixed. `sc-editor-leave`: "Discard" is the `Dialog`'s danger button, as on `zn-pick-leave`.
7. Fixed. `sc-editor-zone-night`: "Hall" follows the head as closely as the tiles do on `sc-editor-pulled-night`.
8. Fixed. `sc-add-offline`: the `Reason` has its `hairline`.
9. Fixed. `sc-name-typing`: there is `space-4` between "Save scene" and the keyboard.
10. Fixed. The scene grid starts at the same y under a plain head and under a head in light (`sc-room-rest`, `-rest-night`, `-offline-night`).
11. Fixed. The orchestrator decided it (spec 10.4): at home level only a group without scenes has "Add scene". The three home boards are redrawn that way.
12. Fixed. The rule is in spec 6.2. `sc-editor-pins-night` shows two lamps on one spot as one pin. The thumb is the one outlined. The open gap is listed in 10.6.
13. Fixed. `sc-list-empty`: the body fits on one line and reads naturally.

## New findings (scenes)

1. `sc-room-pulled-night` and `sc-room-partial-night` (both themes), sign "hard edge between colour bands". When pulled up, the head's light starts about `space-4` below the sheet's edge, with a straight hard top edge. Above it is a strip of `surface` holding the handle. At rest (`sc-room-rest-night`) and on `dc-room-colour-night`, the light runs to the sheet's edge and the handle sits on it. So the same head changes shape when the sheet is pulled, and it gets the hard line the owner objected to. Fix: in `Pulled`, too, `PanelHead light` starts at the sheet's top edge (foundation section 8, "from the panel's top edge"). The handle stays `on-light` at `opacity-disabled` on the light.

## Shared lamp colours

What works: coloured lights are now rich. Blue, orange, violet and rose sit at C 0.14 to 0.17, against the pastel C of before. A tile goes from a bright top down into a deeper shade of the same hue, with no band inside it. The room head (`cp-light-states`, `rm-room-content`, `sc-room-rest-night`) fades from top to bottom and its corners are rounded (`radius-lg`). The swatches read as glossy discs (`light-gloss`, `light-rim`). Off tiles are a quiet grey. Swatches that are not connected step back. On every single tone, `on-light` measures 4.8:1 or more (worst: deep red, pink and violet at 4.8 to 4.9:1). Title, level and switch read on every tile in both themes.

2. `sc-home-pulled-night` "Guests", `sc-room-pulled-night` and `sc-add-content` "Sunset", `sc-list-content` "Sunset", sign "hard edge between colour bands", which is the owner's own complaint. `TH.light` puts the top stops of four lights at 0, 23, 47 and 70% of a diagonal, then the deep stop. On a `size-swatch` disc that leaves about 9dp between orange and violet, so it reads as a sharp diagonal line, clearly visible at scale 3. The handed-over reference describes a gentle radial gradient instead: light centre, deeper edge. Fix: `TH.swatch` spreads the lights over the whole disc, not 0 to 70% then deep. The deep tone comes in as the radial edge, together with `light-rim`, and `light-gloss` stays. Spec change in foundation section 8 (`TH.swatch`); no new token.
3. `dc-room-colour-night` (and any head or swatch where complementary lights are next to each other), sign "muddy middle", and text on colour. The gradient blends lights in sRGB. Between amber and blue the head goes through an olive grey (seen at scale 3, lower right of the head), which is neither light. Measured with the tokens: the sRGB midpoint of the deep tones gives `on-light` 4.3:1 for amber with blue, and 4.2:1 for red with teal. The summary line sits over the deep half. Foundation section 8 and `tokens.css` say 4.5:1 or more everywhere, and that holds only on the stops. Fix: `TH.light` adds stops between lights, worked out in OKLCH the way `TH.tone` does, with L kept at `light-deep-l-min` or above at the bottom and `light-top-l-min` or above at the top. No new token.
4. `sc-editor-unsaved` (light theme), `sc-add-content` "Bright", `sc-home-pulled-night` "Tidy up" and "Morning", and the pale streak in the heads of `rm-room-content` and `dc-room-colour-night`, sign "pastel". White lights are still pastel. A neutral white (`#FFF4E8` in the sample data) gets a top of about `#FEE0BE` at L 0.92 (near white) and a deep of about `#C1A280` at C 0.06, which is khaki or greige rather than light. Whites are what most lamps show, so this is most of what the owner will see. The tokens behind it: `light-c-min` (0.06 does not give a white a warm body) and `light-top-l` (0.05 leaves a white near L 0.9). Coloured lights already stop at `light-top-l-min`, so a larger `light-top-l` and `light-c-min` move only whites, towards peach and amber, while contrast goes up. The designer proposes the values. Whether a neutral white may turn peach is the owner's call.
5. `zn-zone-rest-night` against `sc-home-pulled-night`, sign "equal things look different". The same scenes, "Guests" and "Movie night" of "Living area", show a peach-only swatch in zones and an orange and violet one in scenes. This is sample data (`zones.jsx` against `scenes.jsx`), but next to each other in the gallery it reads like two rules for one swatch. Fix: one sample list of the zone's scenes' lights, shared by both boards.

Noted, no fix asked: the deep floor (`light-deep-l-min` 0.66, needed for the dark `on-light` ink) means a warm light ends in ochre and gold, not the brown of the reference. That is the price of one dark ink on the light, and it holds. With the sheet pulled up, the model on `sc-editor-zone-night` shows only the empty ground; it is a stand-in (spec 6). `sc-home-offline-night` keeps "Add scene" at full strength because the spec says so (R-28.2).

## Round 3

Verdict: pass

Unit: the five open findings above and the new blend in `design/light.js` (foundation spec sections 8 and 10), 2026-11-29. Rendered in light and dark to `claude-design/preview/out/fin/`: `dc-room-colour-night` (scale 1 and 3), `cp-light-states`, `sc-list-content` (scale 3), `rm-room-content`, `zn-zone-rest-night`, `hv-room-rest-night`, and for the findings `sc-room-pulled-night`, `sc-room-partial-night`, `sc-home-pulled-night`, `sc-add-content`, `sc-editor-unsaved`. `check.py` and `check.py --contrast`: ok. A record, not an approval.

Open findings of round 2, as seen in the new renders:

1. Head light starting under the handle when pulled: fixed. On `sc-room-pulled-night` and `-partial-night` the light runs from the sheet's top edge, the handle sits on it in `on-light`; the head has the same shape at rest and pulled.
2. Diagonal line in the swatch: fixed. `TH.swatch` is radial from `LIT`: the first light in the middle, the last whole at `DISC` and to the edge, with `light-gloss` and `light-rim`. "Guests", "Sunset", "Evening" read as lit balls; no straight band crosses a disc at scale 1 or 3.
3. Muddy olive middle and 4.2 to 4.3:1 in the blend: fixed. The blend is worked out in OKLCH with 16 stops per pair; L never falls under the lower of the two lights, so `on-light` holds on every point (section 8: lowest 4.79:1). Between gold and blue on `dc-room-colour-night` (scale 3) there is no olive any more; amber to peach to gold blends the short way with no hue of its own.
4. Pastel whites: fixed. `light-top-l` 0.12 and `light-c-min` 0.11 make a white an apricot top and a honey deep: "Tidy up", "Morning", the "Dining pendant" tile on `sc-editor-unsaved` and the heads of `hv-room-rest-night` and `rm-room-content` read as warm light, not as greige or near-white. Whether a neutral white may turn apricot stays the owner's call (listed in round 2).
5. Two swatches for one scene: fixed. "Movie night" and "Guests" show the same lights on `zn-zone-rest-night` and `sc-home-pulled-night`.

The pale meeting between distant hues (the designer's deliberate cost), judged: it holds, no finding. Where two distant lights meet, each keeps its hue and gives up chroma towards the middle, with L lifted by `LIFT`. On a head (`dc-room-colour-night` gold to blue, `sc-room-pulled-night` gold to violet) this is a soft silver area about 25 to 30 dp wide under the close button, with no edge and spread over the whole way between the two lights. It reads as light, which is what two lamps of complementary colour do where they overlap; it is not the pastel the owner objected to, because it is one meeting, not the whole surface, and both lights stay at full strength on either side. The alternatives are worse: an sRGB mix gives the olive of round 2, a hue walk gives a hue no lamp has. The cost to show the owner: on a 40 dp swatch whose gold ring meets violet (`sc-list-content` "Evening", "Sunset"), the gold losing chroma reads as a thin khaki-grey ring at scale 3; at scale 1 it reads as shading of the ball. If the owner finds the meeting too pale, the levers are the raw values `LIFT` and `WIDTH` (section 10), not tokens.

Open notes, text only, no visual change (for the designer in the next change):
1. `tokens.css`, the comment on the light block: "L 0.66 against slate-800 is 5.3:1" is stale. It is true of a grey at L 0.66, but the floor the surface actually reaches is 4.79:1 (the deep tone of a rose light, section 8). Fix: say "lowest 4.79:1, the deep tone of a rose light", as section 8 does.
2. `00-foundation-spec.md`, section 8, the intro of "Light as a surface": "Flat and matt, never blended, never a glow" contradicts the `TH.light` row of the same section, which blends in OKLCH. Same in section 11, item 11: "the look stays flat (bands, no blend, no glow)". An implementer reads both. Fix: "matt, blended in OKLCH as `TH.light` says, never a glow".

Template check: passes. The light is the lamps' own, drawn as one rule on tiles, heads and swatches.
