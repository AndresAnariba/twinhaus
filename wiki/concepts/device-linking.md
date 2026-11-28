---
type: concept
title: Linking Home Assistant devices to the 3D model (proposal)
description: Proposal for how the app matches Home Assistant entities and areas to the devices and rooms of the 3D model during setup, and what happens when devices are added later.
tags: [app, home-assistant, devices, setup, manifest, proposal]
status: draft
sources:
  - resource: /sources/app-design-brief.md
  - resource: /decisions/0003-app-home-assistant-api.md
  - resource: https://developers.home-assistant.io/docs/api/websocket
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T12:22:00Z'
---

# Linking Home Assistant devices to the 3D model (proposal)

**Not decided.** A proposal to the owner's question of 2026-11-28: how do the devices of
Home Assistant become the devices of the 3D model, and what if more devices are added?
Part of the [app design](/concepts/app-design.md).

## The two sides

- **The model** knows devices by their place and look. `manifest.json` lists each one with an
  `id`, a kind (light, climate, media player, vacuum), a room and an `entityId`
  (`3d-house-renderer/spec/manifest.schema.json`).
- **Home Assistant** knows entities by `entity_id`, with a name, a kind (its domain) and an
  area.

Today the `entityId` in the manifest is written by hand into `house.json`. That ties the
model to one Home Assistant installation, and a renamed entity breaks it.

## Proposal

**The link lives in the app, not in the model.** The app stores a table "model device ->
Home Assistant entity" on the phone. The `entityId` in the manifest becomes a first guess.

### During setup

1. The app reads the areas, devices and entities from Home Assistant (the registry lists of
   the WebSocket API).
2. **Rooms first:** each room of the model is matched to an area. The app proposes matches by
   name; the owner confirms or corrects them.
3. **Then devices, room by room.** For each device of the model the app proposes the entities
   of the same kind in the matched area, best name match first.
4. **Confirming is visual.** The 3D view zooms to the device in question. For a lamp, a
   button flashes the real lamp, so the owner sees which one it is.
5. What is left over is shown on both sides: model devices without an entity, and entities
   without a model device.

### One model device, several entities

A ceiling lamp with three bulbs is one device in the model and three lights in Home
Assistant. Two ways, both possible:

- make a light group in Home Assistant and link the group;
- let the app link several entities to one model device and treat them as one.

### A device is added to the home later

- It appears in Home Assistant, and the app shows it at once in the room's device list as
  "not in the model yet". It can be controlled from the list like any other device.
- To see it in 3D, the model is rebuilt with the new device
  (`3d-house-renderer/.claude/skills/add-device/`) and the new artifacts are put into the app.
- **Idea for later:** the app places a plain marker for it in the room, by tapping where it
  stands, until the model has been rebuilt.

### A device is removed or renamed

- Renamed in Home Assistant: the link is kept by the entity's registry id, not by its name,
  where the API gives one.
- Removed: the model device shows as "not linked" and stays in the model until the next
  rebuild.

## What Home Assistant offers for this

| Need | Possible | How |
|---|---|---|
| List areas, devices and entities with their areas | Yes | `config/area_registry/list`, `config/device_registry/list`, `config/entity_registry/list` |
| Flash a lamp to identify it | Yes | `light.turn_on` with `flash: short`, where the lamp supports it |
| Notice new entities | Yes | Subscribing to registry update events |
| Rename from the app | Yes | The registry update commands; needs an administrator's token |

## Privacy

The table holds real entity ids and room names. It stays on the device, in the app's private
storage, and never goes into the repository
([security and privacy](/decisions/0006-security-and-privacy.md)).

## Open questions

1. Should the `entityId` stay in `house.json` and the manifest at all, once the app links?
2. Where is the link table kept when there are two phones: per phone, or in Home Assistant?
3. Is the placed marker for new devices worth building, or is the list entry enough?
