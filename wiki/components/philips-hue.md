---
type: component
title: Philips Hue (lights)
description: Philips Hue lights, controlled locally through the Hue Bridge and exposed in Home Assistant as light entities with brightness, color and color temperature.
tags: [philips-hue, lighting, light, device]
status: stable
resource: https://www.home-assistant.io/integrations/hue/
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Philips Hue (lights)

## Connection

- Lights are paired with a **Hue Bridge** on the home network.
- [Home Assistant](/components/home-assistant.md) uses the **Philips Hue** integration, which
  talks to the bridge **locally** and receives state updates by push
  ([backend decision](/decisions/0001-backend-home-assistant-os.md)).

## In Home Assistant

- Each lamp (and each Hue room or zone, if enabled) is a `light` entity.
- Relevant state: on/off, `brightness`, color (`hs_color` / `rgb_color` / `xy_color`),
  `color_temp_kelvin`, and `supported_color_modes`, which tells whether a lamp supports
  color, only white temperature, or only dimming.

## In twinhaus

- Device `type`: `light`. Example entity ID in public files: `light.example_lamp`.
- Lights are the most demanding device type in the
  [product vision](/concepts/product-vision.md): tap toggles; a sheet sets brightness, color
  and color temperature; **the 3D lamp lights up in exactly the chosen color and brightness,
  live**.
- That is why lamps are separate device models with an emitter definition (position, color,
  intensity range, radius) in `house.json` and `manifest.json`, and are not baked into the
  house lighting ([3D pipeline](/decisions/0004-3d-pipeline.md)).
- The control sheet must respect `supported_color_modes`: no color picker for a
  white-only lamp.
- Each real lamp model (arc lamp, pendant, spot, strip, ...) gets its own device model, made
  to resemble the real one from photos.

The real lamps, their rooms and entity IDs are listed in `wiki/private/`.
