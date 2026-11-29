# Spec notes: weather
OpenSpec-Change: update-weather-forecast
Spec (draft): openspec/changes/update-weather-forecast/specs/weather/spec.md (delta on the archived spec)
Spec (after approval): openspec/specs/weather/spec.md

## Summary
At home level only, the app shows the weather as text: temperature outside, the current
conditions (an icon plus a short English word), the current wind speed and the next 24
hours (hour, condition, temperature per hour), from Home Assistant (the weather service's
value for the area). None of it is shown in the 3D house in the first version ("It will
just not be in the 3d house render"), there are no manual weather controls, and the
weather is display only. On a tablet the home-level panel shows it; the mock build uses
fake weather. For everyone who uses the app.
Update 2026-11-29 (reopened, not a change request): the next 24 hours leave the home bottom
sheet ("I think this is too much for the hourly weather", R-1.4); tapping the weather text on
the home view opens them (R-19, replaces R-17 "tap does nothing"); units, 12/24-hour format,
the mock build, "Hourly forecast not available" and the refresh now point at that place
(R-6, R-7, R-8, R-18).
Requirements: 18   Scenarios: 37   openspec validate --strict: PASS (change update-weather-forecast)

## Notes
- notes/weather.md (hands over notes/_app.md, the feature map row and the wiki pages)
- notes/owner-review-update.md (2026-11-29: the hourly weather opens from the weather text)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Home level, weather text | Temperature outside, current conditions, wind speed (R-1, R-13, R-14), tappable (R-19); tablet: in the panel beside the model (R-5); phone: placement left to the designer (app OQ-14), not a page of the home bottom sheet (R-1.4) | not named | placeholder without text (R-15) / "No weather in Home Assistant" (R-10) / last known weather greyed (R-11) / content |
| Next 24 hours (opened from the weather text) | Hour, condition, temperature per hour (R-12, R-19); how it opens and closes: OQ-12 | not named | "Hourly forecast not available" (R-8) / content |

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
- OQ-10 [resolved]: Decided by the orchestrator (owner delegated): display only, a tap does nothing (R-17). Superseded 2026-11-29: R-17 removed, a tap on the weather text opens the next 24 hours (R-19, notes/owner-review-update.md).
- OQ-11 [resolved]: Decided by the orchestrator (owner delegated): refreshed on foreground and at least once an hour while open (R-18).

Update 2026-11-29 (notes/owner-review-update.md). Proposed answers, not yet in the spec:
- OQ-12 [non-blocking]: How do the next 24 hours open from the weather text, and how are they closed? Proposed: the surface (a sheet or a card over the home view) is the designer's choice; back or a tap outside closes it and the home view stays as it was.
- OQ-13 [non-blocking]: On a tablet, does the panel beside the model still show the next 24 hours (R-5)? Proposed: no, the same as on a phone: the panel shows the weather text and a tap on it opens the next 24 hours.
- OQ-14 [non-blocking]: What does a tap do while the placeholder (R-15) or "No weather in Home Assistant" (R-10) is shown? Proposed: nothing.
- OQ-15 [non-blocking]: While Home Assistant is not connected, does a tap open the last known next 24 hours, greyed, as R-11? Proposed: yes.
