# renderer/

The Python code that turns `house.json` into 3D models. It runs inside Blender, headless.
You do not open Blender yourself; `python tools/build.py` (in `3d-house-renderer/`) calls it.

| Path | Content |
|---|---|
| `build_house.py` | Blender entry script: builds the house, bakes the lightmap, exports `house.glb` |
| `build_devices.py` | Blender entry script: exports one `.glb` per device model |
| `houselib/` | Pure Python, no Blender: wall, opening and room geometry, node names. Shared with the tools so the manifest and the model always agree |
| `twinhaus_blender/house.py` | Walls, floors, windows, thresholds, furniture placement |
| `twinhaus_blender/furniture.py` | Furniture builders (seating, tables, cabinets, kitchen, bathroom); each part can have its own material |
| `twinhaus_blender/devices/` | Device model builders (lamps, radiators, speakers, vacuum station) and their conventions |
| `twinhaus_blender/materials.py` | Named materials and the default palette |
| `twinhaus_blender/textures.py` | Procedural surface patterns (parquet, planks, tiles, wood panels, cork, wainscot) |
| `twinhaus_blender/decor.py` | Painted wall shapes such as a scalloped band |
| `twinhaus_blender/lighting.py` | Daylight setup, lightmap unwrap and bake, preview render |
| `twinhaus_blender/lamplight.py` | Bakes the light of every lamp into its own lightmap channel, with the upper walls and a ceiling put back for the bake |
| `twinhaus_blender/meshes.py`, `export.py` | Mesh helpers and glTF export |

Direct use, for debugging:

```
blender -b --factory-startup -P renderer/build_house.py -- --house <house.json> --out-dir <folder> [--no-bake]
blender -b --factory-startup -P renderer/build_devices.py -- --list
```

Adding furniture or a device model: see the skills `add-furniture` and `add-device` in
`../.claude/skills/`, and the docstrings in `furniture.py` and `devices/__init__.py`.

Built and verified with Blender 5.3.
