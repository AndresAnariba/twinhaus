# Spec notes: device-linking
OpenSpec-Change: device-linking
Spec (draft): openspec/changes/device-linking/specs/device-linking/spec.md
Spec (after approval): openspec/specs/device-linking/spec.md

## Summary
Links the 3D model to Home Assistant: a setup "Right after login" (skippable, finished
later in Settings) that links rooms to areas first, then devices room by room, confirmed
visually per kind; four linkable kinds; several entities per model device; leftovers on
both sides; devices added, renamed or removed in Home Assistant; "Keep + ask new" after a
rebuild; a plain marker placed by tapping the spot; Settings > Devices and model with
renaming "In Home Assistant" for administrators. For everyone who sets up the app on a phone.
Requirements: 19   Scenarios: 44   openspec validate: PASS

## Notes
- notes/device-linking.md

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Linking setup: rooms | Each room matched to an area, confirmed or corrected (R-6) | not named | loading registries / content; error: see OQ-2; no match: see OQ-3 |
| Linking setup: devices | Room by room, candidates, best name match first, confirmation per kind, 3D zoom (R-7, R-9, R-10) | not named | content |
| Pick from list | Candidates of that kind, best guess first; pick or skip (R-8) | not named | content; empty list: see OQ-6 |
| Leftovers | Model devices without entity, entities without model device (R-12) | not named | empty / content; place: see OQ-14 |
| Devices and model (Settings) | Start the setup, all devices, links, renaming (R-18, R-19) | not named | content; non-administrator: renaming disabled with a note |
| Placing a marker | Open the room, tap the spot; move or remove (R-17) | not named | content |

## Data and integrations mentioned in the notes
- Link table "model device -> Home Assistant entity": in the app, per phone, in the
  phone's private storage; one model device can have several entities; kept by the
  registry id.
- Room link: model room -> Home Assistant area.
- Manifest: rooms and devices, with an entityId per device used as a first guess.
- Home Assistant registries: areas, devices, entities; registry update events for new entities.
- Home Assistant actions: light.turn_on with flash: short (where the lamp supports it);
  a short sound on a speaker; the robot vacuum's locate sound; renaming devices and areas
  (needs an administrator).
- Placed markers: room and spot, kept until the model is rebuilt.
- 3D view: zoom to a device (needs a new bridge call); a tap on a spot inside a room.

## Out of scope
- The Home Assistant setup and the administrator check (feature `ha-connection`).
- The Settings list that hosts this page (feature `settings`).
- Controls by kind and the room panel (features `device-control`, `house-view`).
- Renaming a room from Menu > Rooms (feature `rooms`).
- Rebuilding the model (the renderer, outside the app).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [blocking]: When the user leaves the setup halfway, does finishing it later keep the links confirmed so far and continue where they stopped, or start over?
- OQ-2 [blocking]: When Home Assistant is not reachable or the registries cannot be read during the setup, what does the user see?
- OQ-3 [blocking]: When a room's name matches no area, can the user pick from all areas or skip the room, and if the room is skipped, how are its devices linked?
- OQ-4 [blocking]: When the manifest's entityId and the best name match point to different entities, which is offered first?
- OQ-5 [blocking]: In "Pick from list", are "the candidates of that kind" only those in the room's matched area, or in the whole home?
- OQ-6 [non-blocking]: What counts as "matches well by name", and what is shown when there is no candidate of that kind at all?
- OQ-7 [blocking]: For a lamp that does not support flashing, what does confirming offer (no button, or another signal such as switching it on and off)?
- OQ-8 [non-blocking]: Which short sound does a speaker play, and does what it was playing resume afterwards?
- OQ-9 [non-blocking]: For a lamp with several bulbs, does the flash button flash all its linked entities at once?
- OQ-10 [blocking]: When the entities linked to one model device have different states (one on, one off), what state does the model device show?
- OQ-11 [non-blocking]: Can several entities be linked to a model device of any kind or only to lamps, and can one entity be linked to two model devices?
- OQ-12 [non-blocking]: Can two model rooms be linked to the same area?
- OQ-13 [blocking]: On Settings > Devices and model, can the user change or remove a link afterwards?
- OQ-14 [non-blocking]: Where are the leftovers shown: at the end of the setup, on the Devices and model page, or both?
- OQ-15 [blocking]: Which list is "its room's list" for a device added later (the room panel, Menu > Rooms, Devices and model), and where does a new entity appear whose area is linked to no room or that has no area?
- OQ-16 [blocking]: After a rebuild, when and where does the app ask about the new model devices (at the next start, a banner, Devices and model)?
- OQ-17 [non-blocking]: After a rebuild, what happens to a link whose model device is no longer in the model?
- OQ-18 [blocking]: Where does the user start placing a marker (from a "not in the model yet" device, from the room, from Devices and model), and is the marker tied to that device?
- OQ-19 [blocking]: When the model is rebuilt, is a placed marker always removed, or only when the rebuilt model has that device?
- OQ-20 [non-blocking]: Does tapping a placed marker open the device like a device in the model?
- OQ-21 [blocking]: Renaming a device: is the name changed on the Home Assistant device or on its entity (and on each entity when several are linked)?
- OQ-22 [non-blocking]: Does the app show the model's room and device names or the Home Assistant names, and can a room that is linked to no area be renamed?
- OQ-23 [non-blocking]: When renaming fails (not connected, rejected), does the general rule apply: the old name stays and a short message is shown?
- OQ-24 [non-blocking]: Can a user who is not an administrator run the linking setup?
- OQ-25 [non-blocking]: After the setup is skipped, does the app open at home level, and what does a tap on a not-linked model device do there?
