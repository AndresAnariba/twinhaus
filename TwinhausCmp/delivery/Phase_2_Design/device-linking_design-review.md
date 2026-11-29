Verdict: pass

Unit: device-linking, round 2 (2026-11-29), replaces round 1. All 34 `dl-*` boards rendered again in light and dark (68 renders, scale 1) and looked at. Three ids changed before approval: `dl-device-lamp-night-tablet`, `dl-device-vacuum-night`, `dl-pick-empty-night`. `check.py` reports "design folder: ok". This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 findings, as seen in the new renders:

1. No mark for "this device" (`dl-device-*`, `dl-pick-*`, `dl-notlinked-offer`): fixed. One ring in ink that follows the house stands around the device on every step, by day and at night, phone and tablet; the cameras now have the device in view (the lamp with several bulbs is the bedroom's floor lamp, the uplight stands in the plant pot).
2. Loud banner (`dl-banner-shown`, `-night`): fixed. A quiet bar as wide as its words, `surface` with a `hairline` edge and `shadow-1`, the text in `text-secondary` and "Link them" in `text`; the house and the microphone lead again.
3. Marker that reads as the robot vacuum (`dl-place-placed`, `-night`): fixed. An ink disc with a centre in the ground's colour, clearly not an object of the house in either render; the touch target and the point it marks are stated in spec section 9.
4. The asked room not shown (`dl-area-pick`, `dl-place-*`): fixed. Both are drawn at the room's camera, the hall and the office in the middle of the free area.
5. Group names in two looks (`dl-done-content`, `dl-pick-content`, `dl-device-*`): fixed. `SectionTitle` for every group name and for the candidate's origin; the head's summary and the first group no longer run together.
6. Two answers to a name that can't be changed (`dl-linked-limited`): fixed. No field; the name is the headline and the reason stands under it in `type-caption`, as on `dl-room-noarea`. The designer's deviation (headline instead of a row) is accepted: it keeps the name once on the page.
7. Entity ids as the second line (`dl-model-content`, `-scrolled`): fixed. "In the model: <name>" on linked devices; the entity stands on the device's page only. The choice stays with the owner (13.2).
8. Status bar over a zoomed model: not fixable in this unit, and correctly not invented. Spec 13.10 records it as an open point for the foundation. Still seen: `dl-area-pick` (the clock on a radiator, the back button on the bed), `dl-device-lamp-night`, `dl-device-lamp-night-tablet`.
9. Words: fixed. "No area" everywhere; "Set when the model was built".
10. The radiator's note (`dl-device-radiator`): fixed. "A radiator has nothing to flash or play. Check the name and the room.", standing with its row.
11. The name twice (`dl-linked-*`, `dl-room-content`, `dl-entity-content`): fixed. Compact pages over a name field; the headline stays where there is no field.
12. Night boards without `-night`: fixed. Three ids renamed, `dl-done-empty` drawn by day.

No new findings.

For the owner, not findings:
- Open for the foundation (13.10): at room and device level the status bar stands on the model with nothing behind it. It is weakest on `dl-area-pick`. A strip or a scrim is a decision for all features that zoom the model, not for this one.
- Whether the new-devices banner can be dismissed (13.3) and whether the device list shows the model's name or the entity (13.2) are yours to decide.
- The ring and the marker need new bridge calls in the viewer (13.7); on the boards they are stand-ins drawn over the render.
- The choice ring and the check differ in size (`dl-area-pick`, `dl-pick-content`): a shared matter, noted in the ha-connection review.
