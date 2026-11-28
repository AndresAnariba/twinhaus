# TwinhausCmp

The Kotlin Multiplatform app with Compose Multiplatform (Android + iOS). The owner created
the project (modules `androidApp`, `shared`, `iosApp`). So far it has one screen: the 3D
dollhouse in a WebView (`shared/.../house/HouseViewer`), with rotate, tilt and zoom gestures,
a reset button and a day/night button. A tap switches a device inside the viewer only (`demo=1`):
a lamp on and off, a radiator heating, a speaker playing, the robot cleaning. No Home Assistant connection yet.

- **The architecture is the owner's to decide.** Add what is asked for, in the smallest way
  that works, and do not introduce frameworks, layers or patterns on your own. Ask first.
- The owner will add this folder's agents and skills later.
- The shared rules in the root `CLAUDE.md` apply: privacy first, no secrets, wiki logging,
  no wildcard imports, pinned dependencies (`gradle/libs.versions.toml`), pushes only with
  the owner's authorization.
- The iOS code cannot be built on the owner's Windows machine. Say so when you change it,
  and keep it small.

**North star:** `../wiki/concepts/product-vision.md`. Every design decision is checked against it.

## Rules that already hold for the app

1. **Privacy and secrets.**
   - The Home Assistant long-lived access token lives in the platform keystore (Android
     Keystore, iOS Keychain). Never in code, resources, logs or the repo.
   - The Home Assistant base URL is user configuration, never hardcoded.
   - Never commit `local.properties`, keystores, `google-services.json`,
     `GoogleService-Info.plist`, `.env*`.
   - The copied 3D artifacts describe the real home (floor plan, room names, entity IDs).
     They live in `shared/src/commonMain/composeResources/files/house/`, which is git-ignored
     and a private path in `../tools/secret_check.py`. Copy them only with
     `python ../3d-house-renderer/tools/copy_to_app.py`. A build that contains them contains
     the home: never attach an APK or IPA to an issue or a release.
   - Run the `secret-check` skill before every commit.
2. **Decisions go to the wiki.** After a decision, a contract change or a lesson learned, run
   `wiki-ingest`.
3. **All text and controls are native UI** drawn on top of the 3D scene. Nothing textual is
   rendered inside 3D.

## Artifacts contract (input from `3d-house-renderer/`)

The renderer produces a copy-paste ready folder. `python ../3d-house-renderer/tools/copy_to_app.py`
copies `manifest.json`, `models/` and `viewer/` into
`shared/src/commonMain/composeResources/files/house/`, keeping the structure.

| Item | Reference |
|---|---|
| `manifest.json`: rooms, devices (with `entityId`), house model, lightmap, camera | `../3d-house-renderer/spec/manifest.schema.json`, `../3d-house-renderer/spec/README.md` |
| `models/house.glb`, `models/house_lightmap.png`, `models/devices/*.glb` | glTF, +Y up, meters; node names in `../3d-house-renderer/spec/README.md` |
| `viewer/`: three.js viewer with a JS bridge | `../3d-house-renderer/preview/viewer/BRIDGE.md` |

Bridge summary (version 1.5; the document above is authoritative):

- App to viewer: `setDeviceState(deviceId, state)`, `setDeviceStates(map)`,
  `focusRoom(roomId | null)`, `resetCamera()`, `setView({azimuth, elevation, zoom})`, `setRotationEnabled(bool)`,
  `setDaylight(level)`, `setPadding({top, right, bottom, left})`, `setBackground(color)`,
  `setNightBackground(color)`.
- Viewer to app: `ready`, `deviceTapped` (`onDeviceTapped`), `roomTapped` (`onRoomTapped`),
  `backgroundTapped`, `cameraChanged`, `error`.
- The viewer only reports taps. The app decides what a tap does, calls Home Assistant, and
  sends the optimistic and then the confirmed state back with `setDeviceState`.

## How the app displays 3D

The first screen uses three.js in a WebView, at the owner's request. Android serves the
files with `WebViewAssetLoader`; iOS with a `WKURLSchemeHandler` (the viewer needs `fetch`,
which fails on `file://`). The owner chose this over native engines per platform on
2026-11-28: `../wiki/decisions/0005-3d-display-layer.md`. Do not start a native 3D viewer
without the owner asking for it. The artifacts are engine-neutral either way.

## Related decisions

- Backend: `../wiki/decisions/0001-backend-home-assistant-os.md`
- Remote access: `../wiki/decisions/0002-remote-access-tailscale.md`
- App to Home Assistant API: `../wiki/decisions/0003-app-home-assistant-api.md`
- Security and privacy: `../wiki/decisions/0006-security-and-privacy.md`
