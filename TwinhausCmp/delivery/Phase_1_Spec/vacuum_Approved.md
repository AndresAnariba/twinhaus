# Spec notes: vacuum
OpenSpec-Change: vacuum
Spec (draft): openspec/changes/vacuum/specs/vacuum/spec.md
Spec (after approval): openspec/specs/vacuum/spec.md

## Summary
Menu > Vacuum, for everyone with a robot vacuum in Home Assistant: the device-level controls
(clean selected rooms picked by tapping them in the 3D house, vacuum/mop mode, suction level,
water level, each only where the vacuum offers it) plus start, stop and dock, and a cleaning
schedule (pick rooms, days and a time) defined in the app, run by Home Assistant and also
listed in Automations. The owner's words: "Maybe like the vacuum app, pick rooms and start stop."
Requirements: 20   Scenarios: 60   openspec validate: PASS

## Notes
- notes/vacuum.md (delegation; content handed over from notes/_app.md OQ-9, OQ-23, OQ-32,
  the menu list, the robot vacuum app recording, and ../wiki/concepts/app-design.md)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Vacuum | Status, rooms in the 3D house, mode, suction, water, Start / Stop / Dock, switcher, schedule list (R-1 to R-11, R-15 to R-20) | not named | content / no vacuum linked (R-16) / several vacuums (R-15) / rooms not supported (R-17) / not connected, greyed (R-11) / command failed, short message (R-10) / control not offered (R-3.2, R-4.2, R-5.2, R-5.4) |
| Cleaning schedule | Pick rooms, days and a time; edit, delete, on/off (R-12 to R-14, R-20) | not named | new / edit / no days, not saved (R-12.3) / publish failed (R-13.3) / delete confirmation (R-20.3) |

## Data and integrations mentioned in the notes
- Robot vacuum (device kind), its state in Home Assistant; start and return to the dock
  (app-design "Can Home Assistant do this?": `vacuum.start`, `vacuum.return_to_base`).
- Clean selected rooms: depends on the integration (`vacuum.clean_area`, Home Assistant 2026.3,
  after mapping the robot's segments to areas once).
- Suction is usually the standard fan speed; mop mode and water level are extra select
  entities with integration-specific names; "The app shows them only where they exist".
- Cleaning schedule: an Automation (shared entity): owned by the app, published to Home
  Assistant; rooms, days, a time.
- Recording of the vacuum app (described, not decided): status line, cleaned area, time,
  battery; mode vacuum, mop or both; suction silent to turbo; water level low to high.

## Out of scope
- The "cleaning schedule" template in Automations (feature automations).
- "Vacuum to dock" as a whole-house or room quick action (feature quick-actions).
- The robot vacuum's summary in the room panel ("what it is doing") and its device level
  (feature device-control).
- Mapping the robot's segments to Home Assistant areas (done in Home Assistant).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
All answers: decided by the orchestrator (owner delegated, 2026-11-29), notes/vacuum.md "Answers".
- OQ-1 [resolved]: One vacuum at a time with a switcher at the top, the first linked one by default (R-15).
- OQ-2 [resolved]: A short note that no robot vacuum is linked, with a way to Settings > Devices and model (R-16).
- OQ-3 [resolved]: The 3D house on the Vacuum page, selected rooms highlighted (R-2.3, R-2.4).
- OQ-4 [resolved]: Tapping a selected room again deselects it (R-2.5).
- OQ-5 [resolved]: Start with no room selected cleans the whole home (R-6.2).
- OQ-6 [resolved]: Room selection hidden with a short note; Start cleans the whole home (R-17).
- OQ-7 [resolved]: What the robot is doing and its battery, plus cleaned area and time when reported (R-18).
- OQ-8 [resolved]: Exactly the modes and levels the vacuum reports, with their names (R-3.3, R-4.3, R-5.3).
- OQ-9 [resolved]: Water level only when the mode includes mopping (R-5.4, R-5.5).
- OQ-10 [resolved]: Room selection, mode, suction and water level kept until the user changes them (R-19).
- OQ-11 [resolved]: Stop stops where the robot is; no separate pause; Dock sends it home (R-7.2, R-7.3).
- OQ-12 [resolved]: Publish failed: not saved, short message "couldn't be saved in Home Assistant" (R-13.3, R-13.4).
- OQ-13 [resolved]: Rooms, days and a time only; the robot uses its current settings (R-12.2).
- OQ-14 [resolved]: No days cannot be saved; no rooms means the whole home (R-12.3, R-12.4).
- OQ-15 [resolved]: All cleaning schedules listed with edit, delete (asks first) and an on/off switch (R-20).
- OQ-16 [resolved]: Creating a cleaning schedule disabled while not connected (R-11.4).
