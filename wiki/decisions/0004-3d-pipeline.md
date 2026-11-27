---
type: decision
title: 3D pipeline from references to house.json to headless Blender to artifacts
description: The dollhouse is generated from a single house.json by headless Blender scripts, with baked lighting for the static house and separate device models positioned at runtime.
tags: [3d, pipeline, blender, house-json, artifacts]
status: stable
decision_status: accepted
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# 0004: 3D pipeline from references to house.json to headless Blender to artifacts

## Context

The [product vision](/concepts/product-vision.md) asks for an accurate, stylized model of a
real house. The owner does not use Blender and will not learn it; Claude Code builds
everything. The model must be reproducible and refinable step by step.

## Decision

```
references (floor plan, vacuum map, photos, video)
    -> house.json            single source of truth
    -> headless Blender      build + lightmap bake
    -> artifacts             house.glb + device .glb files + manifest.json + viewer
    -> app
```

- **`house.json` is the single source of truth.** Walls, rooms, openings, furniture and
  devices are data, in meters, each element with a `confidence`/`source` note (plan, vacuum
  map, photo, measurement). Its schema is `3d-house-renderer/spec/house.schema.json`.
- **No manual Blender work.** Blender runs headless (`blender -b -P script.py -- <args>`)
  from Python scripts in `3d-house-renderer/renderer/`.
- **Static geometry is baked.** Architecture and essential furniture are exported as one
  `house.glb` with baked lightmaps for soft, natural shadows at low runtime cost.
- **Devices are separate models.** Each device type is its own `.glb`, positioned at runtime
  from `manifest.json`, so state, glow and color stay dynamic.
- **`manifest.json` is the contract with the app:** rooms (id, name, `haArea`, bounds, camera
  preset), devices (id, `entityId`, type, room, model path, transform, emitter) and the house
  model path. Schema: `3d-house-renderer/spec/manifest.schema.json`.
- `artifacts/` is copy-paste ready for the app and is never committed.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Model by hand in Blender | Full artistic control | The owner does not use Blender; not reproducible; hard to refine by conversation |
| Photogrammetry or a LiDAR room scan | Accurate geometry | Noisy meshes, no clean stylized look, includes every object, hard to make devices interactive |
| Generate geometry at runtime in the app from house.json | No build step | No baked soft lighting; duplicates geometry code per platform |
| Bake devices into the house model | Simpler export | Device state, glow and color could not change at runtime |

## Consequences

- Any change to the house is a change to `house.json` followed by a rebuild.
- Unknown physical values (ceiling height, sill heights) are asked from the owner as tape
  measurements, not guessed.
- The real `house.json`, the artifacts and preview renders reveal the floor plan and stay
  git-ignored ([security decision](/decisions/0006-security-and-privacy.md)). Tests use a
  procedural test house.
- How the app displays the artifacts is a separate, still open decision:
  [3D display layer](/decisions/0005-3d-display-layer.md).
- Quality is judged with the [vision checklist](/concepts/vision-checklist.md).
- How it is implemented: [renderer architecture](/concepts/renderer-architecture.md).
