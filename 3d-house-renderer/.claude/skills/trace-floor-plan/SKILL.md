---
name: trace-floor-plan
description: Trace the floor plan and the robot-vacuum map into walls, rooms and openings in model/house.json, with provenance and a list of tape-measure questions. Use to create the house layout or to correct it after new measurements.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(python tools/*), Bash(python -c *)
---

# trace-floor-plan

Run in `3d-house-renderer/`. Usually executed by the `plan-tracer` agent, whose instructions
describe the method in detail. `house.json` is private.

## Inputs
- `references/house-plan/`: floor plan image(s) or PDF, and the vacuum map export.
- `wiki/private/reference-analysis.md` (from `reference-analyst`), if present.
- Measurements the owner gave, recorded in `wiki/private/house.md`.

## Steps
1. Read `spec/README.md` (coordinates) and `spec/house.schema.json`.
2. Fix the frame (origin, X = right on the plan, Y = up) and the scale (meters per pixel),
   and record how the scale was derived.
3. Trace: outer walls as one closed centerline polyline; inner walls as separate polylines
   ending on the walls they meet; openings by wall segment and center position; rooms as
   polygons along the centerlines.
4. Set `defaults` (wall height and thicknesses) and `render.wallCutHeight` (1.0 unless the
   owner chose otherwise).
5. Give every element `provenance`. Heights that are not on the plan are `estimate` with
   `confidence: "low"`.
6. Cross-check proportions and door positions with the vacuum map.
7. Validate and build without baking, then look at the result:

```
python tools/validate.py house
python tools/build.py --no-bake
python tools/package.py --no-changelog
python tools/preview.py
```

8. Compare `artifacts/previews/viewer_home.png` with the plan. Fix and repeat.
9. Write the questions for the owner into `wiki/private/house.md`.

## Outputs
- `model/house.json` (walls, openings, rooms; furniture and devices come later).
- Screenshots in `artifacts/previews/`.
- Updated `wiki/private/house.md` with frame, scale, rooms and questions.

## Done criteria
- `python tools/validate.py house` passes.
- The home view shows the same layout as the plan: every room, door and window in place.
- Every low-confidence value appears as a concrete tape-measure question.
- No real coordinate, room name or dimension was written to a tracked file.
