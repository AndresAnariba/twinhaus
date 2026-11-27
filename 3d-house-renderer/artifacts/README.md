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

The folder is copy-paste ready. Copy these three items **as they are, keeping the structure**:

```
manifest.json
models/
viewer/
```

into the Compose Multiplatform app's resources, under `composeResources/files/house/`, so that
the app finds `files/house/manifest.json`, `files/house/models/...` and
`files/house/viewer/index.html`. Do not copy `previews/` or `CHANGELOG.md`.

Replace the whole `house/` folder on every update, so no stale model stays behind.

**Privacy:** the copied files describe your real home. The destination folder in the app
must be git-ignored as well. The repo's secret check does not know the app's layout yet, so
confirm with `git status` that nothing under `files/house/` is staged.

The viewer loads `../manifest.json` relative to `viewer/index.html` and needs to be served
through an app-asset URL, not a plain `file://` URL. Details and the full API:
[../preview/viewer/BRIDGE.md](../preview/viewer/BRIDGE.md) (a copy ships in `viewer/BRIDGE.md`).
