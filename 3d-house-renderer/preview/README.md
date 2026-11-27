# preview/

The three.js viewer and the Playwright screenshot script used for visual QA.

| Path | Content |
|---|---|
| `viewer/index.html`, `viewer/src/` | Viewer source: `main.js` (scene, rooms, taps, API), `camera.js` (isometric camera), `devices.js` (device states, lamp light, animations), `bridge.js` (events to the host app) |
| `viewer/BRIDGE.md` | The JavaScript bridge API between the viewer and the app |
| `build_viewer.mjs` | Bundles the viewer into one self-contained folder (`index.html` + `viewer.js`) with esbuild |
| `screenshot.mjs` | Serves an artifacts folder locally, drives the viewer and saves PNG screenshots |
| `package.json`, `package-lock.json` | Pinned dependencies: three.js, esbuild, Playwright |

You normally do not run these directly. From `3d-house-renderer/`:

```
python tools/package.py      # bundles the viewer into artifacts/viewer/
python tools/preview.py      # takes the screenshots into artifacts/previews/
```

The Python tools install the npm packages (`npm ci`) and Playwright's Chromium on first use.
`node_modules/` is git-ignored.

Direct use, if you need it:

```
node build_viewer.mjs --out <folder>
node screenshot.mjs --artifacts <folder> [--shots shots.json] [--width 1280] [--height 960]
```

The viewer source here is public code. What it displays (your artifacts) is private.
