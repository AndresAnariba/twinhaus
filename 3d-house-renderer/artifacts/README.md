# artifacts/

**Git-ignored.** Everything here except this file and `.gitkeep` stays on your machine. This
is the generated output of the pipeline. It reveals the floor plan, room names and Home
Assistant entity IDs, so it is never committed.

## Contents

```
artifacts/
├── manifest.json              the contract with the app (schema: ../spec/manifest.schema.json)
├── models/
│   ├── house.glb              architecture + essential furniture
│   ├── house_lightmap.png     baked daylight for house.glb
│   └── devices/<model>.glb    one file per device model
├── viewer/
│   ├── index.html             three.js viewer, self-contained
│   ├── viewer.js
│   └── BRIDGE.md              the JS bridge API for the app
├── previews/*.png             QA renders and screenshots (not shipped)
└── CHANGELOG.md               one entry per packaging (not shipped)
```

| File | Written by |
|---|---|
| `manifest.json`, `models/` | `python tools/build.py` |
| `viewer/`, `CHANGELOG.md` | `python tools/package.py` |
| `previews/` | `python tools/build.py --preview`, `python tools/preview.py` |

`manifest.json` lists the rooms (id, name, `haArea`, bounds, camera preset, bordering walls),
the devices (id, `entityId`, type, room, model path, transform, emitter) and the house model
with its lightmap. Coordinates and node names are explained in [../spec/README.md](../spec/README.md).

## Copy into the app

Run this from the repo root; it validates the manifest, replaces the app's copy and refuses to
copy into a folder that is not git-ignored:

```
python 3d-house-renderer/tools/copy_to_app.py
```

It copies these three items **as they are, keeping the structure**:

```
manifest.json
models/
viewer/
```

into `TwinhausCmp/shared/src/commonMain/composeResources/files/house/`, so that the app finds
`files/house/manifest.json`, `files/house/models/...` and `files/house/viewer/index.html`.
`previews/` and `CHANGELOG.md` are not copied. Rebuild the app afterwards.

**Privacy:** the copied files describe your real home. The destination is git-ignored and a
private path in the repo's secret check. An app build that contains them contains your home.

The viewer loads `../manifest.json` relative to `viewer/index.html` and needs to be served
through an app-asset URL, not a plain `file://` URL. Details and the full API:
[../preview/viewer/BRIDGE.md](../preview/viewer/BRIDGE.md) (a copy ships in `viewer/BRIDGE.md`).
