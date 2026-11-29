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
- OQ-1 (single tap on a room): asked, the owner said "This is already in the Tree.js? No? Check it here, or on the wiki". Checked BRIDGE.md: a single tap opens a room; a tap on the open room returns to the home view; a double tap while zoomed in returns to the framing. Then: "Double tap unzooms. If double tap inside a room, it should probably go back tho. But i think all of this questions are probably already programmed in the 3d model right? Check the wiki". The earlier "double tap a room to open it" is replaced by the viewer's single tap. (2026-11-29)
- OQ-2 (tapping a device in the model at home level): "Open its room". (Chosen in a form, 2026-11-29; matches BRIDGE.md: at home view devices are not tappable, the tap selects the room under the finger.)
- OQ-3 (loading animation and the panels): "Maybe a skeleton? Or i don't know, let designer decide". (2026-11-29)
- OQ-4 (reset-camera at room or device level): "Back to home": returns to home level and its default view. (Chosen in a form, 2026-11-29)
- OQ-10 (gestures at room and device level): "Every level": the same gestures everywhere, within limits. (Chosen in a form, 2026-11-29)
- OQ-11 (drag to rotate): "Always on", no setting. (Chosen in a form, 2026-11-29)
- OQ-12 (phone or tablet rotates): "Keep both": same room or device, same view, re-framed for the new shape. (Chosen in a form, 2026-11-29)
- The owner asks that what the viewer already does is taken from it rather than asked again (2026-11-29). From BRIDGE.md (viewer 1.5/1.6), "Tap rules" and "Gestures": home view: a tap selects the room under the finger, devices are not tappable; room view: a tap on a device of that room emits deviceTapped, a tap on another room moves there, a tap on the open room returns to the home view, a tap outside the house emits backgroundTapped; a tap up to 34 px beside a device still means the device; one finger dragged sideways rotates (the house keeps its size); two fingers dragged up or down tilt, the angle stays where the fingers stop; pinch zooms towards the point between the fingers and moves the zoomed view with them, never further out than the framing of the house or room, in until about 3 m fill the shorter side of the screen; double tap while zoomed in returns to the framing; while zoomed in a single tap acts after 0.3 s; focusRoom and resetCamera end the zoom, resetCamera also undoes rotation and tilt; from 70 degrees elevation no wall is faded. From product-vision.md (2026-11-27): the app starts on the isometric angle; tapping the open room zooms all the way back out.
- Double tap inside an open room, not zoomed in: "Back to home". (Chosen in a form, 2026-11-29)
- OQ-5 (tapping empty space at home level): not asked again; the owner's "Back one level" (2026-11-29) has no level above home.
- OQ-6 (back button or gesture at home level): "Close menu first": if the menu or a sheet is open it closes; otherwise the app is left. (Chosen in a form, 2026-11-29)
- OQ-13 to OQ-16 (3D error screen): "Short + usable": one plain sentence ("The 3D house couldn't be shown on this device") and "try again"; menu and panels still work; the loading animation shows again on retry; failing again shows the same screen. (Chosen in a form, 2026-11-29)
- OQ-17 (microphone button while the assistant is off): "Hidden": it appears only once the assistant is switched on. (Chosen in a form, 2026-11-29)
- OQ-18 (tablet in portrait): "Designer decides", using the adaptive layout rules in the design phase. (Chosen in a form, 2026-11-29)
- OQ-8 (how close the device close-up may go): "This should already be in the 3d model". Checked: the viewer has no device close-up yet (no bridge call). Follow-up chosen: "Viewer work decides": the renderer adds a focus-device call and sets the closest view that still looks good, checked on the phone; the app spec only says "close-up, limited". (2026-11-29)
- OQ-7 and OQ-9 (camera on opening a room, zoom and pan limits): taken from the viewer as the owner asked (see the BRIDGE.md entry above).
- OQ-19 (taps at device level): "Like room level": another device opens that device; another room moves there; the open room goes home. (Chosen in a form, 2026-11-29)
- Decided by the orchestrator (owner delegated, 2026-11-29): in "Like room level" at device level, "another device" means another device of the open room, as at room level in BRIDGE.md; a tap on another room moves there.
