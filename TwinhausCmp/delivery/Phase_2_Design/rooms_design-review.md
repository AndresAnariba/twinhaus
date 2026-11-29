Verdict: pass

Unit: rooms, round 2 (2026-11-29), replaces round 1. All 23 `rm-*` boards rendered again in light and dark (46 renders, scale 1) and looked at; the 21 ids of round 1 are unchanged, `rm-list-long` and `rm-room-long` are new. `check.py` reports "design folder: ok". This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 findings, as seen in the new renders:

1. Lit and "off" dots look alike (`rm-list-*`): local part fixed. A room whose lamps are off has no dot in the list, so a dot means light. Open for the shared pass: the `LightDot` ring. In the light theme "On, 80%, neutral white" (`rm-room-content`), "Unreachable" and "Off" (`rm-room-noarea`) still carry nearly the same ring, and the "Read" tile still shows two empty rings (spec section 8).
2. Applied scene tile hid its lights (`rm-room-content`, `rm-room-failed`, tablet, dark): fixed locally. "Evening" is `fill` with a `border-focus` ring in `text`; its dots read the same as on the other tiles in both themes. The final look belongs to the shared pass or scenes (section 8).
3. "Save name" at three heights (`rm-rename-*`): fixed. One message place of fixed height; the button stands at the same height on all seven boards and on the tablet.
4. Help line against the failure note (`rm-rename-failed`): fixed. The `Note` takes the help line's place; so does the `caution` note in `rm-rename-shared`.
5. Long names (`rm-room-offlineend`): fixed. `rm-list-long` cuts name and summary to one line with an ellipsis before the key plan; `rm-room-long` shows the name giving way to the banner.
6. Two empty statements in two voices (`rm-room-empty`): fixed. "Devices" `SectionTitle`, the sentence in `body` `text-secondary`, a compact secondary button; no `title` role on the page.
7. Two back arrows (`rm-rename-typed-tablet`): fixed. The form's pane closes with the `close` icon at its end; the list keeps the only back arrow.
8. The page did not name the room (`rm-rename-*`): fixed. "Rename Living room", "Rename Upstairs".
9. Device panel on the empty page (`rm-room-device-tablet`): fixed. The panel stands inside the room's pane, its right edge on the column's edge.
10. Mixed trailing periods: fixed. No period on a single sentence under a row or a field, in every board.
11. One word alone on a line (`rm-room-offlineend`): fixed. The reason fits one line.
12. Open room drawn as a pressed row (tablet): fixed locally. A rounded `fill` band inside the gutter, no chevron, no hairline around it. `Row state="selected"` in the shared file is asked for in section 8.

No new findings.

For the shared pass (not a reason for fix here):
- `LightDot`: a ring that tells a near-white light from the hollow dot on `page` and on `fill`, light theme.
- The applied look of a scene tile, one rule for rooms, scenes and zones.
- `Row state="selected"` and a one-line `Row title` with an ellipsis; rooms carries local stand-ins for both.
- `rm-room-long`: in the compact `AppBar` the ellipsis of the name ends about `space-1` before the banner; `space-2` between the two would let it breathe.

For the owner, not findings:
- The key plan (section 9.2) stays the best thing in this unit. If the five filled shapes feel louder than the names in the gallery, `text-secondary` for the fill is the quieter choice.
- `rm-room-device-tablet`: the panel now covers the end of the room's name while it is open; the scrim makes that read as intended.
- With a one-line help text the fixed message place leaves more air above "Save name" than under the field label; that is the price of a button that does not move.
- Section 4 says the keyboard is open; no rename board draws it.
- The list beside the room on a tablet (section 9.3) departs from the foundation's one centred column; it works in the renders.
