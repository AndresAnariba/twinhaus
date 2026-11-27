---
type: component
title: Home Assistant
description: The open-source smart-home hub that twinhaus uses as its only backend and API.
tags: [home-assistant, backend, api]
status: stable
resource: https://www.home-assistant.io/
sources:
  - resource: https://developers.home-assistant.io/docs/api/rest/
  - resource: https://developers.home-assistant.io/docs/api/websocket/
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Home Assistant

Home Assistant integrates devices from many vendors behind one state model and one API.
twinhaus talks only to Home Assistant, never to vendor APIs
([backend decision](/decisions/0001-backend-home-assistant-os.md)).

## Concepts twinhaus relies on

| Concept | Meaning | Use in twinhaus |
|---|---|---|
| Entity | One controllable or observable thing, identified by an entity ID such as `light.example_lamp` | Each device in `house.json` and `manifest.json` carries an `entityId` |
| Domain | The first part of the entity ID: `light`, `climate`, `media_player`, `vacuum` | Maps to the device `type` |
| State and attributes | Current value plus details (brightness, color, temperature, media title) | Drives glow, highlights and the control sheets |
| Service (action) | A command such as `light.turn_on` with parameters | Sent on tap and from the control sheets |
| Area | A room grouping in Home Assistant | Each room in `house.json` has an `haArea` |

## API

- **REST** under `/api/`: read states, call services.
- **WebSocket** under `/api/websocket`: authenticate, subscribe to `state_changed` events, call services.
- **Authentication:** a long-lived access token created in the user profile, sent as a bearer token.

How the app uses them: [API decision](/decisions/0003-app-home-assistant-api.md).

## Installation used here

Home Assistant OS (64-bit) on a Raspberry Pi 3 Model B+, add-ons for
[Tailscale](/components/tailscale.md). Integrations:
[Philips Hue](/components/philips-hue.md), [Sonos](/components/sonos.md),
[Homematic IP](/components/homematic-ip.md),
[Xiaomi robot vacuum](/components/xiaomi-robot-vacuum-x10.md). Steps are in the
[setup checklist](/guides/home-assistant-setup-checklist.md).

## Privacy

The instance URL, tokens, entity IDs and area names of the real installation are private
and live in `wiki/private/` ([security decision](/decisions/0006-security-and-privacy.md)).
