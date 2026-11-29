# Proposal

## Why

The 3D house is the main way in, lists are second. Menu > Rooms is the list: in the
owner's words, "there you can see all rooms, see their devices with their current states,
and scenes. You can also add scenes which would be specific for this room. (Like in
philips hue app i sent you)."

## What Changes

- Menu > Rooms lists all rooms.
- Each room shows its devices with their current states; the devices can be controlled there.
- A device added later in Home Assistant appears in its room's list as "not in the model yet".
- Each room shows its own scenes and offers adding a scene specific to that room.
- Renaming a room is also possible here, "In Home Assistant", for administrators.
- Without a connection: last known states, greyed, controls disabled.

## Capabilities

### New Capabilities
- `rooms`: Menu > Rooms: all rooms, their devices with current states (controllable there), their scenes, and renaming a room.

### Modified Capabilities
- None.

## Impact

Out of scope: device controls by kind (`device-control`), creating and editing scenes
(`scenes`), zones (`zones`), linking and the Devices and model page (`device-linking`),
the connection and its banner (`ha-connection`), room one-tap actions (`quick-actions`).
