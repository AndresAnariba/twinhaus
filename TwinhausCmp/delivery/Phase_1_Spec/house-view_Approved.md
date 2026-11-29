# Spec notes: house-view
OpenSpec-Change: update-house-view-forecast
Spec (draft): openspec/changes/update-house-view-forecast/specs/house-view/spec.md (delta on the archived spec)
Spec (after approval): openspec/specs/house-view/spec.md

## Summary
Menu > Home: "where the user starts, where the 3d model with control panels are". The 3D
house with its home, room and device levels, the viewer's tap rules and gestures (taken from
the viewer, as the owner asked), the reset-camera button back to home, the limited device
close-up, back one level at a time (also by tapping the empty space), a loading animation,
a short error screen with "try again", free rotation that keeps the view, and the panel,
microphone button and menu at every level. For everyone who uses the app.
Update 2026-11-29 (reopened, not a change request): at home level the panel also displays the
zones (R-15, without "Whole home") and lists the rooms (R-16), "something similar" to the lamp
app's home; a room opens from it (R-17), a zone opens in the panel (R-18); entries show name,
tint and a room's lamp switch (R-19); zones first, then rooms A-Z (R-20); on a phone the home
panel is a bottom sheet (R-11.4).
Update 2026-11-29 (owner review, reopened, not a change request): the home bottom sheet keeps
rooms and zones and has no weather page (R-11, R-11.5: "I think this is too much for the
hourly weather"); the weather text on the home view is tappable and opens the next 24 hours
(R-21, weather R-19).
Requirements: 21   Scenarios: 78   openspec validate --strict: PASS (change update-house-view-forecast)

## Notes
- notes/house-view.md (and the parts of notes/_app.md and BRIDGE.md it hands over)
- notes/home-panel-update.md (2026-11-29: zones in the home panel; the lamp app's recording)
- notes/owner-review-update.md (2026-11-29: no weather page in the home bottom sheet; the weather text opens the hourly weather)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Home level | The 3D house, all rooms; menu, reset camera, microphone button once the assistant is on; on a tablet the panel beside the model (on a phone the designer decides where weather and whole-house actions appear, app OQ-14); the home panel displays the zones (R-15) and the rooms (R-16); on a phone the home bottom sheet has no weather page (R-11.5); the weather text is tappable (R-21) | not named | loading animation / - / error + "try again" / house; no zone created: rooms only (R-15.3, R-16); a zone open in the panel (R-18) |
| Room level | The opened room; room panel (bottom sheet on a phone, beside the model on a tablet in landscape; tablet portrait: designer) | not named | - / - / - / room |
| Device level | Close-up of one device, limited; its controls (content: `device-control`) | not named | - / - / - / device |
| Loading animation | "original and creative", at app start and on "try again"; the rest of the screen meanwhile is the designer's choice ("Maybe a skeleton?") | not named (designer) | shown / hidden |
| Error screen | "The 3D house couldn't be shown on this device" and "try again"; menu and panels still work | not named | shown |

## Data and integrations mentioned in the notes
- Levels: home, room, device. Room and device as in the shared entities of the feature map.
- The existing three.js viewer and its bridge (version 1.5/1.6: focusRoom, resetCamera,
  setView, setRotationEnabled, roomTapped, deviceTapped, backgroundTapped, cameraChanged,
  ready, error) provide the tap rules, gestures, zoom limits, room camera and default view.
- Device close-up: the viewer has no device close-up yet; the renderer adds a focus-device
  call and sets the closest view that still looks good, checked on the phone ("Viewer work decides").
- The owner's earlier "two-finger pan" is covered by the viewer's gestures as handed over:
  pinch moves the zoomed view with the fingers; two fingers dragged up or down tilt (R-6).

## Out of scope
- Panel content, device summaries and device controls (`device-control`).
- What the microphone button does and switching the assistant on (`assistant`); the menu's entries and their screens.
- Day and night lighting (`daylight`); weather (`weather`); whole-house actions (`quick-actions`).
- The "not connected" banner and greyed states (`ha-connection`).
- How close the device close-up goes: set by the viewer work in `../3d-house-renderer/`.

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Single tap opens a room, as the viewer does; "double tap a room to open it" is replaced; a double tap inside an open room, not zoomed in, goes back to home (R-2.1, R-2.6).
- OQ-2 [resolved]: Tapping a device at home level opens its room (R-2.3).
- OQ-3 [resolved]: Designer decides what the screen shows during the loading animation (R-8).
- OQ-4 [resolved]: Reset camera goes back to home level and its default view (R-7).
- OQ-5 [resolved]: Empty space at home level: no level above home, the app stays there (R-5.3).
- OQ-6 [resolved]: Back at home level closes the menu or a sheet first, otherwise leaves the app (R-4.4, R-4.5).
- OQ-7 [resolved]: Room camera taken from the viewer (R-2.2).
- OQ-8 [resolved]: The device close-up limit is set by the viewer work, checked on the phone (R-3.4).
- OQ-9 [resolved]: Zoom limits taken from the viewer: never further out than the framing, in until about 3 m fill the shorter side (R-6.5, R-6.6).
- OQ-10 [resolved]: The same gestures at every level (R-6.9).
- OQ-11 [resolved]: Drag to rotate always on, no setting (R-6.10).
- OQ-12 [resolved]: Rotation keeps the room or device and the view, re-framed (R-10.3).
- OQ-13 [resolved]: Menu and panels still work on the error screen (R-9.3).
- OQ-14 [resolved]: Failing again shows the same error screen (R-9.4).
- OQ-15 [resolved]: "The 3D house couldn't be shown on this device" and "try again" (R-9.1).
- OQ-16 [resolved]: The loading animation shows again on retry (R-8.3).
- OQ-17 [resolved]: Microphone button hidden while the assistant is off (R-12.4).
- OQ-18 [resolved]: Tablet in portrait: designer decides with the adaptive layout rules (R-11).
- OQ-19 [resolved]: Taps at device level work like room level: another device of the open room opens it, another room moves there, the open room goes home (R-14). "Another device" means another device of the open room, as at room level (decided by the orchestrator, owner delegated, 2026-11-29; R-14.1).

Update 2026-11-29 (notes/home-panel-update.md; the owner delegated open decisions to the orchestrator). All resolved 2026-11-29: the proposed answers were accepted (notes/shared-storage-update.md, Answers) and folded into R-11.4, R-15.3 and R-17 to R-20 (OQ-20: R-17; OQ-21: R-18; OQ-22: R-15.3; OQ-23: R-19, the lamp switch on room entries only, since quick-actions R-26 has no zone actions; OQ-24: R-20; OQ-25: R-11.4).
- OQ-20 [resolved]: What does a tap on a room in the home panel do? Proposed: it opens that room at room level, as a tap on the room in the 3D house does (R-2.1).
- OQ-21 [resolved]: What does a tap on a zone in the home panel do ("Inside zones ... i should also be able to see the scenes")? Proposed: the panel opens the zone (its scenes as tiles to apply, its rooms' devices, as zones R-7 and R-12), its rooms are highlighted in the 3D house, the camera stays at home level, and back or a tap on the empty space returns to the home panel.
- OQ-22 [resolved]: Is "Whole home" listed among the zones in the home panel? Proposed: no; the home panel is the whole home, and its scenes stay first at home level (scenes R-12.3).
- OQ-23 [resolved]: What does a room or zone entry in the home panel show besides its name (the recording has an icon, an on/off switch for all its lamps and a brightness bar)? Proposed: its name, tinted with the colours of its lamps that are on, and one switch for all its lamps (the lights quick action, quick-actions R-2); no brightness bar and no icons in the first version.
- OQ-24 [resolved]: In which order? Proposed: zones first in the order they were created (zones R-1.4), then rooms alphabetically (rooms R-14).
- OQ-25 [resolved]: On a phone, where is the home panel? Proposed: the same bottom sheet that can be pulled up as the room panel (R-11), with weather and whole-house actions where the designer puts them (app OQ-14).

Update 2026-11-29 (notes/owner-review-update.md). Proposed answers, not yet in the spec:
- OQ-26 [non-blocking]: The home bottom sheet "keeps rooms and zones": do the whole-house actions stay where the designer put them (R-11)? Proposed: yes, unchanged; only the weather page leaves the sheet.
- OQ-27 [non-blocking]: Does a tap on the weather text move the camera or change the home bottom sheet? Proposed: no; the camera stays at home level and the sheet stays as it was.
