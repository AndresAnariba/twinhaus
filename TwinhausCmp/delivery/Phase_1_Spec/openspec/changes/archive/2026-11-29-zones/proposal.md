# Proposal

## Why

The owner wants to "group rooms, and add scenes. Basically like a room but more than one
room." Zones give several rooms one place for their own scenes, and the built-in
"Whole home" zone gives the house as a whole the same.

## What Changes

- Menu > Zones: all zones, with the built-in "Whole home" zone.
- Create a zone: tap its rooms in the 3D house, name it; it then appears like a room
  with its own scenes.
- A room can belong to more than one zone.
- "Whole home" is a built-in zone: always there, contains every room, cannot be deleted.
- Each zone manages its own scenes inside Zones and lists its rooms' devices.
- Created zones can be renamed, changed and deleted; zones are kept on the phone and work
  without a connection; a rebuilt model updates the zones' rooms.

## Capabilities

### New Capabilities
- `zones`: groups of rooms (user-created zones and the built-in "Whole home" zone) and
  the Menu > Zones page.

### Modified Capabilities
- None.

## Impact

- Out of scope: creating, editing and applying scenes (feature `scenes`); the levels and
  tap rules of the 3D house (feature `house-view`); the room list in Menu > Rooms (feature
  `rooms`); automations that target zones (feature `automations`).
- Depends on the model's rooms as linked by feature `device-linking`.
