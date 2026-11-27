---
type: component
title: Homematic IP (radiators)
description: Homematic IP radiator thermostats, connected through the cloud-based Access Point and exposed in Home Assistant as climate entities.
tags: [homematic-ip, heating, climate, device]
status: stable
resource: https://www.home-assistant.io/integrations/homematicip_cloud/
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Homematic IP (radiators)

Homematic IP is eQ-3's smart-home system. In this setup it controls the radiators
("Heizung") with radiator thermostats.

## Connection

- The devices are paired with a **Homematic IP Access Point**. The Access Point has no local
  API; it works through the Homematic IP **cloud**.
- [Home Assistant](/components/home-assistant.md) uses the **Homematic IP Cloud**
  integration ([backend decision](/decisions/0001-backend-home-assistant-os.md)).
- Consequence: radiator control needs internet access, and state changes arrive with cloud latency.
- A local alternative would need different hardware (a CCU-type central unit) and is not planned.

## In Home Assistant

- Thermostats and heating groups appear as `climate` entities.
- Relevant state: current temperature, target temperature, HVAC mode/action, and where
  available valve position.

## In twinhaus

- Device `type`: `climate`. Example entity ID in public files: `climate.example_radiator`.
- The [product vision](/concepts/product-vision.md) requires that radiators show and set
  temperature, look like the real radiators, and are subtly highlighted while heating.
- Each radiator is a separate device model placed from `manifest.json`
  ([3D pipeline](/decisions/0004-3d-pipeline.md)).

The real radiators, their rooms and entity IDs are listed in `wiki/private/`.
