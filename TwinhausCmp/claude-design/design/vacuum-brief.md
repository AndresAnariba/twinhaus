# vacuum: brief

Product decisions taken from the approved spec (`delivery/Phase_1_Spec/vacuum_Approved.md`,
`openspec/specs/vacuum/spec.md`). The look is in `09-vacuum-spec.md`.

## What it is for

Menu > Vacuum: the robot vacuum over the 3D house. Tap the rooms it should clean, start,
stop or send it to its dock, choose mode, suction and water, and keep cleaning schedules that
Home Assistant runs. The owner's words: "Maybe like the vacuum app, pick rooms and start
stop." For everyone with a robot vacuum in Home Assistant.

## Decided in the spec

| Decision | Requirement |
|---|---|
| The page shows the 3D house; rooms are picked by tapping them and are highlighted; a second tap unpicks | R-2 |
| Mode, suction and water only where the robot has them, with its own names; water only while the mode mops | R-3, R-4, R-5 |
| Start, Stop and Dock; no pause; Start without a room cleans the whole home | R-6, R-7, R-8 |
| A change shows at once and is then confirmed; a failed command goes back with a short message | R-9, R-10 |
| Not connected: last known state, greyed, everything disabled, no new schedule | R-11 |
| A cleaning schedule is rooms, days and a time; no day cannot be saved; no room is the whole home | R-12 |
| Schedules are published to Home Assistant and listed in Automations; a failed publish saves nothing | R-13, R-14 |
| Several robots: one at a time, the first linked one first; none: a note and a way to "Devices and model" | R-15, R-16 |
| A robot that cannot clean single rooms: no room picking, a short note, Start cleans the whole home | R-17 |
| State and battery, cleaned area and time when reported | R-18 |
| Picked rooms and the choices are kept | R-19 |
| Every schedule is listed with edit, delete (asks first) and a switch | R-20 |

## Decided in the design

- The page is a house screen: the whole house with the robot's panel over it, back top left.
- The head's line says what Start will clean; the picked rooms are marked in `clean`.
- "Start" leads the line of buttons; "Stop" and "Dock" are disabled when they would do nothing.
- Every room is also a choice row in the panel, the second way to pick.
- Several robots: "Other robots" in the head opens a list with each robot's state.
- A schedule is a page: the time as the large figure, seven day tiles, the rooms as choice
  rows, one sentence that says what it will do, "Save schedule"; delete is on that page.

## Out of scope

The "cleaning schedule" template (automations), "Vacuum to dock" (quick-actions), the robot
in the room panel and at device level (device-control), mapping the robot's segments to
areas (done in Home Assistant).

## Open

`09-vacuum-spec.md`, section 8: the word on "Start", when the buttons work, how a long panel
scrolls, "Other robots" or a segmented switcher, the schedule as a page, schedules while not
connected and with several robots; section 7: the time picker and the shared changes.
