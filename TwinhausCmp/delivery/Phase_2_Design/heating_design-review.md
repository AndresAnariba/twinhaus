Verdict: fix

Unit: heating, round 2 (2026-11-29), replaces round 1. All 16 `ht-*` boards rendered again in light and dark (32 renders, scale 1; `ht-dial-noboost` and `ht-dial-several` also at scale 3) and looked at; the 16 ids are unchanged. `check.py` reports 23 findings, all in the `vacuum` section that is drawn at the same time; none in heating. This file is a record, not an approval: the owner approves by looking at the gallery. This was the second and last round: the one open finding goes to the owner with the gallery, or to the designer as a small change.

Open finding (new, from the mark added after round 1):

1. `ht-dial-noboost`, `ht-dial-several`, `ht-dial-several-tablet` (both themes): the mark of the measured temperature is half hidden by the thumb. At 18.5° measured against 18.0° target, and at 20.5° against 20.0°, a sliver of the mark sticks out from behind the thumb's edge; at scale 3 it reads as a drawing error, not as a mark. This is not a corner case: a room that has reached its target, measured within about 1.5° of it, is the state the screen is in most of the day. Spec section 2 only says "the thumb covers the mark when the room is there". Fix: a mark whose place is closer to the target than half of `size-thumb` plus the mark's `border-focus` is not drawn (the thumb stands for it; the caption or the row still says the number), and it fades in `dur-state` when it comes clear of the thumb. Add the rule to section 2 and a line to section 5.

Round 1 findings, as seen in the new renders:

1. "Unreachable" hidden under a dead button (`ht-dial-unreachable`): fixed. The word stands in the figure's place in `body` `text-secondary`; the opening is empty.
2. "Boost" at two heights: fixed. The button is at the same height on every dial board that has one.
3. Groups not readable (`ht-list-*`, tablet): fixed. No hairline inside or under a group, `space-6` before the next room; three groups read as three.
4. The room does not lead its radiators: kept, with a reason that holds. After the grouping the room leads by position and by the space above it; the icon belongs to the shared `DeviceList` (section 6). Not a reason for fix.
5. Dial packed into the top half: fixed. The block stands in the middle of the height under the head, on the phone and in the tablet pane.
6. Figure off the axis: fixed. The digits are centred, the degree sign hangs.
7. Offline thumb: fixed as asked (`knob` and `hairline` at full opacity, no shadow, no heat dot). See the note for the owner below.
8. Selected band splits the group (tablet): kept, and the renders agree: with `space-6` between groups the band on the room alone reads as the row that was tapped.
9. Three-line row about 75 high with the target off the name's line: kept; it is the shared `DeviceRow detail`, asked for in section 6. Not a reason for fix.
10. Two axes in the tablet pane: fixed. The dial's pane is `panel-width`; the name and the ring keep the phone's distance.

The orchestrator's decisions, as drawn:
- Minus and plus under the ends of the ring: quiet, on the caption's line, the caption between them. They do not compete with the figure. Their disabled state at the end of the range is not drawn (section 7.9).
- The mark of the measured temperature: works where it is clear of the thumb (`ht-dial-content`, `ht-dial-manual`, `ht-dial-holiday`); the distance to the thumb is readable at a glance and it is the detail that makes this dial the app's own. Open: finding 1.
- A running "Boost" as a ring in `text` around the `fill` button: reads as "on" in both themes and is no longer the brightest block at night.

For the shared pass (not a reason for fix here):
- `DeviceRow detail`: the trailing value on the name's line and a height on the `space-1` grid.
- `DeviceList divider={false}` and `icon={false}`, `Button state="on"`, `Panes` on `TH`, token `size-dial` (section 6).

For the owner, not findings:
- `ht-dial-offline` in the dark theme: the thumb at full `knob` is the brightest thing on a dial that is switched off; in the light theme the same thumb is the quietest. It follows the fix asked for in round 1; if it reads as usable at night, `text-secondary` for the thumb while not connected is the quieter choice.
- The page's name now stands about 200 dp above the mode and the dial. That is the price of a dial within the thumb's reach; it reads as intended.
- `ht-dial-several`: two marks on the ring and nothing says which radiator each belongs to. The rows under the dial carry the numbers; the marks only show the spread.
- The mark crosses the filled part of the ring in `text-secondary` and shows mostly by its two ends outside the ring. It is quiet on purpose; look at `ht-dial-content` at full size and decide whether it is too quiet.
- Section 7.3: minus and plus and the mark add to R-10 and R-3.3 and are not in the approved spec yet.
