# Spec notes: automations
OpenSpec-Change: automations
Spec (draft): openspec/changes/automations/specs/automations/spec.md
Spec (after approval): openspec/specs/automations/spec.md

## Summary
Menu > Automations, "where we manage automations": create automations from templates
(heating schedule, lighting schedule, presence simulation, timer, cleaning schedule) filled
in with rooms and times, or from a blank "when... then..."; change and delete them. The app
owns and keeps each definition and publishes it to Home Assistant, which runs it. Heating
schedules are a line in a chart (temperature over the 24 hours) set for selected days, one
per radiator covering all 7 days, shareable by many radiators. The holiday "Pause schedule"
switch with a return date holds all radiators at one holiday temperature (16 °C offered).
Presence simulation is started and stopped by the user or ends at an end date. For everyone
who uses the app with Home Assistant.
Requirements: 20   Scenarios: 83   openspec validate: PASS

## Notes
- notes/automations.md (owner delegated; handed over from notes/_app.md and the wiki; Answers 2026-11-29: OQ-1 to OQ-22 decided by the orchestrator)
- notes/_app.md (Said 2026-11-28; Answers OQ-10, OQ-18, OQ-30, OQ-31, OQ-32, heating schedules, holiday)
- ../../../wiki/concepts/app-design.md (Automations, "Can Home Assistant do this?", limits)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Automations list | All automations made in the app with a switch each, the holiday switch, "Delete <name>?", "changed in Home Assistant" (R-1, R-7, R-13, R-17, R-18) | not named | empty (offer to create) / content / not connected (R-15) |
| Create automation | Templates and blank "when... then..." (R-2) | not named | content |
| Heating schedule editor | Line in a chart, days, radiators (R-5, R-6) | not named | content / publish failed (R-14) |
| Holiday switch | Return date and holiday temperature (R-7, R-8) | not named | off / on with return date |
| Presence simulation | Start, stop, end date (R-9) | not named | not running / running |
| Lighting schedule, timer, cleaning schedule, blank editors | Fill in rooms or zones, times and a name (R-10 to R-12, R-16, R-19) | not named | content / publish failed (R-14) |

## Data and integrations mentioned in the notes
- Automation: owned by the app and kept on the phone; published to Home Assistant as an
  automation (an interface of Home Assistant that is not documented: test per version).
- Heating schedule: lines of temperature over 24 hours, each added to selected days, all 7
  days covered; the radiators that use it (one schedule per radiator).
- Holiday: on/off, a return date, one holiday temperature for all radiators.
- Presence simulation: running or not, an optional end date; Home Assistant has no ready
  switch, it is written as automations (wiki: "with random times").
- Cleaning schedule: rooms, days, a time; shared with the Vacuum page.
- Temperatures and times follow Settings > Units (settings R-12, R-14).

## Out of scope
- Coming home and leaving home automations: "not now".
- The Heating page (feature `heating`; "schedules stay in Automations") and the Vacuum page
  (feature `vacuum`).
- Creating automations through the assistant and its "ask first" rule (feature `assistant`).
- Deleting all app data and removing automations in Home Assistant then (feature `settings`, R-18, R-19).
- Room panels listing the automations that use the room, as in the lamp app: not in the first version (OQ-22).
- Brand-specific holiday modes of heating integrations (the holiday pause is an automation).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Decided by the orchestrator (owner delegated): Rooms or zones, days, a time to switch on and a time to switch off (R-10).
- OQ-2 [resolved]: Decided by the orchestrator (owner delegated): A one-off "off in N minutes" for chosen lamps, speakers or radiators, removed after it has run (R-11).
- OQ-3 [resolved]: Decided by the orchestrator (owner delegated): When = a time on chosen days, sunrise or sunset, or a device changing state; then = any device action the app offers or applying a scene (R-16).
- OQ-4 [resolved]: Decided by the orchestrator (owner delegated): The user picks rooms; their lamps go on and off at random times only when it is dark; lamps not selected stay as they are; on stop the lamps it switched on go off (R-9.5 to R-9.9).
- OQ-5 [resolved]: Decided by the orchestrator (owner delegated): No, one at a time (R-9.10).
- OQ-6 [resolved]: Decided by the orchestrator (owner delegated): Heating schedules only; lighting, cleaning and presence simulation keep running (R-8.4).
- OQ-7 [resolved]: Decided by the orchestrator (owner delegated): At the start of the return date, or at once when the user switches the holiday switch off earlier (R-8.3, R-8.5).
- OQ-8 [resolved]: Decided by the orchestrator (owner delegated): A date after today; otherwise "Pick a date after today" (R-7.3).
- OQ-9 [resolved]: Decided by the orchestrator (owner delegated): Within what the radiators accept, in the same steps as the radiator controls (R-7.4).
- OQ-10 [resolved]: Decided by the orchestrator (owner delegated): A new schedule starts with one line for all 7 days; a radiator without a schedule keeps its manual temperature (R-6.5, R-6.6).
- OQ-11 [resolved]: Decided by the orchestrator (owner delegated): The app says so and moves it to the new schedule (one per radiator) (R-6.7).
- OQ-12 [resolved]: Decided by the orchestrator (owner delegated): 30-minute steps on the x axis and the radiator controls' temperature steps on the y axis; the designer decides how the line is dragged (R-5.7, R-5.8).
- OQ-13 [resolved]: Decided by the orchestrator (owner delegated): Yes, "Delete <name>?" with Delete / Cancel, then it is removed in the app and in Home Assistant (R-13.3 to R-13.5).
- OQ-14 [resolved]: Decided by the orchestrator (owner delegated): Yes, a switch per automation in the list (R-17).
- OQ-15 [resolved]: Decided by the orchestrator (owner delegated): Yes, any zone including "Whole home" (R-2.4).
- OQ-16 [resolved]: Decided by the orchestrator (owner delegated): "Couldn't save the automation in Home Assistant"; the previous version stays in the app and in Home Assistant (R-14.2, R-14.3).
- OQ-17 [resolved]: Decided by the orchestrator (owner delegated): View only; creating, changing, deleting and the holiday and presence switches are disabled until it reconnects, like device controls (R-15.2 to R-15.4).
- OQ-18 [resolved]: Decided by the orchestrator (owner delegated): The app's copy wins; the app marks it "changed in Home Assistant" and offers to publish its version again (R-18).
- OQ-19 [resolved]: Decided by the orchestrator (owner delegated): Yes, required, defaulting to the template and its rooms ("Heating schedule: Room A"), editable (R-19).
- OQ-20 [resolved]: Decided by the orchestrator (owner delegated): It stays, shows the device as "not linked" and skips it (R-20).
- OQ-21 [resolved]: Decided by the orchestrator (owner delegated): Yes, it is the same schedule in both places (R-12.3, R-12.4).
- OQ-22 [resolved]: Decided by the orchestrator (owner delegated): No, not in the first version (Out of scope).
