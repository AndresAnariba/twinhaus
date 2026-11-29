# Spec notes: device-linking
OpenSpec-Change: device-linking
Spec (draft): openspec/changes/device-linking/specs/device-linking/spec.md
Spec (after approval): openspec/specs/device-linking/spec.md

## Summary
Links the 3D model to Home Assistant: a setup "Right after login" (skippable, finished
later in Settings, starts over when left halfway) that links rooms to areas first, then
devices room by room, confirmed visually per kind; four linkable kinds; several entities
per lamp; leftovers on both sides; devices added, renamed or removed in Home Assistant;
"Keep + ask new" after a rebuild, with a banner; a plain marker placed from a "not in the
model yet" device; Settings > Devices and model with relinking, unlinking and renaming
"In Home Assistant" for administrators. For everyone who sets up the app on a phone.
Requirements: 22   Scenarios: 97   openspec validate: PASS

## Notes
- notes/device-linking.md

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Linking setup: rooms | Each room matched to an area, confirmed or corrected; no match: pick any area or skip (R-6) | not named | loading registries / content; error: "Couldn't read your devices from Home Assistant" with Try again and Skip for now (R-20) |
| Linking setup: devices | Room by room, candidates, best name match first, confirmation per kind, 3D zoom (R-5, R-7, R-9, R-10) | not named | content |
| Pick from list | Candidates of that kind, matched area first, then the rest of the home; pick or skip (R-8) | not named | content; empty: "Nothing of this kind in Home Assistant", device skipped (R-8.5, R-8.6) |
| Leftovers | Model devices without entity, entities without model device; at the end of the setup and on Devices and model (R-12) | not named | empty / content |
| Devices and model (Settings) | Start the setup, all devices, links, relink or unlink, "Other devices", renaming (R-13, R-18, R-19) | not named | content; non-administrator: renaming disabled with a note; failed rename: old name and a short message |
| New-devices banner | At the next start after a rebuild: "New devices in the model, link them" (R-16) | not named | content |
| Placing a marker | From a "not in the model yet" device, "Place in the house": open the room, tap the spot; move or remove (R-17) | not named | content |

## Data and integrations mentioned in the notes
- Link table "model device -> Home Assistant entity": in the app, per phone, in the
  phone's private storage; only a lamp can have several entities; one entity links to one
  model device only; kept by the registry id.
- Room link: model room -> Home Assistant area; two rooms can share an area.
- Manifest: rooms and devices, with an entityId per device used as a first guess.
- Home Assistant registries: areas, devices, entities; registry update events for new entities.
- Home Assistant actions: light.turn_on with flash: short (where the lamp supports it),
  otherwise on and off twice and back; a short sound on a speaker (pauses, then resumes
  what was playing); the robot vacuum's locate sound; renaming devices and areas (needs
  an administrator).
- App's own name for a multi-bulb lamp (the group).
- Placed markers: the device, its room and spot, kept until the rebuilt model has that device.
- 3D view: zoom to a device (needs a new bridge call); a tap on a spot inside a room.
- What counts as a good name match: set in the plan (OQ-6).

## Out of scope
- The Home Assistant setup and the administrator check (feature `ha-connection`).
- The Settings list that hosts this page (feature `settings`).
- Controls by kind and the room panel (features `device-control`, `house-view`).
- Renaming a room from Menu > Rooms (feature `rooms`).
- Rebuilding the model (the renderer, outside the app).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Setup left halfway: "Restart", it starts over; links confirmed earlier are kept and only offered again (R-1.4, R-1.7, R-1.8).
- OQ-2 [resolved]: Home Assistant unreadable: "Couldn't read your devices from Home Assistant" with Try again and Skip for now (R-20).
- OQ-3 [resolved]: Room without a match: pick any area or skip; its devices matched from all entities of that kind (R-6.5 to R-6.7).
- OQ-4 [resolved]: House file's entity first if it exists in Home Assistant, otherwise the name match (R-5).
- OQ-5 [resolved]: "Pick from list": matched area first, then the rest of the home (R-8.4).
- OQ-6 [resolved]: Good name match set in the plan; no candidate: "Nothing of this kind in Home Assistant", device skipped (R-8.5, R-8.6).
- OQ-7 [resolved]: Lamp that can't flash: on and off twice, then back to how it was (R-10.5, R-10.6).
- OQ-8 [resolved]: Speaker sound pauses, then resumes what was playing (R-10.8, R-10.9).
- OQ-9 [resolved]: A multi-bulb lamp flashes all its bulbs (R-10.7).
- OQ-10 [resolved]: Bulbs differ: shown on, at the brightness and colour of the bulbs that are on (R-11.4, R-11.5).
- OQ-11 [resolved]: Only lamps take several entities; one entity links to one model device only (R-11.6, R-11.7).
- OQ-12 [resolved]: Two model rooms can be linked to the same area (R-6.8).
- OQ-13 [resolved]: Tap a device on Devices and model to relink or unlink it (R-18.3, R-18.4).
- OQ-14 [resolved]: Leftovers at the end of the setup and on Devices and model (R-12.3, R-12.4).
- OQ-15 [resolved]: Room's panel and Menu > Rooms; no area or an area linked to no room: "Other devices" (R-13).
- OQ-16 [resolved]: Banner at the next start, opens linking for the new devices only (R-16.3, R-16.4).
- OQ-17 [resolved]: Link of a model device that is gone is dropped; the entity shows as "not in the model yet" (R-16.5, R-16.6).
- OQ-18 [resolved]: Placing starts from a "not in the model yet" device, "Place in the house"; the marker is that device (R-17.4, R-17.5).
- OQ-19 [resolved]: Marker removed only when the rebuilt model has that device; the link moves to it (R-17.6 to R-17.8).
- OQ-20 [resolved]: Tapping a marker opens the device like a device in the model (R-17.9).
- OQ-21 [resolved]: Renaming changes the Home Assistant device's name; a multi-bulb lamp: the app's name for the group plus each device; the group name is stored in the app and needs an administrator (R-19.1, R-19.4, R-19.5, R-19.8, R-19.9).
- OQ-22 [resolved]: The app shows Home Assistant names; a room linked to no area shows the model's name and cannot be renamed (R-21, R-19.10).
- OQ-23 [resolved]: Failed rename keeps the old name with a short message (R-19.6, R-19.7).
- OQ-24 [resolved]: Non-administrators can link; only renaming is disabled (R-1.6, R-19.3).
- OQ-25 [resolved]: Skipping opens home level; tapping a not-linked model device offers "Link this device" (R-1.5, R-22).
