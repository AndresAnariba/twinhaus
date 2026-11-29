# heating: brief

Product decisions taken from the approved spec (`delivery/Phase_1_Spec/heating_Approved.md`,
`openspec/specs/heating/spec.md`). The look is in `07-heating-spec.md`.

## What it is for

Menu > Heating: every radiator with its measured and target temperature, grouped by room, and
per room a large round dial for the target with "Boost" in its centre, the active mode above
and the measured temperature below, like the radiator app. For everyone who uses the app.

## Decided in the spec

| Decision | Requirement |
|---|---|
| A list of radiators grouped by room; picking a room shows its dial | R-2, R-3 |
| The dial sets the target at once and Home Assistant confirms it; a failed command goes back with a short message | R-4 |
| "Boost" in the centre of the dial; hidden where the radiators have none; shown as active while it runs; a second tap stops it; the app sets no duration | R-5, R-9 |
| Temperatures in the unit chosen in Settings | R-6 |
| Not connected: last known states, greyed, the banner, controls disabled | R-7 |
| Several radiators of a room act together; the dial shows their common target, the list each one's measured temperature | R-8 |
| Range and step are what Home Assistant reports | R-10 |
| A manual change holds until the schedule's next change; the mode says "Manually" until then | R-11 |
| No radiator linked: a short message and a way to "Devices and model" | R-12 |
| An unavailable radiator says "Unreachable"; dial and Boost disabled | R-13 |
| Radiators not in the model yet are listed in their room and marked | R-14 |
| A small heating mark while Home Assistant reports heating | R-15 |
| During the holiday pause the mode is "Holiday until <return date>" | R-16 |
| Only a page: the model is not moved | R-17 |

## Decided in the design

- "Heating" stands fourth in the menu, after Zones (drawn by house-view).
- Two pages on a phone (the list, a room's dial); side by side on a tablet, as Rooms.
- The heating mark is the light dot in `heat`, in the row and in the dial's thumb.
- The target figure shares the centre of the dial with "Boost".
- Decided by the orchestrator (owner delegated): minus and plus under the ends of the ring,
  a mark on the ring for the measured temperature, a running "Boost" shown as a ring.

## Out of scope

Heating schedules and the holiday pause (automations), "All radiators off" (quick-actions),
the radiator in the room panel and at device level (device-control), the radiator in the 3D
house (house-view).

## Open

`07-heating-spec.md`, section 7: the token `size-dial`, different targets in one room, a
running boost in the list.
