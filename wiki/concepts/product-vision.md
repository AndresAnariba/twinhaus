---
type: product-vision
title: Product vision
description: The owner's requirements for twinhaus, the north star for every design, modelling and QA decision.
tags: [vision, requirements, north-star]
status: stable
sources:
  - resource: /sources/planning-brief.md
generated:
  by: human:owner
  at: '2026-11-28T12:22:00Z'
---

# Product vision

These are the owner's own requirements, recorded in full and unchanged. They are the north
star for every folder: every design, modelling and QA decision must be checked against this
page. Change it only when the owner says so.

Source: [planning brief](/sources/planning-brief.md). Related: [3D pipeline](/decisions/0004-3d-pipeline.md),
[3D display layer](/decisions/0005-3d-display-layer.md),
[smart-home devices](/components/index.md),
[how the vision is used in QA](/concepts/vision-checklist.md).

## What I want

- One app that controls my whole smart home: Homematic IP radiators ("Heizung"), Philips Hue lights, Sonos speakers, Xiaomi X10 robot vacuum. It has a classic dashboard AND a 3D view.
- The 3D view is an **interactive 3D dollhouse of my real house**. It must be recognizable and accurate, but it does NOT need every chair, decoration, book or small object.
- What must be there:
  - The important architectural features: walls, room layout, doors, windows.
  - All my smart devices.
  - Important furniture that makes each room recognizable: sofa/couch, bed, dining table, kitchen counters, wardrobes and similar. Nothing more.
- **Every connected device must look like it does in real life:** my actual lamps, radiators and speakers, modelled after my photos. Devices must be visually prominent.
- **Interaction:**
  - Tapping a lamp turns it on/off.
  - A menu/sheet opens where I can adjust it precisely: brightness, color, color temperature.
  - The 3D lamp lights up in exactly the color and brightness I choose, live, as I adjust it.
  - Radiators show and set temperature.
  - Speakers show what's playing and control volume and playback.
- **Design: simple and minimalist.** It should feel like a premium smart-home app, not a 3D game.

### Additions from the owner (2026-11-27)

- I want the lamps in the model, and **when a lamp is turned on it should look like the lamp is really on**: it casts light with shadows, in the color and intensity of the light bulb.
- **A small animation when a speaker or a radiator is on.**
- **Tapping the room that is open zooms all the way back out** to the whole house.
- **Tilt with two fingers.** Dragging two fingers up or down changes the angle freely, anywhere between the view from straight above and the view parallel to the floor, and it stays where the fingers stop. The app starts on the isometric angle.
- **Day and night with the real sun** (parked until the app is connected to Home Assistant): night at the real sundown, and by day shadows that fall in the real direction. Details: [day and night with the real sun](/concepts/day-night-lighting.md).
- **Ceiling lamps show their light, not themselves.** In the view of the whole house a ceiling lamp that is on shows its light and shadows only. The lamp itself appears when its room is selected.
- **A lamp does not change the look of other lamps.** Switching one lamp on or off leaves the others as they are.
- **A button for day and night.** (Following the real sun stays the parked idea above.)
- **Later: grass around the house and the real weather, visible** (wind, sun, rain, snow), together with the day and night idea above. Parked until Home Assistant is connected.
- **It should feel like a super premium app.**
- **Pinch to zoom, with limits.** Never further out than the view it started with, and with a cap when zooming in. **A double tap while zoomed in** returns to the starting zoom.

### Additions from the owner (2026-11-28)

- **The app's screens and features** (three levels home, room and device with a control panel, one-tap actions for a room and the whole house, the weather, scenes, automations, a device list, an assistant with voice, phone and tablet) are collected in the [app design](/concepts/app-design.md).

## Look of the model

- A stylized architectural model: clean walls, recognizable room layouts, simplified furniture, tasteful warm colors, soft natural shadows.
- Style reference: an isometric cutaway with white/light walls, warm wood floors and furniture, soft daylight shadows and a calm, airy feel. The image goes in `3d-house-renderer/references/style/`. It's AI-generated, so use it for mood, materials and lighting only, not for geometry.

| Element | Direction |
|---|---|
| House | Warm, realistic colors, simplified geometry |
| Furniture | Essentials only |
| Interface | Minimal, elegant |
| Lighting | Soft, natural shadows |
| Device indicators | Subtle visual feedback |
| Camera | Fixed isometric by default, optional rotation |

## Navigation and screens

1. **Home view (the complete dollhouse):**
   - I see all rooms at once from a fixed isometric camera (orthographic, 45° azimuth, ~35° elevation), with walls cut at ~1 m so every room is visible.
   - Device states are shown directly in the model: active lights glow, heating and playing speakers are subtly highlighted.
   - Tapping a room opens it.
2. **Room view:**
   - The camera smoothly moves/zooms into the selected room.
   - Camera-facing walls fade out and the other rooms dim.
   - I see the room's important furniture and all its controllable devices in more detail.
   - The room has its own temperature, lighting and media controls.
   - Lamps, radiators, speakers and other devices are interactive.
3. **Device controls:** tapping a device opens its controls (sheet/menu). Changes are reflected immediately in the 3D model (optimistic update), then confirmed by Home Assistant state.
4. **Rotation:** optional drag-to-rotate around the vertical axis, with a reset-camera button that returns to the default isometric view.

## Interface

Minimal and elegant: clean typography, subtle controls, restrained colors, no unnecessary visual clutter. All text and controls are native UI drawn on top of the 3D scene, never text rendered inside 3D.

## How the model gets built

- I don't use Blender and won't learn it. Claude Code builds everything.
- Inputs from me: the floor plan, the map my robot vacuum made, photos of each room, a walkthrough video, and tape measurements when you ask for them.
- **Build iteratively:**
  1. Walls, layout and colors.
  2. Then furniture, then each device (lamp by lamp, radiator, speakers), refined over time.
- Scope: one floor, both Android and iOS. The basement is out of scope for now.
