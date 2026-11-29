# Proposal

## Why

The 3D house should show the real time of day without the user doing anything: "Day/night
only", "the model always shows the real time of day", and "Gradual": "the house slowly gets
darker towards sunset and lighter after sunrise, with a short twilight". The Day/Night button
of today's app is removed.

## What Changes

- The 3D house follows the real time of day at every level, with day and night lighting.
- Night begins at the real sundown and day at the real sunrise, taken from the connected Home
  Assistant.
- The change between day and night is gradual, with a short twilight.
- Night darkness stays "As it is now".
- No Day/Night button and no manual control for the sun or the time of day.
- The sun is not drawn at its real position; no grass and no weather in the 3D house (the
  weather is shown as text by the feature `weather`).

## Capabilities

### New Capabilities
- `daylight`: day and night lighting of the 3D house, following the real sunrise and sunset.

### Modified Capabilities
- None.

## Impact

- Depends on `ha-connection` (the sun's data comes from Home Assistant) and `house-view` (the
  3D house it lights).
- Out of scope: the sun at its real position and its shadows, clouds, rain, snow, wind,
  grass, a time dial, and the weather text (feature `weather`).
