---
type: concept
title: Sun, weather and garden in the 3D view
description: How the dollhouse shows the real sun and weather: a live sun from the correct side, day and night from its height, clouds, wind, rain and snow, and a hand-painted garden around the realistic house.
tags: [lighting, sun, day-night, weather, garden, home-assistant, viewer, performance]
status: stable
sources:
  - resource: /concepts/product-vision.md
  - resource: /concepts/renderer-architecture.md
  - resource: /concepts/app-design.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-30T12:30:00Z'
---

# Sun, weather and garden in the 3D view

> **Status, 2026-11-28: not ready, moved to a second version.** Everything on this page
> works in a desktop browser and passes the browser checks. On the one phone it was tried on
> (a Pixel 10) the app closes or the 3D view goes blank. The cause is not found, and at least
> one of the failures also hits the old viewer, so it is not all this feature's doing: see the
> [open investigation](/guides/viewer-crash-on-powervr-phone.md). The owner also decided
> the same day to leave the garden out for now (they did not like its look): the code stays,
> the house stands on the plain background unless the garden is asked for. And night is to
> be as bright as it was with the old day and night switch, not darker.
>
> **2026-11-30:** the garden-on-request and brighter-night changes, the crash fix and the
> app's weather test panel are parked on the local branch `v2-sun-weather`; `main` keeps
> bridge 1.6 as committed. The first app version ships the house with the sun baked in (no
> live sun), as recorded in `3d-house-renderer/preview/viewer/ACCEPTANCE.md`, section 6.

Built in the viewer on 2026-11-28 (bridge 1.6, schemas 1.3). Until then this page was a parked
idea. The app still has to pass the values of
[Home Assistant](/components/home-assistant.md) to the viewer; that is part of the
[app design](/concepts/app-design.md). The calls are in
`3d-house-renderer/preview/viewer/BRIDGE.md`.

## What the owner asked for

- Day and night with the real sun: shadows fall away from where the sun really stands, "from
  the correct side"; the light follows the sun's height with a short twilight.
- The weather of the moment, visible and moving: sun, clouds, wind, rain, snow.
- Rain shows as falling drops and leaves puddles that stay after it has stopped. Snow shows as
  falling snow and lies on the ground.
- Grass around the house, always visible, over a large area, and trees that show the wind.
- The house stays as it is. The garden around it looks hand-painted: a meadow of painted
  grass, leafy trees, daisies, round stones, warm light and soft shadows. (A pixel-art version
  was built first and set aside as too coarse.)
- Phones and tablets.
- Fast and responsive.

## How it works

| Part | How |
|---|---|
| The sun | The lightmap holds the sky only. The sun is a live light with a shadow map, with the strength and color the bake used to have. The app passes azimuth and elevation of `sun.sun` (`setSun`) |
| The correct side | `house.json` has `site.upBearing`, the compass bearing that plan up points to. The viewer turns compass bearings of the sun and the wind into directions on the model with it. The real value is private; the app can correct it (`setOrientation`) |
| Day and night | Daylight follows the sun's elevation: day above 4 degrees, night below -7, twilight between. A low sun is warmer; a gain keeps the floors from getting much darker in winter |
| Weather | `setWeather` takes the condition, wind speed and bearing and cloud cover of a weather entity. Clouds shade the sun in a drifting pattern; rain, snow and hail are drops that move on the graphics card; fog is haze by distance; lightning is a short flash |
| On the ground | Puddles fill in the rain and dry over a quarter of an hour; snow settles and melts over twenty minutes. The viewer remembers only what it showed. The app can send `puddles` and `snowCover` when it knows more from the history |
| Not into the rooms | A drop over the house, or one the camera would see in front of the rooms, is not drawn |
| The garden | A meadow painted at the start (soft blotches and thousands of brush strokes), tufts of grass and flowers that face the camera, leafy trees whose crowns are many small clusters of leaves lit as one round shape, round stones. It reaches about 2.7 house radii beyond the house, so it fills a phone held upright and a tablet, and fades out softly. A tree in front of the house turns see-through |
| Light in the garden | Sunlit grass is a warm olive green, shade about half as bright and cooler. So in the garden the sun is golden and the sky light blue; under a closed cloud cover the sky light is nearly white. The house keeps its own light |
| Shadows on the meadow | The shadow of the house comes from the shadow map, read softly. Tree shadows are worked out from where the trees stand: soft, dappled blots that fall on the meadow only, never into the rooms |

## Why a painted garden around a realistic house

The first version had a realistic lawn. Its blades were too small to show the wind from the
whole-house view, and a realistic garden would have had to match the quality of the baked
house everywhere. The owner chose a stylized garden instead: the wind is easy to read in
tufts, leaning trees and white wind lines, and the contrast with the house is deliberate.
The colors of light and shade in the garden are fixed target values, not guesses: the
garden's sun and sky light were set so that sunlit grass and grass in the shade land on them.

## Cost

- Everything outdoors moves on a clock of 24 ticks a second. While nothing else moves the
  viewer draws 24 pictures a second in wind, rain or snow, and none in calm, clear weather.
  Touching the view draws at the full rate of the screen. Slow changes (puddles drying, snow
  melting) redraw every few seconds only.
- The shadow map of the sun covers the house and the meadow near it, and is drawn again only
  when the sun moves or a wall fades.
- The garden adds 8 draw calls and about 170 000 triangles, without transparency to sort.
  Weather changes move numbers only: no shader is built after the start (checked by
  `tools/check_weather.py`).
- Not yet measured on a phone. That is the next check; the tick rate, the shadow map size and
  the number of tufts are single constants.

## Testing

| Tool | For |
|---|---|
| `python tools/lab.py` | Trying it by hand in the browser: a clock or a round dial for the sun, the orientation, every condition, wind, clouds, puddles and snow, with a compass over the model |
| `python tools/check_weather.py` | Automatic checks: the sun and wind from the correct side, shadows away from the sun, day and night, rain outside the rooms, puddles and snow that stay, no new shaders |
| `python tools/review_shots.py --only weather` | Pictures of every case on contact sheets |

## Limits and open points

- The house has no roof in the model, so the sun shines into every room from above. In the
  real rooms it only enters through the windows.
- A build from before schema 1.3 keeps its fixed baked sun until it is built again.
- The orientation of the owner's house is not set yet (default: plan up is north).
- The controls of the app now lie over a green meadow by day and a dark one at night, not
  over a plain background. The design phase of the app has to take that into account.
- Which shadows show in the default view depends on where the sun stands. The example home
  has its own sun from the side, so that lit and shaded sides and the shadows can be seen.
- Rooms do not get darker when clouds come, beyond the softer light: the owner chose rooms
  that stay bright.
- Home Assistant gives no rain history by itself. For puddles after rain the app has to
  remember recent conditions or read them from the recorder.
