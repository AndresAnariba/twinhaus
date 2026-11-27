---
type: decision
title: Backend is Home Assistant OS on a Raspberry Pi 3 Model B+
description: Home Assistant OS (64-bit) on a Raspberry Pi 3 Model B+ is the smart-home backend to start with, with a possible later move to Home Assistant Green.
tags: [home-assistant, backend, hardware]
status: stable
decision_status: accepted
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# 0001: Backend is Home Assistant OS on a Raspberry Pi 3 Model B+

## Context

The app needs one API for four ecosystems: [Homematic IP](/components/homematic-ip.md),
[Philips Hue](/components/philips-hue.md), [Sonos](/components/sonos.md) and a
[Xiaomi robot vacuum](/components/xiaomi-robot-vacuum-x10.md). Talking to each vendor
directly from a mobile app would mean four integrations, four auth schemes and no shared
state model.

## Decision

Use [Home Assistant](/components/home-assistant.md) as the single backend.

- Install **Home Assistant OS, 64-bit**, on a **Raspberry Pi 3 Model B+** to start.
- Integrations:
  - Philips Hue (local, via the Hue Bridge)
  - Sonos (local)
  - Homematic IP Cloud (the radiators are connected through the Access Point, which is cloud-only)
  - Xiaomi Home, or Dreame Vacuum from HACS, for the robot vacuum (to be chosen when it is set up)
- The app talks only to Home Assistant, see
  [app to Home Assistant API](/decisions/0003-app-home-assistant-api.md).

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Vendor APIs directly from the app | No extra hardware | Four integrations and auth flows, no unified state, cloud-only for several vendors |
| Home Assistant Container on other hardware | Flexible | No add-ons (the Tailscale add-on is part of [remote access](/decisions/0002-remote-access-tailscale.md)), more maintenance |
| Home Assistant Green from day one | Supported hardware, more headroom | Costs money before the concept is proven |

## Consequences

- The Pi 3 B+ has 1 GB of RAM. It is enough to start but leaves little headroom for add-ons
  and HACS integrations. Keep the add-on list short.
- Migration path: full backup, then restore on a Home Assistant Green. Entity IDs survive a
  backup/restore, so the app and `house.json` do not change.
- Radiator control depends on the Homematic IP cloud being reachable.

## Corrections

- 2026-11-27: the board is a Raspberry Pi 3 Model **B+**, not a Model B as first recorded
  from the planning brief. Confirmed by the owner. The decision itself is unchanged: same
  1 GB of RAM and the same Home Assistant OS image.

## Open questions

- Xiaomi Home versus Dreame Vacuum (HACS) for the vacuum: decide after testing which one
  exposes the map and room cleaning reliably.
