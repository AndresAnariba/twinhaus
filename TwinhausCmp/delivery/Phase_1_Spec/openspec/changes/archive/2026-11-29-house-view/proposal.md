# Proposal

## Why

The 3D house is "where the user starts, where the 3d model with control panels are". This
feature covers the home, room and device levels of the 3D house, the gestures on it, the
camera, and what the user sees while the house loads or when it cannot be shown.

## What Changes

- The app opens at home level in the default view.
- Three levels: home, room, device; going in zooms in, back zooms out, one level at a time.
- The viewer's tap rules: a tap opens a room, a tap on the open room or a double tap inside it goes back to home.
- The viewer's gestures at every level: one finger rotates (always on), two fingers tilt, pinch zooms and moves the zoomed view.
- A reset-camera button that goes back to home level and its default view.
- Device level: the camera comes close to the device, limited so it does not look coarse.
- Tapping the empty space around the house or pressing back goes back one level.
- An original, creative animation while the 3D house loads at app start.
- A short error screen with "try again" when the 3D house can't be shown; menu and panels still work.
- Phones and tablets rotate freely; the panel is a bottom sheet on phones and beside the model on tablets.
- The menu at every level; the microphone button at every level once the assistant is on.

## Capabilities

### New Capabilities
- `house-view`: the 3D house with its home, room and device levels, gestures, camera, loading and error states.

### Modified Capabilities
- None.

## Impact

- Out of scope: the panels' content and device controls (feature `device-control`), the
  assistant behind the microphone button (feature `assistant`), the menu entries' screens,
  day and night lighting (feature `daylight`), the connection banner (feature `ha-connection`).
- The viewer cannot zoom to a single device yet and needs a new bridge call in `../3d-house-renderer/`.
