# Proposal

## Why

The user wants radiators and lights to follow schedules, the lights to simulate presence
while nobody is home, the heating to pause during a holiday and the robot vacuum to clean
on a schedule. Menu > Automations is "where we manage automations"; the app defines them
and Home Assistant runs them, because a phone is not a reliable place to run them.

## What Changes

- Menu > Automations lists the automations made in the app and lets the user create,
  change and delete them.
- Creating: templates (heating schedule, lighting schedule, presence simulation, timer,
  cleaning schedule) filled in with rooms and times, plus a blank "when... then..." for
  anything else.
- The app owns and keeps the definition of each automation; Home Assistant runs it. The
  app publishes it to Home Assistant as an automation.
- An automation is written once and used for several devices.
- Heating schedule: "a line in a chart where the y axis is the temperature, and the x axis
  the 24hrs of the day", set for selected days; one schedule per radiator covering all 7
  days; one schedule can be used by many radiators.
- Holiday "Pause schedule": a holiday switch with a return date; schedules pause, all
  radiators stay at one holiday temperature set with the switch (16 °C offered), then the
  schedules resume.
- Presence simulation with the lights: the user starts it and stops it, or it ends at an
  end date.
- Cleaning schedule: pick rooms, days and a time; also created from the Vacuum page and
  listed in Automations.
- Decided by the orchestrator (owner delegated): template contents, blank "when... then...", an on/off switch per automation, delete with confirmation, names, "changed in Home Assistant", devices no longer linked.
- Errors and offline follow the app's rules: a short message on failure, the "not
  connected" banner while Home Assistant is unreachable.

## Capabilities

### New Capabilities
- `automations`: creating, publishing and managing the app's automations, including
  heating schedules, the holiday pause, presence simulation and cleaning schedules.

### Modified Capabilities
- None.

## Impact

- Out of scope: coming home and leaving home automations ("not now"); the Heating page
  (feature `heating`); the Vacuum page itself (feature `vacuum`); creating automations
  through the assistant (feature `assistant`); deleting all app data (feature `settings`).
- Uses an interface of Home Assistant that is not documented (app-design.md, limits).
