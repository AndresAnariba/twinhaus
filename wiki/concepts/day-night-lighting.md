---
type: concept
title: Day and night with the real sun (idea)
description: Parked idea for when the app is connected to Home Assistant, in which the dollhouse turns to night at the real sundown and its daytime shadows follow the real sun.
tags: [lighting, sun, day-night, home-assistant, viewer, idea]
status: draft
sources:
  - resource: /concepts/product-vision.md
  - resource: /concepts/renderer-architecture.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T12:22:00Z'
---

# Day and night with the real sun (idea)

> **Status: idea, not built.** The owner asked for it on 2026-11-27 and parked it until the
> app is connected to Home Assistant. Pick it up together with that work.

## What the owner wants

- A day look and a night look of the dollhouse.
- By day, the shadows fall in the real direction: away from where the sun really stands.
- It becomes night at the real sundown, and day again at the real sunrise.

It belongs to the [product vision](/concepts/product-vision.md) as an owner addition.

## What exists today

- The daylight is baked once into a lightmap, with one fixed sun direction (see
  [renderer architecture](/concepts/renderer-architecture.md)).
- The viewer can already dim that daylight: `setDaylight(level)`, `1` for day and `0` for
  night. Lamps that are on stand out more the darker it is.
- The app has a manual "Night" / "Day" button (since 2026-11-28). It fades the house with
  `setDaylight` and the page and screen background to a dark night color.
- Nothing follows the real sun yet, because the app does not talk to
  [Home Assistant](/components/home-assistant.md).

## How it could work

### Night at the real sundown

Home Assistant has a sun entity (`sun.sun`): above or below the horizon, the sun's elevation
and azimuth, the next sunrise and sunset. The app reads it through the
[Home Assistant API](/decisions/0003-app-home-assistant-api.md), turns the elevation into a
daylight level with a short twilight ramp, and calls `setDaylight`. This is a small step once
the connection exists. It needs no change to the renderer.

### Shadows in the real direction

Two ways to make the baked sun move:

| | A. Several baked sun positions | B. Baked base plus a live sun |
|---|---|---|
| How | Bake one lightmap per sun position and blend the two nearest in the viewer | Bake only the soft light (sky, bounce, contact shadows); add the sun in the viewer as a light that casts shadows |
| Look | Best: soft, with bounced light | Good: shadow edges slightly harder |
| Sun positions | Only the baked ones, and the sun's path changes over the year | Any, continuously, all year |
| Cost | A few megabytes and one bake per position | One bake; a shadow-casting light on the phone in addition to the lamp shadows |

Preferred starting point: **B**, because one bake covers every time of day and every season.

### What it needs

- **The orientation of the house:** the compass direction of plan north, as a new value in
  `house.json`. That is a schema change (`3d-house-renderer/spec/house.schema.json`). The
  real value is private.
- **The location** stays in Home Assistant. It is never written to this repo.
- A new bridge call that passes the sun's azimuth and elevation to the viewer.

## Weather and surroundings (owner wish, 2026-11-28)

The owner wants more than day and night, eventually:

- **Automatic** day and night with shadows from where the sun really stands (as above).
- **Grass** around the house instead of a plain background.
- **The weather of the moment, visible:** wind, sunshine, rain, snow.

How it could work: the app reads the weather entity of Home Assistant (condition, wind speed)
next to `sun.sun` and passes it to the 3D view. Grass is many small tufts drawn in one call,
wind is a sway in their shader and in the plants, rain and snow are particles, clouds are a
drifting shadow, and an overcast sky dims and cools the sun.

What it changes: today the house is a still picture that is drawn only when something
changes. Wind, rain and snow move all the time, so the view draws every frame for as long as
the app is open. That costs battery and leaves less margin for a steady frame rate, and it is
the point where the choice of the [3D display layer](/decisions/0005-3d-display-layer.md)
matters most.

## Open questions


- What "real" should mean in a dollhouse without a roof and with walls cut low. A true sun
  direction gives the shadows of the cut walls. In the real rooms the sun only enters through
  the windows; showing that would need full-height walls and a ceiling in the shadow pass.
- Phone performance with a shadow-casting sun in addition to up to three lamp shadows.
- How dark the night is, and whether windows or the ground should hint at moonlight.
- Whether the change at sunrise and sunset is a slow fade or follows the sun continuously.
- How much weather is enough: a hint (a few drops, a light sway) or a full effect, and whether
  it should pause to save battery when the phone is not being touched.

## Where this fits in the app

The weather and the next 24 hours are also shown as numbers in the home view. What the app
shows, and what Home Assistant offers for it, is in the [app design](/concepts/app-design.md).

