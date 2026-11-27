# references/

**Git-ignored.** Everything here except this file and the `.gitkeep` placeholders stays on
your machine. This is the private input of the pipeline: nothing in this folder is ever
committed, and the secret check blocks it even if it is force-added.

## What goes where

```
references/
├── house-plan/          floor plan image(s) or PDF, robot-vacuum map export
├── rooms/<room-name>/   photos of each room, one folder per room
├── video/               walkthrough video
└── style/               style reference image(s): mood, materials and lighting only
```

| Folder | Put here | Formats |
|---|---|---|
| `house-plan/` | The floor plan (scan, photo or PDF). The map your robot vacuum made (screenshot or export from its app) | `.png`, `.jpg`, `.pdf` |
| `rooms/<room-name>/` | Photos of one room. Use simple folder names: `living-room`, `kitchen`, `bedroom`, `hallway`, `bathroom` | `.jpg`, `.png`, `.heic` is fine if converted to `.jpg` |
| `video/` | One slow walkthrough of the whole floor | `.mp4`, `.mov` |
| `style/` | Images that show the look you want. Never used for geometry | `.png`, `.jpg` |

## Floor plan

- Any plan helps: an architect's plan, a rental listing plan, a hand sketch with measurements.
- **Dimensions on the plan are the most valuable thing.** If it has none, measure one long
  wall with a tape and write it down (a note file in `house-plan/` is fine).
- Photograph a paper plan flat, straight from above, whole sheet in frame, no shadow across it.
- The vacuum map: a screenshot of the full map with room divisions visible.

## Room photos

For each room:

1. **Four corner shots.** Stand in each corner and photograph the opposite side of the room,
   camera at chest height, held level, widest lens (0.5x on a phone is good). Together they
   must show every wall, every door and every window.
2. **Floor and wall.** One photo that shows the floor material clearly, in even light.
3. **Every device, twice:** one photo showing it in the room (where it stands or hangs), and
   one close-up from the front. For lamps, also one with the lamp switched on. Devices are
   every Hue lamp, every radiator with its thermostat, every Sonos speaker, and the vacuum's dock.
4. **Main furniture:** sofa, bed, dining table, kitchen counters, wardrobes. One clear photo each.

Tips:

- **Daylight**, curtains open, room lights off (except the one lamp-on shot). No flash.
- Tidy enough that floors and walls are visible; small objects do not matter, they are not modelled.
- Landscape orientation for room shots.
- Name files however you like. A device close-up is easier to match if the name says what it
  is (`lamp-floor-corner.jpg`, `radiator-window.jpg`).
- More photos are better than fewer.

## Walkthrough video

- One continuous walk through the whole floor, door to door, 1 to 3 minutes.
- **Slow.** Pan slowly, pause for two seconds in each doorway and in the middle of each room.
- Landscape, phone at chest height, daylight.
- It shows how rooms connect, which photos cannot.

## Measurements

You will be asked for tape measurements when a value cannot be read from the references,
typically: ceiling height, window sill height and window height, door height, wall thickness
at a doorway, and the width of large furniture. Centimeters are fine.

## After adding files

Tell Claude Code that the references are in place. Nothing is processed before you say so.
