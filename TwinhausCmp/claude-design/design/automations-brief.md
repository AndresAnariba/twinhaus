# automations: brief

Product decisions taken from the approved spec (`delivery/Phase_1_Spec/automations_Approved.md`,
`openspec/specs/automations/spec.md`). The look is in `15-automations-spec.md`.

## What it is for

Menu > Automations, "where we manage automations": make them from templates filled in with
rooms and times or from a blank "when... then...", change them, switch them off, delete them.
The app keeps each one and publishes it to Home Assistant, which runs it. The owner's words on
heating: "a line in a chart where the y axis is the temperature, and the x axis the 24hrs of
the day", changed by hand and added "to some selected days".

## Decided in the spec

| Decision | Requirement |
|---|---|
| Every automation made in the app is listed, also cleaning schedules made on the Vacuum page | R-1 |
| Templates: heating schedule, lighting schedule, presence simulation, timer, cleaning schedule; plus a blank one; zones wherever rooms are picked | R-2 |
| The app owns the definition, Home Assistant runs it | R-3 |
| A heating schedule is a line in a chart, changed in half hours and in the radiators' steps, added to chosen days, in the units of Settings | R-5 |
| One schedule per radiator for all 7 days; many radiators can share one; a new one starts with one line for every day | R-4, R-6 |
| Holiday: a switch with a return date after today and one temperature (16 °C offered); heating schedules pause, the rest keeps running; they resume on the date or when switched off | R-7, R-8 |
| Presence simulation: picked rooms, random times, only when dark, started and stopped by the user or by an end date, one at a time | R-9 |
| Lighting schedule: rooms or zones, days, on and off. Timer: off in N minutes, gone after it ran. Cleaning schedule: the vacuum's | R-10, R-11, R-12 |
| Change and delete ("Delete <name>?"); a failed publish keeps the previous version | R-13, R-14 |
| Not connected: view only | R-15 |
| Blank: when a time on days, sunrise, sunset or a device change; then a device action or a scene | R-16 |
| A switch per automation; "changed in Home Assistant" with publish again; a required name with a default; a device no longer linked is skipped | R-17 to R-20 |

## Decided in the design

- The list is a page of rows: the holiday switch first and apart, then every automation by
  name with one line of what it does and its switch.
- The heating schedule's line is drawn as levels: thick where the temperature holds, thin
  where it steps, in the colour of heat. One change is picked and has the thumb; dragging it
  up and down sets the temperature, sideways the time. Minus, plus and a time button do the
  same exactly.
- A schedule has one or more lines, named by their days; a tap on a day moves it to the line
  on show, so all 7 days are always covered.
- The chart shows a window around the schedule (its lowest to its highest level plus a
  margin, at least 10° tall), not the radiators' whole range, so the line reads and a step is
  easy to hit.
- The radiators of a heating schedule are a page behind its first row; the name is the last
  row, as on every form.
- Every other template is one short form: rows, day tiles, one sentence that says what it
  will do, one button. A form whose automation runs says so in its first line.
- The blank "when... then..." is called "Your own" in the app.

## Out of scope

Coming home and leaving home, the Heating page, the Vacuum page and its schedule form,
automations made by the assistant, deleting all app data, room panels that list automations.

## Open

`15-automations-spec.md`, section 11: the missing chart height, levels and one thumb, the
presence switch, the holiday switch, the spec gaps, the tablet;
section 9: the shared changes.
