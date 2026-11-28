# Example home

An invented flat of 88 m2 with five rooms and 15 smart devices. Nobody lives in it and nothing
in it comes from a real home. It shows what the pipeline makes of a home, for the README,
for demos and for anyone who wants to try twinhaus without a house of their own.

## Built from two pictures, by the project's agents

The only inputs are two pictures, drawn for this purpose:

| Picture | Stands in for |
|---|---|
| [Floor plan](../../../docs/images/test-house-floor-plan.png) | The floor plan, with measurements, furniture outlines and the numbered smart devices |
| [Style sheet](../../../docs/images/test-house-style.png) | Photos and the style image: materials, colors and mood |

The home was then built the way a real one is, by the renderer's agents
(`3d-house-renderer/.claude/agents/`), one after the other, each from the pictures and the
notes of the one before:

1. `reference-analyst`: read the pictures and wrote what they show.
2. `plan-tracer`: walls, rooms, doors and windows.
3. `model-builder`: furniture and devices.
4. `visual-qa`: checked the built home against the pictures.

Their notes, with every assumption, are in [notes.md](notes.md).

## Files

| File | What it is |
|---|---|
| `example-home.json` | The house, in the same format as a real `house.json` (`spec/house.schema.json`) |
| `notes.md` | What each agent read, decided and assumed |
| `draw_references.py` | Draws the two pictures (`--help`). The agents did not read it: the home is built from the pictures, not from its numbers |

## Build it

From `3d-house-renderer/`, into a folder of your choice:

```
python tools/validate.py house --file examples/example-home/example-home.json
python tools/build.py --house examples/example-home/example-home.json --out <folder>
python tools/package.py --out <folder> --no-changelog
python tools/preview.py --out <folder>
```

The full build bakes the light of every lamp and takes about ten minutes. For a quick look:
`--lightmap-size 512 --samples 16 --lamp-size 256`. The 3D files it writes are not committed
(the secret check blocks `*.glb` and lightmaps everywhere); build them where you need them.

To see it in the app, copy the built folder into the app with
`python tools/copy_to_app.py --from <folder>`.
