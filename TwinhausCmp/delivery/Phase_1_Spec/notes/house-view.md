---
topic: house-view
updated: 2026-11-29
---

## Said
- (2026-11-29) Gestures on the 3D house: pinch to zoom, drag to rotate, two-finger pan, double tap a room to open it; "I think all of these gestures are already working on the Tree.js". (Chosen in a form)
- (2026-11-29) What the camera does when a room opens: "The Tree.js already does this". (Options offered: fly to the room with other rooms visible, fly and hide the others, stay.)
- (2026-11-29) Device level: "Close-up, limited": zoom closer to the device, limited so it does not look coarse. (Chosen in a form)
- (2026-11-29) Where the camera starts when the app opens: "Default. The Tree.js already has this". (Options offered: default view, last view.)
- (2026-11-29) Tapping the empty space around the house: "Back one level": from device to room, from room to home. (Chosen in a form)
- (2026-11-29) While the 3D house loads at app start: "I would like you to create an animation that should be displayed. It should be original and creative". (Options offered: a quiet placeholder with panels usable, a splash screen until ready.)
- (2026-11-29) When the 3D house can't be shown on a phone (graphics problem): "Error + retry": an error screen with "try again". (Chosen in a form)
- (2026-11-29) Orientation: "Both ways": phones and tablets rotate freely. (Chosen in a form)

## Handed over
- From `../../../../3d-house-renderer/preview/viewer/BRIDGE.md` (the owner: "already working on the Tree.js"): the existing three.js viewer and its bridge (focusRoom, resetCamera, setView, setRotationEnabled, roomTapped, deviceTapped, backgroundTapped, cameraChanged, ready, error) provide the gestures, the camera move when a room opens and the default start view.
- From `notes/_app.md` (2026-11-28): three levels home, room, device; back one level at a time; drag to rotate plus a reset-camera button (OQ-7); the device close-up is limited; the microphone button at every level; the menu reachable at every level; panel as a bottom sheet on phones and beside the model on tablets.
- From `../../../../wiki/concepts/app-design.md` ("Limits and risks"): very close device views look coarse (limit the camera or raise detail); the viewer cannot zoom to a single device yet and needs a new bridge call.

## Answers
