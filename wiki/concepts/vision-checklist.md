---
type: concept
title: Vision checklist
description: The product vision condensed into checkable criteria for design reviews and visual QA.
tags: [vision, qa, checklist]
status: stable
sources:
  - resource: /concepts/product-vision.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T23:42:00Z'
---

# Vision checklist

A derived, checkable form of the [product vision](/concepts/product-vision.md). The vision
page is authoritative; if the two disagree, this page is wrong. Used by the `visual-qa`
agent in `3d-house-renderer/` and by design reviews of the viewer
([3D pipeline](/decisions/0004-3d-pipeline.md)).

## Model content

- [ ] Walls, room layout, doors and windows match the real house and are recognizable.
- [ ] Every smart device is present, modelled after its real counterpart, and visually prominent.
- [ ] Furniture is limited to what makes a room recognizable (sofa, bed, dining table, kitchen
      counters, wardrobes and similar). No decoration, books or small objects.
- [ ] One floor only. No basement.

## Look

- [ ] Stylized architectural model, simplified geometry, not a game scene.
- [ ] White/light walls, warm wood tones, tasteful warm colors.
- [ ] Soft, natural daylight shadows; calm and airy.
- [ ] The style reference was used for mood, materials and lighting only, never for geometry.

## Home view

- [ ] All rooms visible at once; orthographic camera, 45° azimuth, about 35° elevation.
- [ ] Walls cut at about 1 m.
- [ ] Device state is visible in the model: lights that are on glow in their color and
      brightness; heating radiators and playing speakers are subtly highlighted.
- [ ] Tapping a room opens it.

## Room view

- [ ] Smooth camera move/zoom into the room.
- [ ] Camera-facing walls fade out; other rooms dim.
- [ ] Tapping the open room again returns to the home view.
- [ ] Furniture and devices of the room are shown in more detail and devices are tappable.
- [ ] The room offers its own temperature, lighting and media controls (native UI).

## Interaction

- [ ] Tapping a lamp toggles it.
- [ ] A sheet offers brightness, color and color temperature; the 3D lamp follows live.
- [ ] Changes are optimistic, then confirmed by Home Assistant state.
- [ ] A lamp that is on looks really on: it lights its surroundings in the bulb's color and
      intensity, and objects cast shadows in its light.
- [ ] A playing speaker and a heating radiator each show a small, subtle animation.
- [ ] Radiators show and set temperature; speakers show what is playing and control volume and playback.
- [ ] Optional drag-to-rotate around the vertical axis, with a reset-camera control.
- [ ] Two fingers dragged up or down tilt freely between the top view and the view along the
      floor; the angle stays where the fingers stop.
- [ ] Pinch zooms in up to a limit and never further out than the starting view; a double tap
      while zoomed in returns to it.
- [ ] The house keeps its size on screen while it is rotated.
- [ ] A ceiling lamp is hidden in the home view, also while it is on; its light and shadows
      show. In its room it is shown.
- [ ] Switching a lamp does not change how other devices look.
- [ ] A day/night control: at night the house and the background are dark and lit lamps stand out.

## Interface

- [ ] Minimal and elegant: clean typography, subtle controls, restrained colors.
- [ ] All text and controls are native UI on top of the 3D scene. No text inside the 3D scene.
- [ ] Feels like a premium smart-home app.
