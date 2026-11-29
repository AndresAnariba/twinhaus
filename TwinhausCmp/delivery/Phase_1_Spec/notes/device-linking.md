---
topic: device-linking
updated: 2026-11-29
---

## Said
- (2026-11-29) When the linking setup runs: "Right after login": straight after the Home Assistant setup; it can be skipped and finished later in Settings. (Chosen in a form)
- (2026-11-29) Confirming devices other than lamps: "Per kind": a speaker plays a short sound, the robot plays its locate sound, a radiator by name and room. (Chosen in a form)
- (2026-11-29) A lamp with several bulbs (one model device, several Home Assistant entities): "App links many": several entities linked to one model device; the app treats them as one. (Chosen in a form)
- (2026-11-29) Renaming a device or room in the app: "In Home Assistant": changes the real name in Home Assistant (needs an administrator). (Chosen in a form)
- (2026-11-29) Placing a marker for a device the model does not have: "Tap where it is": open the room, tap the spot; a plain marker appears there until the model is rebuilt; it can be moved or removed. (Chosen in a form)
- (2026-11-29) Which entities can be linked: "Four kinds": lamps, radiators, speakers, robot vacuum. (Chosen in a form)
- (2026-11-29) When nothing matches well by name: "Pick from list": the candidates of that kind, best guess first; the user picks or skips. (Chosen in a form)
- (2026-11-29) When the model is rebuilt with new devices: "Keep + ask new": existing links stay; the app asks only about new model devices. (Chosen in a form)

## Handed over
- From `../../../../wiki/concepts/device-linking.md`, "Proposal" (the owner said "Yes" to it as it stands, notes/_app.md 2026-11-28): the link table "model device -> Home Assistant entity" lives in the app; the manifest's entityId is a first guess; setup reads areas, devices and entities from the registries; rooms first, each room matched to an area by name, confirmed or corrected; then devices room by room, entities of the same kind in the matched area, best name match first; confirming is visual: the 3D view zooms to the device, a button flashes a real lamp; leftovers shown on both sides (model devices without entity, entities without model device); a device added later appears at once in its room's list as "not in the model yet" and can be controlled from the list; renamed in Home Assistant: the link is kept by the registry id; removed: the model device shows as "not linked" until the next rebuild. Its "Idea for later" (placed marker) is now in, per notes/_app.md OQ-8.
- From `notes/_app.md` (2026-11-28): the link table is kept per phone, in the phone's private storage; a second phone links again. Settings > Devices and model: setup flow, all devices, links, renaming devices and rooms.
- From `notes/ha-connection.md` (2026-11-29): a user who is not an administrator: renaming disabled with a short note why.
- From the wiki page, "What Home Assistant offers": flashing a lamp uses light.turn_on with flash: short where the lamp supports it; new entities noticed by subscribing to registry update events.

## Answers
- OQ-1 (leaving the linking setup halfway): "Restart": it starts over. (Chosen in a form, 2026-11-29)
- OQ-3 (a model room that matches no area): "Pick any area": choose from all areas, or skip the room; its devices are then matched from all entities of that kind. (Chosen in a form, 2026-11-29)
- OQ-4 (first guess for a device): "House file": the house file's entity first if it exists in Home Assistant; otherwise the name match. (Chosen in a form, 2026-11-29)
- OQ-5 ("Pick from list" scope): "Area, then all": the matched area's entities of that kind first, then the rest of the home. (Chosen in a form, 2026-11-29)
- OQ-2 (Home Assistant unreachable or lists unreadable during setup): "Message + retry": "Couldn't read your devices from Home Assistant" with Try again and Skip for now. (Chosen in a form, 2026-11-29)
- OQ-7 (a lamp that can't flash): "On/off blink": switch it on and off twice, then back to how it was. (Chosen in a form, 2026-11-29)
- OQ-10 (linked bulbs differ): "On if any on": shown on, at the brightness and colour of the bulbs that are on. (Chosen in a form, 2026-11-29)
- OQ-13 (changing links later): "Change + remove": tap a device on Devices and model to relink or unlink it. (Chosen in a form, 2026-11-29)
- OQ-15 (where a later device appears): "Room lists": in its room's panel and in Menu > Rooms; without an area, or with an area linked to no room, under "Other devices" in Devices and model. (Chosen in a form, 2026-11-29)
- OQ-16 (after a rebuild): "Banner": at the next start, "New devices in the model, link them"; opens linking for those only. (Chosen in a form, 2026-11-29)
- OQ-18 (placing a marker): "From the device": from a "not in the model yet" device, "Place in the house"; the marker is that device. (Chosen in a form, 2026-11-29)
- OQ-19 (markers on rebuild): "When modelled": removed only when the rebuilt model has that device; the link moves to it. (Chosen in a form, 2026-11-29)
- OQ-21 (renaming a device): "The device": the Home Assistant device's name; for a multi-bulb lamp, the app's name for the group plus each device. (Chosen in a form, 2026-11-29)
- Defaults accepted in a form (2026-11-29): OQ-9 a multi-bulb lamp flashes all its bulbs, OQ-8 a speaker's sound pauses then resumes what was playing; OQ-14 leftovers shown at the end of the setup and on Devices and model; OQ-22 the app shows Home Assistant names, OQ-23 a failed rename keeps the old name with a short message; OQ-24 non-administrators can link, only renaming is disabled.
- OQ-11, OQ-12, OQ-17, OQ-20, OQ-6, OQ-25: asked in a form (2026-11-29), "[No preference]" for each.
- Decided by the orchestrator (owner delegated, 2026-11-29), after "[No preference]" answers:
  - OQ-11: only lamps take several entities; one entity links to one model device only.
  - OQ-12: yes, two model rooms can be linked to the same area (an open plan).
  - OQ-17: after a rebuild, a link whose model device is gone is dropped; the entity shows as "not in the model yet".
  - OQ-20: tapping a placed marker opens the device like a device in the model.
  - OQ-6: what counts as a good name match is set in the plan; when there is no candidate of that kind: "Nothing of this kind in Home Assistant", and the device is skipped.
  - OQ-25: skipping the setup opens home level; tapping a not-linked model device offers "Link this device".
- Decided by the orchestrator (owner delegated, 2026-11-29): a room linked to no area cannot be renamed and shows the model's name; the name of a multi-bulb group is stored in the app and renaming it also needs an administrator; "Restart" keeps links confirmed earlier and only offers them again.
