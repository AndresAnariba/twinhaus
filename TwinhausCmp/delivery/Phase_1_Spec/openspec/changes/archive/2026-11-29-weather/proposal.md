# Proposal

## Why

At home level the user wants to see the weather: "I should see the weather conditions".
In the first version it is shown as text only: "There'll still be the weather being
displayed as written in the home screen. It will just not be in the 3d house render".

## What Changes

- Home level shows the weather: temperature outside, the current conditions, and the
  next 24 hours.
- The weather is text only; none of it is shown in the 3D house (no rain, snow, clouds,
  wind or grass in the model).
- No manual weather controls ("Manual weather controls: drop them").
- The values come from Home Assistant, the weather service's value for the area.
- On a tablet the home-level panel beside the model shows the weather.
- Temperatures and times follow the units chosen in Settings.
- The mock build uses fake weather.

## Capabilities

### New Capabilities
- `weather`: the weather shown as text at home level.

### Modified Capabilities
- None.

## Impact

- Out of scope: day and night lighting of the 3D house (feature `daylight`), weather in
  the 3D house (dropped), where the weather appears on a phone at home level (left to the
  designer, app OQ-14), the unit settings themselves (feature `settings`). See
  weather_Draft.md.
