# spec/

JSON Schemas (draft-07) for the two documents of the pipeline.

| File | Describes | Written by | Read by |
|---|---|---|---|
| `house.schema.json` | `model/house.json`, the single source of truth for one floor | the `plan-tracer` agent and you | the Blender scripts, `tools/build.py` |
| `manifest.schema.json` | `artifacts/manifest.json`, the contract with the app | `tools/build.py`, `tools/package.py` | the viewer and the app |

Validate:

```
python tools/validate.py house      # model/house.json
python tools/validate.py manifest   # artifacts/manifest.json
```

## Coordinate systems

### house.json (plan space)

- Units: meters. Angles: degrees, counter-clockwise seen from above.
- Right-handed, **Z up**. X = east (right on the floor plan), Y = north (up on the floor plan).
- The origin is a fixed corner of the plan chosen when the plan is traced. Z = 0 is the top of the floor.
- Furniture and devices at rotation 0 face **-Y** (south).

### manifest.json and the .glb files (glTF space)

- Units: meters. Right-handed, **Y up**.
- A plan point `(x, y, z)` becomes `(x, z, -y)`.
- A rotation of `a` degrees around plan Z becomes the quaternion `[0, sin(a/2), 0, cos(a/2)]`.

### Camera

Orthographic. The camera sits at `target + r * (sin(az) cos(el), sin(el), cos(az) cos(el))`
in glTF space. Defaults: azimuth 45, elevation 35, which looks at the house from the
south-east.

## house.json in short

| Section | What it holds |
|---|---|
| `defaults` | Wall height (real ceiling height), wall thickness, floor thickness |
| `site` | `upBearing`: the compass bearing that plan up points to (0 = north, 90 = east). The viewer needs it to bring the real sun and the wind from the correct side. Private for a real house; default 0 |
| `render` | `wallCutHeight` (walls are cut here so every room is visible), the house's own sun (direction and softness: shown until the app sends the real sun, and used for the Cycles preview), palette overrides |
| `walls` | Centerline polylines with thickness and height. Corners inside a polyline are mitred; a free end lying on another wall is trimmed to its face |
| `openings` | Doors, windows, passages and glazed doors (`glass_door`): wall id, segment index, position of the center along the segment, width, height, sill height |
| `rooms` | Floor polygon along the wall centerlines, name, `haArea`, floor material |
| `furniture` | Essentials only: type, room, position, rotation, size, color |
| `devices` | id, Home Assistant `entityId`, type, room, device model, position, rotation, `mount` (`floor`, `wall` or `ceiling`), emitter settings for lights. Devices stand in the scene during the bakes: they throw shadows, and the light of every lamp is baked from where it stands |

Every element carries `provenance`: `source` (`plan`, `vacuum-map`, `photo`, `video`,
`measurement`, `owner`, `estimate`, `procedural`), `confidence` (`high`, `medium`, `low`)
and an optional `note`. Values with low confidence are questions for the owner, not facts.

## Node names in house.glb

| Node | Meaning |
|---|---|
| `room_<roomId>` | Parent of a room's floor and furniture |
| `floor_<roomId>` | The floor mesh |
| `furniture_<furnitureId>` | One piece of furniture |
| `wall_<wallId>_<segment>` | One wall segment, with its openings cut out |
| `window_<openingId>` | The glass of a window |
| `threshold_<openingId>` | The floor strip under a door or passage |
| `decor_<id>` | A painted wall shape |
| `ground` | A plane under the house that carries its shadow (see `house.ground` in the manifest) |

Each mesh node also has glTF `extras`: `twinhaus_kind` (`wall`, `floor`, `furniture`,
`window`, `threshold`, `decor`, `room`) and where it applies `roomId`. A `decor` node also
has `wall`: the name of the wall node it is painted on, so a viewer can hide the two together.

## Node names in a device model

| Node | Meaning |
|---|---|
| the node named in `emitter.node` | The glowing part of a light: a bulb or a shade |
| `glow_<n>` | An empty node where the bright core of a lit lamp is seen (the bulb behind a shade, the lens of a spot) |
| `light_source` | An empty node where the light leaves the lamp, when that is not the middle of the glowing part (the mouth of a deep reflector). The lamp's light is baked from here |
| `robot` | In a robot vacuum model: the parent of the robot's parts, on the floor at the robot's center. The viewer drives this node around while the robot is cleaning |

## The sun and the lightmap

Since schema 1.3 the lightmap holds the light of the sky only. The viewer adds the sun as a
live light with shadows, from the direction the app passes on (`setSun` in
`preview/viewer/BRIDGE.md`). The manifest says so with `house.sun` (the house's own sun, as
`planAzimuth`, `elevation`, `softness`) and gives `site.upBearing`. A manifest without
`house.sun` comes from an older build with a fixed sun in its lightmap; the viewer still
shows it, without moving shadows. A `house.json` of schema 1.2 stays valid.

## Changing a schema

A schema change is a contract change. Bump `schemaVersion`, update `tools/manifest.py`
or the Blender scripts, the viewer, `preview/viewer/BRIDGE.md` if the bridge is affected,
and record it in the wiki with the `wiki-ingest` skill.
