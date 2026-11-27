---
name: build-house
description: Build the 3D artifacts from house.json with headless Blender - house.glb, lightmap, device models and manifest.json. Use after any change to house.json or to the Blender scripts.
allowed-tools: Bash(python tools/*), Bash(python ../tools/doctor.py*), Read, Glob
---

# build-house

Run in `3d-house-renderer/`.

## Inputs
- `model/house.json` (or `--house <file>` for another house, such as the test house).
- Blender, from `blenderPath` in `config.local.json`.

## Commands
```
python tools/validate.py house          # always first
python tools/build.py --no-bake         # seconds: geometry and manifest only, unlit preview
python tools/build.py                   # full build with the lightmap bake
python tools/build.py --preview         # also renders previews/blender_home.png with Cycles
python tools/build.py --skip-devices    # reuse existing device models
python tools/build.py --verbose         # full Blender output when something fails
```
Options: `--lightmap-size` (default 2048), `--samples` (default 96), `--out <folder>`.

## Steps
1. Validate. Fix `house.json` problems before building; do not work around them in code.
2. While iterating on layout, use `--no-bake`. Bake when geometry is settled.
3. If Blender fails, rerun with `--verbose`, read the traceback, fix the cause.
4. After a successful build, run the `render-preview` skill and look at the images.

## Outputs (in `artifacts/`)
- `models/house.glb`, `models/house_lightmap.png` (unless `--no-bake`),
  `models/devices/<model>.glb`, `manifest.json` (validated against `spec/manifest.schema.json`),
  optionally `previews/blender_home.png`.

## Done criteria
- The command ends with `[build] done` and exit code 0.
- `python tools/validate.py manifest` passes.
- The previews were looked at, not just produced.
- `artifacts/` stays untracked (`git status` shows nothing from it).
