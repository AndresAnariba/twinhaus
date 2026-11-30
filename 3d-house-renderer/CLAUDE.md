# 3d-house-renderer

Builds the 3D assets of the dollhouse: private references in, app-ready `artifacts/` out.
The shared rules in the root `CLAUDE.md` apply here, above all **Rule 1 (privacy)**.

**North star:** `../wiki/concepts/product-vision.md`. Check every design, modelling and QA
decision against it; the checkable form is `../wiki/concepts/vision-checklist.md`.
How this folder works inside: `../wiki/concepts/renderer-architecture.md`, `spec/README.md`,
`preview/viewer/BRIDGE.md`. What the app needs from the viewer, and how each item is accepted:
`preview/viewer/ACCEPTANCE.md`.

## Pipeline

```
references/ (private)  ->  model/house.json (private)  ->  headless Blender  ->  artifacts/ (private)  ->  app
   plan, vacuum map,        single source of truth          geometry, bake,        house.glb, devices,
   photos, video, style                                     device models          manifest.json, viewer
```

| Step | Command (run in this folder) |
|---|---|
| Check the toolchain | `python ../tools/doctor.py` |
| Frames from the video | `python tools/extract_frames.py references/video/<file>` |
| Validate the house | `python tools/validate.py house` |
| Build (geometry + bake + devices + manifest) | `python tools/build.py` (`--no-bake` for a fast geometry check, `--preview` for a Cycles still) |
| Package (viewer + changelog) | `python tools/package.py --message "<what changed>"` |
| Screenshots | `python tools/preview.py` |
| Touch gestures of the viewer | `python tools/check_gestures.py` |
| Lamps, working animations, day and night in the viewer | `python tools/check_lamps.py` |
| The live sun, the weather and the garden in the viewer | `python tools/check_weather.py` |
| Try the sun and the weather yourself (test panel in the browser) | `python tools/lab.py` |
| Only devices changed | `python tools/build.py --devices-only` (keeps the house and the baked light; a moved lamp needs a full build) |
| Sheets for a visual review | `python tools/review_shots.py` (`--only weather` for the sun and the weather) |
| Whole pipeline on the test house | `python tools/smoke_test.py` |
| The public example home | `python tools/build.py --house examples/example-home/example-home.json --out <folder>` (`examples/example-home/README.md`) |

## Rules for this folder

1. **Privacy.** `references/`, `model/` and `artifacts/` are git-ignored and stay that way.
   Never copy a value from the real `house.json`, a real entity ID, a room name or a render
   of the real house into a tracked file, a commit message or the public wiki. House facts go
   to `../wiki/private/`. Tests use `tools/make_test_house.py`; the public example home is
   `examples/example-home/`, built from drawn pictures only.
2. **`house.json` is the single source of truth.** Change the house by editing `house.json`
   and rebuilding. Never hand-edit a `.glb`, and never open Blender interactively.
3. **Ask, do not guess.** A value that cannot be read from the references (ceiling height,
   sill heights, wall thickness, a device model) is a question for the owner, ideally as a
   tape measurement. Until answered it is recorded with `confidence: "low"` and listed in
   `../wiki/private/house.md`.
4. **Provenance on everything.** Every element in `house.json` has `source`, `confidence`
   and, when uncertain, a `note`.
5. **Essentials only.** Walls, doors, windows, all smart devices, and the furniture that makes
   a room recognizable. No decoration. Devices look like the owner's real devices.
6. **The style image is for mood, materials and lighting only**, never for geometry.
7. **No text in 3D.** All text and controls are native UI.
8. **Schema changes are contract changes.** Update `spec/`, the scripts, the viewer and
   `BRIDGE.md` together, bump `schemaVersion`, and record it with `wiki-ingest`.
9. **Do not process real references until the owner says they are in place.**

## Working loop

```
build -> render preview -> visual-qa (vs. room photos, style reference, product vision) -> fix -> repeat
```

Stop when QA passes or when it needs the owner's input. Build iteratively, as the vision
says: first walls, layout and colors; then furniture; then the devices one by one.

## Code map

| Path | Content |
|---|---|
| `spec/` | JSON Schemas and the coordinate and node-name reference |
| `renderer/houselib/` | Pure-Python geometry rules, shared by Blender scripts and tools |
| `renderer/twinhaus_blender/` | Blender-side code: `house.py`, `furniture.py`, `devices/`, `materials.py`, `lighting.py`, `export.py` |
| `renderer/build_house.py`, `build_devices.py` | Blender entry scripts (run through `tools/build.py`) |
| `tools/` | Command-line tools listed above |
| `preview/viewer/` | three.js viewer source and `BRIDGE.md` |
| `preview/screenshot.mjs` | Playwright screenshots |

Conventions: Python 3.10+, explicit imports, every script has `--help`, dependencies pinned
(`requirements.txt`, `preview/package.json`). Tool paths come from `../config.local.json`.

## Agents (`.claude/agents/`)

| Agent | Model | Use it to |
|---|---|---|
| `reference-analyst` | fable | Read plan, photos, video frames and style image; extract layout hints, materials, colors, essential furniture and the device list |
| `plan-tracer` | fable | Turn floor plan + vacuum map into walls, rooms and openings in `house.json`; list uncertain values as questions |
| `model-builder` | fable | Maintain the Blender scripts; run builds and bakes |
| `device-modeler` | fable | Create low-poly device models that look like the real devices |
| `viewer-builder` | fable | Work on the three.js viewer and its bridge |
| `visual-qa` | fable | Render previews and check them against photos, style reference and the vision; file concrete fixes |
| `artifact-publisher` | sonnet | Validate, package and write the changelog entry |

## Skills (`.claude/skills/`)

`extract-video-frames`, `trace-floor-plan`, `build-house`, `bake-lighting`, `add-device`,
`add-furniture`, `build-viewer`, `render-preview`, `visual-qa-loop`, `package-artifacts`.
Shared from the repo root: `secret-check`, `wiki-ingest`, and the `security-reviewer` agent.

After significant work (a schema change, a new builder, a lesson learned) run `wiki-ingest`.
Before every commit run `secret-check`.
