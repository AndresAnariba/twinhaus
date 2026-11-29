# Spec notes: heating
OpenSpec-Change: heating
Spec (draft): openspec/changes/heating/specs/heating/spec.md
Spec (after approval): openspec/specs/heating/spec.md

## Summary
Menu > Heating: "all radiators with measured and target temperature, a dial and Boost per
room, like the radiator app; schedules stay in Automations". A device list grouped by room;
per room a large round dial for the target temperature with "Boost" in its centre, the
measured temperature below and the active mode above (a weekly schedule profile or
"manually"). Changes show at once and are confirmed by Home Assistant; a failed command
reverts with a short message; not connected means last known states, greyed, controls
disabled. For everyone who uses the app.
Requirements: 17   Scenarios: 47   openspec validate: PASS

## Notes
- notes/heating.md (hands over notes/_app.md: the Heating menu answer, the radiator app
  recording, OQ-1, OQ-25, and the wiki's "Can Home Assistant do this?" rows for radiators)
- notes/settings.md (temperature unit "Everywhere")
- notes/heating.md, "Answers": OQ-1 to OQ-11 decided by the orchestrator (owner delegated, 2026-11-29)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Heating | All radiators grouped by room, measured and target temperature (R-2) | not named | content / no radiators (R-12) / not connected (R-7) / unreachable radiator (R-13) |
| Room dial | Dial, Boost, measured temperature, active mode for one room (R-3 to R-5) | not named | content / boost active (R-9) / no boost (R-5.4) / holiday (R-16) / command failed (R-4.4, R-5.3) / not connected (R-7) / radiator unreachable (R-13) |

## Data and integrations mentioned in the notes
- Radiator (Device kind): measured temperature, target temperature, the active mode
  (a heating schedule's name or "manually"), Boost.
- Home Assistant (wiki, "Can Home Assistant do this?"): the `climate` entity's state
  (`current_temperature`, `temperature`, `hvac_action`) and `climate.set_temperature`;
  Boost is "Probably": a `boost` preset on newer thermostats, "some users report it
  switching the thermostat off. Test per device".
- Heating schedules (feature `automations`): the active mode names the schedule a radiator follows.
- Temperature unit from Settings (°C or °F).

## Out of scope
- Heating schedules and the holiday "Pause schedule": "schedules stay in Automations"
  (feature `automations`).
- "All radiators off" and room one-tap actions (feature `quick-actions`).
- Radiator summary and controls in the room panel and at device level (feature `device-control`).
- The radiator's animation and highlight in the 3D house (feature `house-view`).
- The place of "Heating" in the menu list (not stated; left to the designer).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Decided by the orchestrator (owner delegated): In a room with more than one radiator, what do the dial and Boost act on? Proposed: the room's dial sets and boosts all of the room's radiators together, shows their common target, and the list still shows each radiator's own measured temperature. (R-8)
- OQ-2 [resolved]: Decided by the orchestrator (owner delegated): When a radiator has no boost in Home Assistant, what does "Boost" do? Proposed: "Boost" is not shown for a room whose radiators have no boost. (R-5.4)
- OQ-3 [resolved]: Decided by the orchestrator (owner delegated): How does a boost end and how is it shown? Proposed: the boost ends as the radiator's own boost ends (the app sets no duration), the dial shows "Boost" as active while it runs, and tapping "Boost" again stops it. (R-9)
- OQ-4 [resolved]: Decided by the orchestrator (owner delegated): What are the dial's range and step? Proposed: the minimum, maximum and step that Home Assistant reports for the radiator. (R-10)
- OQ-5 [resolved]: Decided by the orchestrator (owner delegated): When the user turns the dial while a heating schedule is active, how long does the new target hold? Proposed: until the schedule's next change, and the active mode shows "manually" until then. (R-11)
- OQ-6 [resolved]: Decided by the orchestrator (owner delegated): What does the Heating page show when no radiator is linked? Proposed: a short empty message with a way to "Devices and model" in Settings. (R-12)
- OQ-7 [resolved]: Decided by the orchestrator (owner delegated): What does the Heating page show for a radiator that Home Assistant reports as unavailable? Proposed: "Unreachable" (as in the lamp app) with its dial and Boost disabled. (R-13)
- OQ-8 [resolved]: Decided by the orchestrator (owner delegated): Are radiators "not in the model yet" (device-linking R-13) listed on the Heating page? Proposed: yes, in their room, marked "not in the model yet". (R-14)
- OQ-9 [resolved]: Decided by the orchestrator (owner delegated): Does the Heating page show whether a radiator is heating right now? Proposed: yes, a small "heating" mark when Home Assistant reports that it is heating. (R-15)
- OQ-10 [resolved]: Decided by the orchestrator (owner delegated): While the holiday "Pause schedule" is on, what is the active mode above the dial? Proposed: "Holiday until <return date>". (R-16)
- OQ-11 [resolved]: Decided by the orchestrator (owner delegated): Does the Heating page show the room's dial in the 3D model context (zoom to the room) or only as a page? Proposed: only as a page; the model is not moved by the Heating page. (R-17)
