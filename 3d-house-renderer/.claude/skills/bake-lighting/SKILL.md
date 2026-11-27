---
name: bake-lighting
description: Bake and tune the static daylight of the house (sun direction, softness, lightmap resolution and quality). Use when shadows look wrong, too hard, too dark or noisy, or before a final package.
allowed-tools: Bash(python tools/*), Read, Edit, Glob, Grep
---

# bake-lighting

Run in `3d-house-renderer/`. The bake is part of `tools/build.py`; this skill is about
getting the light right. Target look (product vision): soft, natural daylight shadows, calm
and airy, warm.

## Inputs
- `model/house.json`: `render.sun` (`azimuth` = direction the light comes from, degrees CCW
  from +X; `elevation`; `softness` = angular size, larger is softer).
- `renderer/twinhaus_blender/lighting.py`: sun and sky strength and color (code-level look).
- The style reference in `references/style/` for mood only.

## Commands
```
python tools/build.py --lightmap-size 1024 --samples 32 --preview    # quick look
python tools/build.py --lightmap-size 2048 --samples 96 --preview    # default quality
python tools/build.py --lightmap-size 4096 --samples 192 --preview   # final, slow
python tools/package.py --no-changelog && python tools/preview.py
```

## Steps
1. Bake at quick settings and read `previews/blender_home.png` and the viewer screenshots.
2. Tune per house in `house.json`:
   - shadows fall towards the camera and hide rooms: change `azimuth`;
   - long shadows swallow small rooms: raise `elevation` (50 to 65);
   - shadow edges too hard: raise `softness` (10 to 20).
3. Tune the global look in `lighting.py` only if every house would benefit (sun to sky
   ratio, color temperature). Keep a sunlit surface near 1.0 so the 8-bit lightmap does not clip.
4. Check for defects: black faces (coplanar or buried geometry), light leaks at wall bases,
   noise (more samples), blurry shadows on large floors (larger lightmap), dark seams on edges.
5. Compare the Blender still with the viewer screenshot: they should match in brightness and
   color. A mismatch means the lightmap intensity or color space handling is off.
6. Bake at final quality once the look is right.

## Outputs
- `artifacts/models/house_lightmap.png`, the `lightmap` entry in `manifest.json`, previews.

## Done criteria
- Soft, readable shadows; no room is lost in shadow; no black faces, leaks or visible seams.
- Blender still and viewer screenshot agree.
- Changes to `lighting.py` were verified on the test house (`python tools/smoke_test.py`).
