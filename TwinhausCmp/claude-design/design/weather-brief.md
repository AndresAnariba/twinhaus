# weather: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/weather/spec.md`). Visual spec: `11-weather-spec.md`.

## What the feature is for

Seeing at home level what it is like outside: the temperature, the conditions, the wind as
text beside the model, and the next 24 hours when the user taps it.

## Decisions from the spec

- Temperature outside, current conditions and the next 24 hours, at home level only
  (R-1, R-16); on a tablet in the panel beside the model (R-5).
- The values are Home Assistant's, from the first weather entity it lists; no choice of
  entity (R-2, R-9). The mock build shows fake weather (R-7).
- Text only. Nothing of the weather is drawn in the 3D house, and there are no manual
  weather controls (R-3, R-4).
- A condition is an icon plus a short English word (R-14). Each hour shows its hour, its
  condition and its temperature (R-12). The current wind speed is shown (R-13).
- Temperature, wind speed and time format follow Settings > Units (R-6, R-13).
- No hourly data: "Hourly forecast not available". No weather entity: "No weather in Home
  Assistant". Not connected: the last known weather, greyed. Before the first values: a
  placeholder without text (R-8, R-10, R-11, R-15).
- The next 24 hours are not in the home bottom sheet (R-1.4); a tap on the weather text on
  the home view opens them (R-19, spec update 2026-11-29). The hours are fetched again on
  foreground and hourly (R-18).
- Accepted with the update: back or a tap outside closes them (OQ-12); the tablet's panel
  has no hours either (OQ-13); nothing opens from the placeholder or "No weather in Home
  Assistant" (OQ-14); not connected, the last known hours open, greyed (OQ-15).
- Spec update 2026-11-30 (owner): on a tablet the weather text stands top left over the house
  as on a phone, not in the control panel; it shows only while the whole house is shown
  (hidden with a room, a device or a zone open, R-1.5 to R-1.7); a tap shows the next 24
  hours in the control panel (R-19.2).

## Design decisions added here

- Phone: the weather now stands on the ground above the model; a tap opens the hours in a
  sheet of their own on a scrim, just under the weather, like "All speakers".
- Tablet: the weather now stands on the ground as on a phone; a tap opens the hours in the
  control panel, a panel in the home panel's place, always at its full height, so it covers
  the home panel whole (also when there are no hours to show).
- Around the weather the home panel is house-view's (its summary, actions, rooms and zones),
  so the weather boards show the same screen.
- The one sign that the weather opens is a quiet chevron after its words, as on a row.
- The sheet's edge cuts the list; the 24 rows scroll inside it.
- On the ground the weather now is one line: a large light figure, the condition and the
  wind beside it.
- The hours are a plain table (hour, icon, word, temperature) without rules, charts or colour.
- "Tomorrow" marks midnight in the list.
- The sample data agrees with the clock it stands under: the night boards are a 12-hour
  phone at 9:30 PM, so their list starts at 10 PM.
- Fourteen condition icons in the line style of the shared set; one word per condition.
- Greyed means secondary ink and stepped-back icons; the text stays readable.

## Not drawn

- A weather entity without a wind speed; wind in m/s.
- A weather entity that is unavailable (spec gap, visual spec 11.7).
- Weather in the model, a choice of entity, asking the assistant (out of scope).
