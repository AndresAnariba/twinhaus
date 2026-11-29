# Spec notes: daylight
OpenSpec-Change: daylight
Spec (draft): openspec/changes/daylight/specs/daylight/spec.md
Spec (after approval): openspec/specs/daylight/spec.md

## Summary
The 3D house always shows the real time of day at the home, for everyone using the app: day
lighting by day, night lighting by night, changing gradually towards sunset and after sunrise
with a short twilight. Sunrise and sunset come from Home Assistant. There is no Day/Night
button, no sun at its real position, and no grass or weather in the 3D house.
Requirements: 15   Scenarios: 34   openspec validate: PASS

## Notes
- notes/daylight.md (owner delegated; handed over from notes/_app.md, its row in
  _app_Approved.md, ../wiki/concepts/app-design.md and ../wiki/concepts/day-night-lighting.md)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| 3D house (house-view), home, room and device level | Shows the day, twilight or night lighting | none named | content only; loading and error belong to house-view |

## Data and integrations mentioned in the notes
- Home Assistant sun data (app-design, "Can Home Assistant do this?"): the `sun.sun` entity
  gives azimuth, elevation, next rising and next setting. This feature uses only what tells
  day, twilight and night apart.
- The 3D viewer's daylight level (the viewer already fades the house between day and night).
- Mock build: the fake Home Assistant (PROJECT.md variants).

## Out of scope
- The sun at its real position and its shadows ("Day/night only").
- Clouds, rain, snow, wind and grass in the 3D house (dropped, not planned for later).
- A Day/Night button, a sun dial, a time dial, or any manual weather control.
- The weather text at home level (feature `weather`).

## Open questions
All answered by the orchestrator (owner delegated, 2026-11-29: proposed answers accepted, notes/daylight.md "Answers").
- OQ-1 [resolved]: How long is the "short twilight"? Answer: it follows the sun's height as the viewer already does (day above 4 degrees, night below -7 degrees, twilight between). Folded into R-9.
- OQ-2 [resolved]: Daylight while not connected? Answer: it keeps following the clock with the last sunrise and sunset received and is not greyed. Folded into R-10.
- OQ-3 [resolved]: No sun data ever received? Answer: the phone's clock with a fixed 07:00 sunrise and 19:00 sunset until Home Assistant sends real data. Folded into R-11.
- OQ-4 [resolved]: Phone in another time zone? Answer: the home's time of day. Folded into R-12.
- OQ-5 [resolved]: Does the background follow day and night? Answer: yes, it fades with the house as today's Day/Night button does. Folded into R-13.
- OQ-6 [resolved]: Does light and dark mode change the 3D lighting? Answer: no; it changes only the native UI. Folded into R-14.
- OQ-7 [resolved]: Mock build sun data? Answer: the fake Home Assistant reports an invented sunrise and sunset for the example home. Folded into R-15.
