---
topic: home-panel-update (spec update before build, not a CR)
updated: 2026-11-29
---

## Said
- (2026-11-29) "Home view: when viewing the complete home, the control panel should also display zones. Inside zones, and rooms, i should also be able to see the scenes from this room/zone, so that i can enable them directly from there. I will upload a screen recording on how philips hue does this, and we can try something similar? Also how the lamps color are being displayed inside the room?"

## Handed over
- A screen recording of the owner's lamp app (2026-11-29), described generically:
  - Home: a list of rooms, each a card with its icon, name, an on/off switch for all its lamps and a brightness bar along the bottom of the card.
  - Room page: the header is tinted with the colours of the room's lamps that are on, with the room's on/off switch and one brightness slider for the room.
  - "My scenes": a grid of tiles, each a round swatch of the scene's colours and its name; tapping a tile applies the scene at once; the applied tile shows a play mark, and an edit pencil and a "more" button beside it.
  - "Lights": a row of tiles, one per lamp, each tile filled with the lamp's current colour (white lamps warm white, off lamps grey), with the lamp's icon, name and an on/off switch; an unreachable lamp is marked so.
  - Editing a lamp colour: a colour wheel with a pin per lamp in its colour; a white/warmth mode; a brightness control; the lamps as tiles below the wheel, the selected one outlined.
  - "Add a scene": gallery, custom scene, save current settings, scenes from other rooms.
- The owner wants "something similar", not a copy.

## Answers
- (2026-11-29) How to apply it: "Don't do change request, just update the documentation since we haven't even started to implement". The approved specs are reopened and updated directly.
- Decided by the orchestrator (owner delegated, 2026-11-29): the spec-writer's proposed answers to every open question the two updates raised (blocking and non-blocking, in house-view, device-control, rooms, scenes, zones, device-linking, settings and ha-connection _Draft.md) are accepted as written there. The change names update-scenes-home-panel and update-zones-home-panel stay as they are.
