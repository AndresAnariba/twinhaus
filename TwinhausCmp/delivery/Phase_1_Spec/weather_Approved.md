# Spec notes: weather
OpenSpec-Change: weather
Spec (draft): openspec/changes/weather/specs/weather/spec.md
Spec (after approval): openspec/specs/weather/spec.md

## Summary
At home level only, the app shows the weather as text: temperature outside, the current
conditions (an icon plus a short English word), the current wind speed and the next 24
hours (hour, condition, temperature per hour), from Home Assistant (the weather service's
value for the area). None of it is shown in the 3D house in the first version ("It will
just not be in the 3d house render"), there are no manual weather controls, and the
weather is display only. On a tablet the home-level panel shows it; the mock build uses
fake weather. For everyone who uses the app.
Requirements: 18   Scenarios: 35   openspec validate: PASS

## Notes
- notes/weather.md (hands over notes/_app.md, the feature map row and the wiki pages)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Home level, weather | Temperature outside, current conditions, wind speed, next 24 hours (R-1, R-12 to R-14); tablet: in the panel beside the model (R-5); phone: placement left to the designer (app OQ-14) | not named | placeholder without text (R-15) / "No weather in Home Assistant" (R-10) / "Hourly forecast not available" (R-8) / last known weather greyed (R-11) / content |

## Data and integrations mentioned in the notes
- Home Assistant's weather entity: temperature outside and the current condition (rainy,
  pouring, snowy, windy, fog and others) and its wind speed (wiki app-design, "Can Home
  Assistant do this?"). With several weather entities, the first one Home Assistant lists.
- Next 24 hours: Home Assistant's hourly forecast, available only if the installed weather
  integration offers hourly data (open point to test on the real system); fetched again
  when the app comes to the foreground and at least once an hour while it is open.
- Units: temperature, wind speed and time format from Settings > Units (settings R-12 to R-14).
- Mock build: fake weather.

## Out of scope
- Day and night lighting of the 3D house (feature `daylight`).
- Weather in the 3D house (grass, rain, snow, clouds, wind, the real sun): dropped for the
  first version and not listed as "later".
- Manual weather controls (dropped).
- Where the weather appears on a phone at home level (left to the designer, app OQ-14).
- The icons for the conditions (drawn by the designer).
- A choice of weather entity (not in the first version).
- The unit settings themselves (feature `settings`).
- Asking the assistant about the weather (feature `assistant`).
- The time dial with forecast weather ("What else the app could do"; none chosen).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Decided by the orchestrator (owner delegated): temperature and conditions only, with "Hourly forecast not available" (R-8).
- OQ-2 [resolved]: Decided by the orchestrator (owner delegated): the first weather entity Home Assistant lists; no choice (R-9).
- OQ-3 [resolved]: Decided by the orchestrator (owner delegated): "No weather in Home Assistant" in place of the weather (R-10).
- OQ-4 [resolved]: Decided by the orchestrator (owner delegated): the last known weather, greyed (R-11).
- OQ-5 [resolved]: Decided by the orchestrator (owner delegated): each hour shows the hour, the condition and the temperature (R-12).
- OQ-6 [resolved]: Decided by the orchestrator (owner delegated): the current wind speed, in the unit chosen in Settings (R-13).
- OQ-7 [resolved]: Decided by the orchestrator (owner delegated): an icon drawn by the designer plus a short English word such as "Rainy" (R-14).
- OQ-8 [resolved]: Decided by the orchestrator (owner delegated): a placeholder in the designer's loading style, no text (R-15).
- OQ-9 [resolved]: Decided by the orchestrator (owner delegated): home level only (R-16).
- OQ-10 [resolved]: Decided by the orchestrator (owner delegated): display only, a tap does nothing (R-17).
- OQ-11 [resolved]: Decided by the orchestrator (owner delegated): refreshed on foreground and at least once an hour while open (R-18).
