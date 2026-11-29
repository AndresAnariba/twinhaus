# Spec notes: rooms
OpenSpec-Change: update-rooms
Spec (draft): openspec/changes/update-rooms/specs/rooms/spec.md (delta on the archived spec)
Spec (after approval): openspec/specs/rooms/spec.md

## Summary
Menu > Rooms, in the owner's words: "there you can see all rooms, see their devices with
their current states, and scenes. You can also add scenes which would be specific for this
room. (Like in philips hue app i sent you)." Devices listed there can be controlled there
(OQ-24 of notes/_app.md); renaming a room is also possible here, "In Home Assistant", for
administrators. A device added later appears in its room's list as "not in the model yet".
Without a connection: last known states, greyed, controls disabled. For everyone who uses
the app; the list is second to the 3D house.
Update 2026-11-29 (reopened, not a change request): a lamp in Menu > Rooms is shown in its
current colour, as in the room panel (R-15.2, device-control R-23). Scenes are now kept in Home
Assistant (scenes R-1); nothing in this spec named where they are kept. A room's header is
tinted with its lamps that are on (R-26); still no room switch or slider (OQ-12).
Requirements: 26   Scenarios: 52   openspec validate --strict: PASS (change update-rooms)

## Notes
- notes/home-panel-update.md (2026-11-29: lamps in their current colour "inside the room")
- notes/shared-storage-update.md (2026-11-29: scenes kept in Home Assistant)
- notes/rooms.md (owner delegated; handed over from notes/_app.md and the wiki)
- notes/_app.md (menu list, OQ-24, menu answers, no Scenes entry, OQ-1)
- notes/device-linking.md (renaming "In Home Assistant", OQ-15, OQ-22, OQ-23, OQ-12)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Rooms | All rooms (R-1) | not named | content; layout: designer decides (OQ-3); alphabetical (R-14) |
| A room in Rooms | Header tinted with its lamps that are on (R-26); devices with states, controls, scenes, add a scene, rename, "Show in the house" (R-2 to R-11, R-15 to R-20, R-23, R-24) | not named | content; empty: R-20; not connected: greyed, controls disabled, banner (R-12, R-25) |
| Rename a room | New name for the room's area (R-8 to R-10, R-21, R-22) | not named | content; non-administrator: disabled with a note; error: old name kept with a short message |

## Data and integrations mentioned in the notes
- Room: model room, linked to a Home Assistant area; shown with the area's name.
- Device: model device and its Home Assistant entity; current state; "not in the model yet"
  for a device added later in Home Assistant.
- Scene: kept in Home Assistant and shared by every phone of the house (scenes R-1, update 2026-11-29); belongs to one room or to a zone.
- Home Assistant: state changes of devices; commands to devices; renaming an area
  (area registry, needs an administrator's token).

## Out of scope
- Device controls by kind and the device summaries (feature `device-control`).
- Creating, editing and applying scenes in detail (feature `scenes`).
- Zones, including the built-in "Whole home" zone (feature `zones`).
- Linking, the Devices and model page and "Other devices" (feature `device-linking`).
- The connection, its banner and reconnecting (feature `ha-connection`).
- Room one-tap actions in the room panel (feature `quick-actions`); in Rooms there are no one-tap actions, no on/off and brightness for all lamps of a room, and no list of the automations that use a room in the first version (OQ-12).

## Open questions
(all resolved 2026-11-29: the proposed answers were accepted, notes/rooms.md "Answers"; each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Which rooms are listed? Proposed: the rooms of the 3D model; a room linked to no area is listed with its model name, and devices without a room stay under "Other devices" in Devices and model only.
- OQ-2 [resolved]: In which order are the rooms listed? Proposed: alphabetically by name.
- OQ-3 [resolved]: What does a room show in the list, and what summary does each device show? Proposed: the designer decides the layout (a list of rooms, a room opens its own page); each device shows the same short summary as in the room panel.
- OQ-4 [resolved]: Does tapping a device in Rooms open its full controls there or switch to the 3D house at device level? Proposed: it opens the same device controls as the room panel, on top of Rooms, without leaving it.
- OQ-5 [resolved]: A change made in Rooms: does the 3D model follow it too? Proposed: yes, the model shows the new state as well, so it is right when the user goes back to Home.
- OQ-6 [resolved]: Can a scene be applied from Rooms? Proposed: yes, tapping a scene applies it, as in the room panel.
- OQ-7 [resolved]: Can a room's scenes be edited, renamed and deleted from Rooms? Proposed: yes, each room manages its own scenes here; how is in the `scenes` spec.
- OQ-8 [resolved]: What does a room with no devices or no scenes show? Proposed: "No devices in this room yet" and "No scenes yet" next to adding a scene.
- OQ-9 [resolved]: Which new names are refused when renaming a room? Proposed: an empty name, and a name another area already has, are refused with a short message.
- OQ-10 [resolved]: Two rooms linked to the same area (device-linking OQ-12): renaming one renames the area. Proposed: both rooms then show the new name, and the rename screen says so before saving.
- OQ-11 [resolved]: What does a device that Home Assistant reports as unavailable show? Proposed: "Unreachable", with its control disabled, as in the lamp app.
- OQ-12 [resolved]: Does a room in Rooms also offer the room one-tap actions, an on/off and brightness for all its lamps, or the automations that use it? Proposed: no, not in the first version; the one-tap actions stay in the room panel.
- OQ-13 [resolved]: Can the user jump from a room in Rooms to that room in the 3D house? Proposed: yes, "Show in the house" opens Home at that room's level.
- OQ-14 [resolved]: Does Rooms show the connection banner when Home Assistant cannot be reached? Proposed: yes, the same banner as everywhere else in the app.

Update 2026-11-29 (notes/home-panel-update.md; the owner delegated open decisions to the orchestrator):
- OQ-15 [resolved] (accepted as proposed, orchestrator, owner delegated, 2026-11-29; R-26): The recording's room page has a header tinted with the colours of the room's lamps that are on, a room on/off switch and one brightness slider. Does a room in Menu > Rooms get them, changing OQ-12 ("no on/off and brightness for all lamps of a room")? Proposed: only the tinted header (as device-control OQ-21); OQ-12 stays, no room switch or slider in the first version.
