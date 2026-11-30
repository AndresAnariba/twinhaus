# 3d-house-renderer

Builds the 3D dollhouse of a home from reference material: a floor plan, a robot-vacuum map,
room photos and a walkthrough video go in; an app-ready `artifacts/` folder comes out. No
manual 3D work: Claude Code writes `house.json`, and headless Blender builds everything from it.

```
references/  ->  model/house.json  ->  Blender (headless)  ->  artifacts/  ->  app
 (private)        (private)             build + bake            (private)
```

The repository never contains a real house. `references/`, `model/` and `artifacts/` are
git-ignored. To try the pipeline without a house of your own, run the smoke test below.

## Quick start

From the repo root, once:

```
python tools/doctor.py
python -m pip install -r 3d-house-renderer/requirements.txt
```

Then in this folder:

```
python tools/smoke_test.py
```

It generates a procedural 2-room test house in a temp folder, builds it, bakes the lighting,
bundles the viewer and takes screenshots (about a minute; the first run also installs the
pinned npm packages and downloads a headless Chromium). The paths are printed at the end.

## The pipeline step by step

| # | Step | Who | Command or skill | Result |
|---|---|---|---|---|
| 1 | Add references | you | see [references/README.md](references/README.md) | files in `references/` |
| 2 | Extract video frames | Claude | skill `extract-video-frames` / `python tools/extract_frames.py references/video/<file>` | `references/video/frames/` |
| 3 | Analyze references | Claude | agent `reference-analyst` | notes in `wiki/private/` and questions for you |
| 4 | Trace the layout | Claude | agent `plan-tracer`, skill `trace-floor-plan` | `model/house.json` (walls, rooms, openings) |
| 5 | Answer measurement questions | you | tape measure | corrected `house.json` |
| 6 | Build | Claude | skill `build-house` / `python tools/build.py` | `artifacts/models/`, `artifacts/manifest.json` |
| 7 | Furniture, then devices one by one | Claude | skills `add-furniture`, `add-device` | more of `house.json`, device models |
| 8 | Preview and visual QA | Claude | skills `render-preview`, `visual-qa-loop` | `artifacts/previews/`, QA report |
| 9 | Package | Claude | skill `package-artifacts` / `python tools/package.py` | `artifacts/viewer/`, changelog |
| 10 | Copy into the app | you | see [artifacts/README.md](artifacts/README.md) | the dollhouse in the app |

Steps 6 to 8 repeat until the model matches your photos.

## Commands

Run in this folder. Every script has `--help`.

| Command | Purpose |
|---|---|
| `python tools/validate.py house` | Check `model/house.json` against the schema, plus ids, references and opening placement |
| `python tools/build.py` | Build `house.glb`, bake the lightmap, export device models, write `manifest.json` |
| `python tools/build.py --no-bake` | Fast geometry-only build |
| `python tools/build.py --preview` | Also render `previews/blender_home.png` with Cycles |
| `python tools/package.py --message "..."` | Validate, bundle the viewer into `artifacts/viewer/`, add a changelog entry |
| `python tools/preview.py` | Screenshots of the viewer: home view, each room, lights on |
| `python tools/check_gestures.py` | Checks the viewer's touch gestures: tap, rotate, tilt, pinch zoom, double tap |
| `python tools/review_shots.py` | Every view in every case (day, night, each lamp alone, combinations), and close-ups of every radiator, speaker and robot at rest and working, on labelled contact sheets in `artifacts/review/`, for a visual review. `--only views` or `--only devices` renders one half |
| `python tools/check_lamps.py` | Checks lamp switching, ceiling lamps, the working animations of radiators, speakers and the robot, day and night, and recovery from a lost graphics context |
| `python tools/validate.py manifest` | Check `artifacts/manifest.json` and that every referenced file exists |
| `python tools/copy_to_app.py` | Copy `manifest.json`, `models/` and `viewer/` into the app's git-ignored resources |
| `python tools/extract_frames.py <video>` | Still frames from a walkthrough video |
| `python tools/make_test_house.py --out <file>` | Write the procedural test house |
| `python tools/smoke_test.py` | Run everything on the test house |
| `python tools/build.py --house examples/example-home/example-home.json --out <folder>` | Build the invented example home ([examples/example-home](examples/example-home/README.md)) |

Tool paths (Blender, ffmpeg, Node.js) come from `config.local.json` in the repo root.

## Folder layout

| Path | Tracked | Content |
|---|---|---|
| `references/` | no | Your plan, vacuum map, photos, video, style images. See [references/README.md](references/README.md) |
| `model/` | no | `house.json`, the single source of truth. See [model/README.md](model/README.md) |
| `artifacts/` | no | The output for the app. See [artifacts/README.md](artifacts/README.md) |
| `spec/` | yes | JSON Schemas, coordinate systems, node names. See [spec/README.md](spec/README.md) |
| `renderer/` | yes | Blender Python: geometry, materials, furniture, device models, lighting, bake, export |
| `tools/` | yes | The command-line tools above |
| `preview/` | yes | The three.js viewer and the Playwright screenshot script |
| `.claude/` | yes | Agents and skills for Claude Code |

## What is modelled

Following the [product vision](../wiki/concepts/product-vision.md): walls, doors and windows;
every smart device, modelled after the real one; and only the furniture that makes a room
recognizable. No decoration.

| Kind | Available now |
|---|---|
| Furniture types | `sofa` (tufted cushions, option `chaise` for a corner sofa, scatter pillows), `armchair` (styles `sled`, `shell`, `club`), `bed`, `dining_table`, `coffee_table`, `desk`, `cabinet` (sideboards, dressers, wardrobes: doors, drawers, handles, legs), `kitchen_counter`, `shelf_open`, `bathtub`, `vanity`, `toilet` (floor-standing WC with a cistern), `tv`, `laptop`, `plant` (styles `bush`, `monstera`, `cactus`, `fern`), `rug`, `box` (generic block, also the fallback for unknown types) |
| Device models | Lamps: `lamp_floor`, `lamp_floor_glass`, `lamp_tripod`, `lamp_spot_cone`, `lamp_pendant_disc`, `lamp_pendant_woven`, `lamp_pendant_tiered`, `lamp_spot_bar`. Radiators: `radiator_panel`, `radiator_panel_wide`, `radiator_panel_compact`, `radiator_column`. Speakers: `speaker_compact`, `speaker_soundbar`, `speaker_cylinder`. Vacuum: `vacuum_station`. Real devices get their own models from photos |
| Surface patterns | Chosen by material name prefix: `floor_parquet` (mosaic), `floor_laminate` / `floor_oak` (planks), `floor_tile` (running bond), `floor_tilesq` (diagonal squares), `floor_stone`, `wall_wood_panel`, `wall_cork`, `wainscot_`, `wood_` (grain), `wood_chevron`, `fabric_`, `stone_` (marble), `rug_` |
| Named materials | see `DEFAULT_PALETTE` in `renderer/twinhaus_blender/materials.py`; override per house with `render.palette` in `house.json` |

## The viewer

`preview/viewer/` is a three.js page that shows the artifacts the way the app should:
isometric home view, room view with fading walls, lamps that light up in the chosen color and
cast shadows, calm animations for playing speakers, heating radiators and the cleaning robot, taps reported to
the host. Its API for the app is documented in [preview/viewer/BRIDGE.md](preview/viewer/BRIDGE.md).
What the app still needs from it, written as acceptance criteria for the next versions, is in
[preview/viewer/ACCEPTANCE.md](preview/viewer/ACCEPTANCE.md).

To try it by hand after a smoke test or a real build, serve the artifacts folder and open the
demo mode:

```
cd <artifacts folder>
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8000/viewer/index.html?demo=1&rotate=1`. Tap a room to enter it,
tap the lamp to toggle it, drag to rotate, tap outside the house to go back.

## Working with Claude Code

Launch Claude Code in this folder to get its agents and skills:

| Kind | Names |
|---|---|
| Agents | `reference-analyst`, `plan-tracer`, `model-builder`, `device-modeler`, `viewer-builder`, `visual-qa` (all Fable), `artifact-publisher` (Sonnet) |
| Skills | `extract-video-frames`, `trace-floor-plan`, `build-house`, `bake-lighting`, `add-device`, `add-furniture`, `build-viewer`, `render-preview`, `visual-qa-loop`, `package-artifacts` |
| Shared | `secret-check`, `wiki-ingest`, agent `security-reviewer` |

The rules are in [CLAUDE.md](CLAUDE.md).

## Requirements

Blender 5.3 is the version this pipeline was built and tested with. Python 3.10+,
Node.js LTS and ffmpeg as listed in the root [README](../README.md).
