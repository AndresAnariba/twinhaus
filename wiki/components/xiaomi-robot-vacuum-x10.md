---
type: component
title: Xiaomi Robot Vacuum X10
description: A Dreame-made Xiaomi robot vacuum, integrated into Home Assistant through Xiaomi Home or the Dreame Vacuum HACS integration, and the source of the vacuum map used as a layout reference.
tags: [xiaomi, dreame, vacuum, device, floor-plan]
status: stable
sources:
  - resource: /sources/planning-brief.md
  - resource: https://dv.tasshack.com/guide/more/supported-devices
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-30T13:00:00Z'
---

# Xiaomi Robot Vacuum X10

The Xiaomi Robot Vacuum X10 is manufactured by Dreame. That matters for the choice of
integration: Dreame-made models are served by Dreame-specific integrations.

## Connection

Two candidates, both installed through HACS
([backend decision](/decisions/0001-backend-home-assistant-os.md)):

| Integration | Notes |
|---|---|
| Xiaomi Home | Xiaomi's own integration; uses the Xiaomi account |
| Dreame Vacuum | Community integration for Dreame-made vacuums; known for map and room support |

Which one is used is still open and will be decided after testing.

## In Home Assistant

- A `vacuum` entity: state (cleaning, docked, returning, error), battery level, start, pause,
  return to dock. Room cleaning and map entities depend on the integration.
- The Dreame Vacuum documentation lists this robot as "Mi robot Vacuum X10"
  (`dreame.vacuum.r2209`), a Mijia device. Its live map (position, path, zones) is available
  only with the cloud connection. What a live map could do in the 3D house, for a later
  version: [robot vacuum live map](/concepts/robot-live-map.md).

## In twinhaus

- Device `type`: `vacuum`. Example entity ID in public files: `vacuum.example_robot`.
- It is one of the four device families in the [product vision](/concepts/product-vision.md).
  The vision does not yet define vacuum controls beyond it being a controllable device.
- **Second role: layout reference.** The map the vacuum made of the home is one of the inputs
  for tracing walls and rooms into `house.json`, next to the floor plan
  ([3D pipeline](/decisions/0004-3d-pipeline.md)). A vacuum map shows the reachable floor
  area, so furniture appears as obstacles and wall thickness is not visible. It is good for
  room proportions and door positions, and must be reconciled with the floor plan and tape
  measurements.

The map export is private and lives in `3d-house-renderer/references/house-plan/`.
The real entity ID and dock location are in `wiki/private/`.
