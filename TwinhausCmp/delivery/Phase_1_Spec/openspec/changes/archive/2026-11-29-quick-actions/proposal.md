# Proposal

## Why

The user wants to switch the whole house, or one room, down with one tap: "Act at once,
and just be able to turn them back on, like a switch."

## What Changes

- Whole-house actions at home level, one tap each: all lights off, all radiators off, all
  speakers off, robot vacuum back to its dock.
- Room actions: the same four, for this room only.
- Radiators use Home Assistant's off mode if the device has it, else its lowest
  temperature; speakers pause; buttons are worded after what happens (for example
  "Pause all speakers").
- Switching a quick action back brings back each device as before: only the devices that
  were on, each with its previous colour, brightness, temperature or playback.
- The model shows the change at once, then the state confirmed by Home Assistant; failed
  commands and a lost connection follow the approved `ha-connection` spec.

## Capabilities

### New Capabilities
- `quick-actions`: one-tap whole-house and room actions that act at once and switch back.

### Modified Capabilities
- None.

## Impact

- Uses device states and controls from `device-control`, rooms from `rooms`, and the
  connection rules of `ha-connection` (R-11, R-13).
- Out of scope: where the actions appear on a phone at home level (the designer decides,
  OQ-14 of the app notes), scenes, automations, away mode, and how the assistant calls
  these actions (feature `assistant`).
