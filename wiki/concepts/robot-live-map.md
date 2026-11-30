---
type: concept
title: Robot vacuum live map in the 3D house (idea)
description: Idea for a later version - the robot vacuum's live position, the floor it has already cleaned, and its no-go and no-mop zones shown in the 3D house, with what Home Assistant and the Dreame Vacuum integration can give and what it would take.
tags: [vacuum, robot, map, zones, home-assistant, dreame, viewer, later-version]
status: draft
sources:
  - resource: /components/xiaomi-robot-vacuum-x10.md
  - resource: /concepts/app-design.md
  - resource: https://github.com/Tasshack/dreame-vacuum
  - resource: https://dv.tasshack.com/guide/more/supported-devices
  - resource: https://dv.tasshack.com/guide/map-support
  - resource: https://dv.tasshack.com/guide/entities/map-entities
  - resource: https://dv.tasshack.com/guide/services/map-services
  - resource: https://dv.tasshack.com/guide/services/vacuum-services
generated:
  by: claude-code/claude-opus-5-5
  at: '2026-11-30T13:00:00Z'
---

# Robot vacuum live map in the 3D house (idea)

> **Status: idea for a version after the first.** The owner asked about it on 2026-11-30 and
> wants it filed so it can be planned later. Nothing is built. It is not in the app's specs
> and not in the viewer's acceptance criteria
> (`3d-house-renderer/preview/viewer/ACCEPTANCE.md`).

## What the owner asked

1. **Where the robot is now:** its live position, in the 3D house.
2. **Where it has been:** the floor it has already cleaned in this run. The robot maker's app
   draws the path as lines over its map.
3. **Forbidden spots:** areas the robot must not enter (no-go zones), and areas it must not
   mop (no-mop zones). The kind the owner uses today, set in the robot maker's app: no mopping
   in one room, and no mopping over a rug in another room.

## What Home Assistant can give

Home Assistant's standard `vacuum` entity has state, battery, start, pause and return to dock,
and since 2026.3 `vacuum.clean_area` for chosen rooms ([app design](/concepts/app-design.md)).
It has no map, no position and no zones.

The map needs an integration that knows the robot. For the owner's robot, a Dreame-made
Xiaomi model ([component page](/components/xiaomi-robot-vacuum-x10.md)), that is the
community integration **Dreame Vacuum** (HACS). It is one of the two candidates on the
component page; the choice is still open. Its documentation says (read 2026-11-30):

| Topic | What the documentation says | What it means for twinhaus |
|---|---|---|
| Supported robots | The list has "Mi robot Vacuum X10" (`dreame.vacuum.r2209`) among the Mijia devices, "which can only be added to the Xiaomi Home app". Other X10 models are listed under Dreame | The real robot's model id is checked when Home Assistant is set up (a private fact) |
| Live map | It updates while the robot works: every 3 seconds on most robots, every second on 2026 and newer models | The robot moves in steps; the viewer glides between them |
| Cloud | The map entities exist "only when using a cloud connection" (the Xiaomi account). Connected locally, control and the map-editing calls work, but there is no map | A live map means the cloud connection. That is a decision under [security and privacy](/decisions/0006-security-and-privacy.md) |
| Raw map data | The map comes as a picture (`map` camera). A second camera, `map_data`, gives "live map data for valetudo-card" and is off by default. Robot position, path and zones as plain attributes are not mentioned | twinhaus needs coordinates, not a picture. Whether `map_data` gives them is the first thing to test |
| Cleaning by area | `dreame_vacuum.vacuum_clean_zone` takes rectangles `[x1, y1, x2, y2]`, `vacuum_clean_segment` takes room ids, `vacuum_goto` takes `x` and `y`. Units and origin of the coordinates are not stated | The same coordinates would place the robot and the zones in 3D |
| Forbidden zones | `dreame_vacuum.vacuum_set_restricted_zone` and `vacuum_set_walls` exist, but are "strictly exposed for the use of the Dreame Vacuum Card" and "not intended for end users". Their parameters are not documented | Editing zones from twinhaus would depend on an undocumented call |
| Maps | Up to three saved maps (floors); a temporary map during fast mapping or spot cleaning; map ids can shift when a map is deleted or replaced. After an edit, the saved map is shown until the next cleaning starts | The match between the robot's map and the 3D house belongs to one map and is lost when the robot maps again |

An older version of the documentation, seen only in search results, listed the path, no-go
zones, no-mop zones and virtual walls among the map's parts, and carpets as "not supported
yet". The current documentation does not list the parts one by one. All of this is to be
confirmed on the real robot.

## How it could look in twinhaus

1. **Live position.** The robot's 3D model drives to where the real robot is, instead of the
   general cleaning animation it plays today. It glides between the updates.
2. **Where it has cleaned.** The cleaned floor gets a faint tint, or a soft trail, calmer
   than lines. It clears when a new run starts. Calm, not busy, as the
   [product vision](/concepts/product-vision.md) asks.
3. **Forbidden zones, shown.** No-go and no-mop zones as shaded areas on the floor, each in
   its own tone, readable by day and at night; virtual walls as lines. This is close to the
   room marks the app asked for in viewer 1.7 (`ACCEPTANCE.md`, item 3.4), but for any
   rectangle or line, not whole rooms.
4. **Forbidden zones, edited.** Drag a rectangle on the 3D floor; the app sends it to the
   robot. Only later, once the call is known to be safe (see the risks).

**Matching the two maps.** The robot's map has its own coordinates. The 3D house was traced
partly from that same map ([3D pipeline](/decisions/0004-3d-pipeline.md)), so a one-time
match should work: for example the dock and two room corners, found in both. It would be
stored with the house, privately, like the house files. This is an idea to test, not a
tested method.

## What it would take

- Home Assistant set up with the Dreame Vacuum integration and its cloud connection
  ([roadmap](/concepts/roadmap.md), step 2; the choice on the component page).
- A test of whether `map_data`, or another entity, gives the robot position, the path and the
  zones as coordinates, in which units, and how often.
- A step that matches the two maps, during setup, next to
  [device linking](/concepts/device-linking.md).
- In the app: a change request to the vacuum feature, which today only picks rooms
  (`TwinhausCmp/delivery/Phase_1_Spec/vacuum_Approved.md`).
- In the viewer: new bridge items in a version after 1.7 (robot position, cleaned floor, floor
  areas and lines), accepted like the others in `ACCEPTANCE.md`.

## Risks

- **The owner's phone.** A moving robot makes the viewer draw again and again while it
  cleans. Continuous drawing is when the 3D view went blank on the owner's phone
  ([open investigation](/guides/viewer-crash-on-powervr-phone.md)). It must pass the phone
  test that every viewer version needs (`ACCEPTANCE.md`, 6.1).
- **The cloud.** The live map comes through the robot maker's cloud. The map already goes
  there for the maker's own app, but twinhaus would then depend on it too.
- **The undocumented zone call.** If it replaces all zones at once (not known), sending one
  zone could delete the zones set in the maker's app. Until that is known: show the zones,
  edit them in the maker's app. The zones belong to the robot's map, so the ones set there
  keep working whatever twinhaus does.
- **New maps.** Mapping again, or a second floor, breaks the match with the 3D house.
- **A community integration.** It is maintained by volunteers and can change between
  versions.

## Open questions for the owner

1. Is the cloud connection acceptable for the live map, or does the robot stay local, without
   a map?
2. For the cleaned floor: a faint tint, or a trail?
3. Should twinhaus ever edit the zones, or only show them?

Sources: [Dreame Vacuum on GitHub](https://github.com/Tasshack/dreame-vacuum),
[supported devices](https://dv.tasshack.com/guide/more/supported-devices),
[map support](https://dv.tasshack.com/guide/map-support),
[map entities](https://dv.tasshack.com/guide/entities/map-entities),
[map services](https://dv.tasshack.com/guide/services/map-services),
[vacuum services](https://dv.tasshack.com/guide/services/vacuum-services).
