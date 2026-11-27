# TwinhausCmp

The Compose Multiplatform app (Android + iOS). **Not started yet.** The owner sets up the
app, its architecture, and this folder's agents and skills later, after the 3D render of the
house is done.

Until then:

- **Do not scaffold code here and do not propose an architecture.** Wait for the owner.
- The shared rules in the root `CLAUDE.md` apply: privacy first, no secrets, wiki logging,
  no wildcard imports, pinned dependencies, pushes only with the owner's authorization.

**North star:** `../wiki/concepts/product-vision.md`. Every design decision is checked against it.

## Rules that already hold for the app

1. **Privacy and secrets.**
   - The Home Assistant long-lived access token lives in the platform keystore (Android
     Keystore, iOS Keychain). Never in code, resources, logs or the repo.
   - The Home Assistant base URL is user configuration, never hardcoded.
   - Never commit `local.properties`, keystores, `google-services.json`,
     `GoogleService-Info.plist`, `.env*`.
   - The copied 3D artifacts describe the real home (floor plan, room names, entity IDs).
     The folder they are copied into must be git-ignored. Add that ignore rule, and the same
     path to `PRIVATE_DIRS` in `../tools/secret_check.py`, before the first copy.
   - Run the `secret-check` skill before every commit.
2. **Decisions go to the wiki.** After a decision, a contract change or a lesson learned, run
   `wiki-ingest`.
3. **All text and controls are native UI** drawn on top of the 3D scene. Nothing textual is
   rendered inside 3D.

## Artifacts contract (input from `3d-house-renderer/`)

The renderer produces a copy-paste ready folder. Copy `manifest.json`, `models/` and
`viewer/` into `composeResources/files/house/`, keeping the structure
(`../3d-house-renderer/artifacts/README.md`).

| Item | Reference |
|---|---|
| `manifest.json`: rooms, devices (with `entityId`), house model, lightmap, camera | `../3d-house-renderer/spec/manifest.schema.json`, `../3d-house-renderer/spec/README.md` |
| `models/house.glb`, `models/house_lightmap.png`, `models/devices/*.glb` | glTF, +Y up, meters; node names in `../3d-house-renderer/spec/README.md` |
| `viewer/`: three.js viewer with a JS bridge | `../3d-house-renderer/preview/viewer/BRIDGE.md` |

Bridge summary (version 1.0; the document above is authoritative):

- App to viewer: `setDeviceState(deviceId, state)`, `setDeviceStates(map)`,
  `focusRoom(roomId | null)`, `resetCamera()`, `setRotationEnabled(bool)`,
  `setDaylight(level)`, `setPadding({top, right, bottom, left})`, `setBackground(color)`.
- Viewer to app: `ready`, `deviceTapped` (`onDeviceTapped`), `roomTapped` (`onRoomTapped`),
  `backgroundTapped`, `cameraChanged`, `error`.
- The viewer only reports taps. The app decides what a tap does, calls Home Assistant, and
  sends the optimistic and then the confirmed state back with `setDeviceState`.

## Open decision: how the app displays 3D

**Proposed, not decided:** three.js in a WebView with a native Compose overlay and the JS
bridge, versus native engines per platform. Pros and cons:
`../wiki/decisions/0005-3d-display-layer.md`. The artifacts are engine-neutral either way.

## Related decisions

- Backend: `../wiki/decisions/0001-backend-home-assistant-os.md`
- Remote access: `../wiki/decisions/0002-remote-access-tailscale.md`
- App to Home Assistant API: `../wiki/decisions/0003-app-home-assistant-api.md`
- Security and privacy: `../wiki/decisions/0006-security-and-privacy.md`
