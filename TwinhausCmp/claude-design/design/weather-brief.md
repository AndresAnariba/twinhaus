# weather: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/weather/spec.md`). Visual spec: `11-weather-spec.md`.

## What the feature is for

Seeing at home level what it is like outside: the temperature, the conditions, the wind and
the next 24 hours, as text beside the model.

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
- Display only: a tap does nothing (R-17). The hours are fetched again on foreground and
  hourly (R-18).

## Design decisions added here

- Phone: the weather now stands on the ground above the model; the hours are in the home
  sheet under the actions and show when it is pulled up.
- Tablet: the weather now stands in the head of the panel, at the end of the line of
  "Home" and smaller than it; the hours come after the rooms.
- Pulled up, the phone's sheet covers the weather on the ground and its edge cuts the hours.
- On the ground the weather now is one line: a large light figure, the condition and the
  wind beside it.
- The hours are a plain table (hour, icon, word, temperature) without rules, charts or colour.
- "Tomorrow" marks midnight in the list.
- Fourteen condition icons in the line style of the shared set; one word per condition.
- Greyed means secondary ink and stepped-back icons; the text stays readable.

## Not drawn

- A weather entity without a wind speed; wind in m/s.
- A weather entity that is unavailable (spec gap, visual spec 11.7).
- Weather in the model, a choice of entity, asking the assistant (out of scope).
