# Spec notes: device-linking
OpenSpec-Change: update-device-linking
Spec (draft): openspec/changes/update-device-linking/specs/device-linking/spec.md (delta on the archived spec)
Spec (after approval): openspec/specs/device-linking/spec.md

## Summary
Links the 3D model to Home Assistant: a setup "Right after login" (skippable, finished
later in Settings, starts over when left halfway) that links rooms to areas first, then
devices room by room, confirmed visually per kind; four linkable kinds; several entities
per lamp; leftovers on both sides; devices added, renamed or removed in Home Assistant;
"Keep + ask new" after a rebuild, with a banner; a plain marker placed from a "not in the
model yet" device; Settings > Devices and model with relinking, unlinking and renaming
"In Home Assistant" for administrators. For everyone who sets up the app on a phone.
Update 2026-11-29 (reopened, not a change request): the links are kept in Home Assistant and
shared by every phone of the house; a second phone no longer links again (R-3 removed, replaced
by R-23); placed markers are shared too (R-24). The setup runs only when no links exist yet
(R-1 removed, replaced by R-25); non-administrators use the shared links and cannot change them
(R-26); the group name is shared (R-19.11); last save wins (R-27); no link changes offline
(R-28). The spec's Purpose line still says "keeps those
links on the phone"; it is fixed by hand when the change is approved.
Requirements: 26   Scenarios: 112   openspec validate --strict: PASS (change update-device-linking)

## Notes
- notes/device-linking.md
- notes/shared-storage-update.md (2026-11-29: links and placed markers kept in Home Assistant)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Linking setup: rooms | Each room matched to an area, confirmed or corrected; no match: pick any area or skip (R-6) | not named | loading registries / content; error: "Couldn't read your devices from Home Assistant" with Try again and Skip for now (R-20) |
| Linking setup: devices | Room by room, candidates, best name match first, confirmation per kind, 3D zoom (R-5, R-7, R-9, R-10) | not named | content |
| Pick from list | Candidates of that kind, matched area first, then the rest of the home; pick or skip (R-8) | not named | content; empty: "Nothing of this kind in Home Assistant", device skipped (R-8.5, R-8.6) |
| Leftovers | Model devices without entity, entities without model device; at the end of the setup and on Devices and model (R-12) | not named | empty / content |
| Devices and model (Settings) | Start the setup, all devices, links, relink or unlink, "Other devices", renaming (R-13, R-18, R-19, R-25.9) | not named | content; non-administrator: setup, relinking, unlinking and renaming disabled with a note (R-26, R-19.3); not connected: relink and unlink disabled (R-28); failed rename: old name and a short message |
| New-devices banner | At the next start after a rebuild: "New devices in the model, link them" (R-16) | not named | content |
| Placing a marker | From a "not in the model yet" device, "Place in the house": open the room, tap the spot; move or remove (R-17) | not named | content |

## Data and integrations mentioned in the notes
- Links "model device -> Home Assistant entity": kept in Home Assistant, shared by every phone
  of the house (R-23; handed over: one label per model device, named by the model device's id,
  put on the linked entities); each phone keeps a copy for offline use; only a lamp can have
  several entities; one entity links to one model device only; kept by the registry id.
  Feasibility (labels since Home Assistant 2024.4) to confirm in the plan.
- Room link: model room -> Home Assistant area; two rooms can share an area.
- Manifest: rooms and devices, with an entityId per device used as a first guess.
- Home Assistant registries: areas, devices, entities; registry update events for new entities.
- Home Assistant actions: light.turn_on with flash: short (where the lamp supports it),
  otherwise on and off twice and back; a short sound on a speaker (pauses, then resumes
  what was playing); the robot vacuum's locate sound; renaming devices and areas (needs
  an administrator).
- App's own name for a multi-bulb lamp (the group).
- Placed markers: the device, its room and spot, kept until the rebuilt model has that device;
  kept in Home Assistant with the device's link and shared (R-24; handed over: the position in
  the description of the device's link label).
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

Update 2026-11-29 (notes/shared-storage-update.md; the owner delegated open decisions to the orchestrator). All resolved 2026-11-29: the proposed answers were accepted (notes/shared-storage-update.md, Answers): OQ-26: R-26 (replaces R-1.6 and OQ-24's "non-administrators can link"); OQ-27: R-25.1, R-25.8, R-25.9; OQ-28: R-19, R-19.11; OQ-29: R-27; OQ-30: R-28.
- OQ-26 [resolved]: Links now live in Home Assistant, which may let only administrators change them, but R-1.6 and OQ-24 say a user who is not an administrator can link. Which holds? Proposed: a non-administrator sees and uses the shared links; the linking setup, relinking, unlinking and placing markers are disabled with a short note why (R-1.6 then changes).
- OQ-27 [resolved]: On a phone that connects to a Home Assistant where links already exist, does the linking setup still start right after login (R-1.1)? Proposed: no; the app opens at home level with the shared links, and Settings > Devices and model still offers the setup.
- OQ-28 [resolved]: Is the multi-bulb lamp's group name (R-19.8, "stored in the app") shared too? Proposed: yes, kept in Home Assistant with the lamp's link, so every phone shows the same name.
- OQ-29 [resolved]: Two phones change the same link or marker. Which change counts? Proposed: the last one saved; the other phone shows it as soon as Home Assistant reports it.
- OQ-30 [resolved]: Can links be changed while Home Assistant is not reachable? Proposed: no; relinking, unlinking and placing markers are disabled until it is reachable again; the phone's copy keeps the 3D house working.
