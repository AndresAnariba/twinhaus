# TwinhausCmp

The twinhaus app: Kotlin Multiplatform with Compose Multiplatform, for Android and iOS.

> **Status: first screen.** The app shows the 3D dollhouse of the home in a WebView: drag to
> rotate, drag two fingers up or down to tilt, pinch to zoom, double tap to zoom back out, tap
> a room to move into it, tap it again (or "Reset view") to return. Inside a room, a tap on
> a lamp switches it on and off (in the viewer only, until Home Assistant is connected).
> "Night" and "Day" switch between the house by day and at night. It does not talk to Home
> Assistant yet. The iOS side is written but has not been built or run yet.

## What it will be

One app that controls the whole smart home through Home Assistant, with a classic dashboard
and an interactive 3D dollhouse of the home. The requirements are in the
[product vision](../wiki/concepts/product-vision.md).

## Run it

1. Build the 3D artifacts of a house and copy them into the app (from the repo root):

   ```
   python 3d-house-renderer/tools/build.py
   python 3d-house-renderer/tools/package.py
   python 3d-house-renderer/tools/copy_to_app.py
   ```

   Without a house of your own, `python 3d-house-renderer/tools/smoke_test.py` builds the
   procedural test house; copy it with `copy_to_app.py --from <printed artifacts folder>`.

2. Run the app:
   - **Android:** use the run configuration in Android Studio, or `./gradlew :androidApp:assembleDebug`.
   - **iOS:** open [iosApp](./iosApp) in Xcode and run it from there.

If no house was copied, the app shows a hint instead of the 3D view.

## Project layout

| Path | Content |
|---|---|
| [androidApp](./androidApp) | The Android application (entry point `MainActivity`) |
| [iosApp](./iosApp/iosApp) | The iOS application (entry point for Xcode; SwiftUI code goes here) |
| [shared](./shared/src) | Code shared by both apps |
| `shared/src/commonMain/kotlin/com/twinhaus/App.kt` | The screen |
| `shared/src/commonMain/kotlin/com/twinhaus/house/HouseViewer.kt` | The 3D view (`expect`), with paths and bridge constants |
| `shared/src/androidMain/.../house/HouseViewer.android.kt` | Android: `WebView` served by `WebViewAssetLoader` |
| `shared/src/iosMain/.../house/HouseViewer.ios.kt` | iOS: `WKWebView` with a custom URL scheme handler |
| `shared/src/commonMain/composeResources/files/house/` | **Git-ignored.** The copied artifacts of your home |

## The 3D content: the artifacts contract

The 3D content comes from [3d-house-renderer](../3d-house-renderer/README.md).
`copy_to_app.py` copies exactly this into `composeResources/files/house/`:

| From | To |
|---|---|
| `artifacts/manifest.json` | `files/house/manifest.json` |
| `artifacts/models/` | `files/house/models/` |
| `artifacts/viewer/` | `files/house/viewer/` |

- **Manifest:** rooms, devices with their Home Assistant `entityId`, model paths, camera.
  Schema: [manifest.schema.json](../3d-house-renderer/spec/manifest.schema.json), explained in
  [spec/README.md](../3d-house-renderer/spec/README.md).
- **Viewer and bridge:** a three.js viewer with a JavaScript bridge
  (`setDeviceState`, `focusRoom`, `resetCamera`, `onDeviceTapped`, `onRoomTapped`, and more).
  API: [BRIDGE.md](../3d-house-renderer/preview/viewer/BRIDGE.md).

The viewer needs `fetch`, which does not work on `file://` URLs. On Android the files are
served from the app's assets under `https://appassets.androidplatform.net/`; on iOS under the
custom scheme `twinhaus-house://`. Neither touches the network.

**Privacy:** the copied files describe a real home (floor plan, room names, entity IDs). The
folder is git-ignored and the repo's secret check blocks it. An APK or IPA built with it
contains your home, so do not share such builds.

## How the app displays 3D

The first screen uses three.js in a WebView. Whether that stays the long-term choice is
recorded in [0005 3D display layer](../wiki/decisions/0005-3d-display-layer.md).

## Tests

- Android: `./gradlew :shared:testAndroidHostTest`
- iOS: `./gradlew :shared:iosSimulatorArm64Test`

## Rules

Privacy, secrets and conventions: [CLAUDE.md](CLAUDE.md), the root [CLAUDE.md](../CLAUDE.md)
and [SECURITY.md](../SECURITY.md).
