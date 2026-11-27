# TwinhausCmp

The twinhaus app: Compose Multiplatform for Android and iOS.

> **Placeholder.** The app has not been started. It is built after the 3D model of the house
> is done. This folder currently holds only documentation and the Claude Code safety hook.

## What it will be

One app that controls the whole smart home through Home Assistant, with a classic dashboard
and an interactive 3D dollhouse of the home. The requirements are in the
[product vision](../wiki/concepts/product-vision.md).

## What it consumes: the artifacts contract

The 3D content comes from [3d-house-renderer](../3d-house-renderer/README.md) as a
copy-paste ready folder.

| Copy | To |
|---|---|
| `artifacts/manifest.json` | `composeResources/files/house/manifest.json` |
| `artifacts/models/` | `composeResources/files/house/models/` |
| `artifacts/viewer/` | `composeResources/files/house/viewer/` |

- **Manifest:** rooms, devices with their Home Assistant `entityId`, model paths, camera.
  Schema: [manifest.schema.json](../3d-house-renderer/spec/manifest.schema.json), explained in
  [spec/README.md](../3d-house-renderer/spec/README.md).
- **Viewer and bridge:** a three.js viewer with a JavaScript bridge
  (`setDeviceState`, `focusRoom`, `resetCamera`, `onDeviceTapped`, `onRoomTapped`, and more).
  API: [BRIDGE.md](../3d-house-renderer/preview/viewer/BRIDGE.md).
- **Copy instructions:** [artifacts/README.md](../3d-house-renderer/artifacts/README.md).

The copied files describe a real home and must stay out of git.

## Open decision

How the app displays the 3D scene is **proposed, not decided**: three.js in a WebView with a
native Compose overlay, or native engines per platform. See
[0005 3D display layer](../wiki/decisions/0005-3d-display-layer.md).

## Rules

Privacy, secrets and conventions: [CLAUDE.md](CLAUDE.md), the root [CLAUDE.md](../CLAUDE.md)
and [SECURITY.md](../SECURITY.md).

---

This is a Kotlin Multiplatform project targeting Android, iOS.

* [/iosApp](./iosApp/iosApp) contains an iOS application. Even if you’re sharing your UI with Compose Multiplatform,
  you need this entry point for your iOS app. This is also where you should add SwiftUI code for your project.

* [/shared](./shared/src) is for code that will be shared across your Compose Multiplatform applications.
  It contains several subfolders:
  - [commonMain](./shared/src/commonMain/kotlin) is for code that’s common for all targets.
  - Other folders are for Kotlin code that will be compiled for only the platform indicated in the folder name.
    For example, if you want to use Apple’s CoreCrypto for the iOS part of your Kotlin app,
    the [iosMain](./shared/src/iosMain/kotlin) folder would be the right place for such calls.
    Similarly, if you want to edit the Desktop (JVM) specific part, the [jvmMain](./shared/src/jvmMain/kotlin)
    folder is the appropriate location.

### Running the apps

Use the run configurations provided by the run widget in your IDE's toolbar. You can also use these commands and options:

- Android app: `./gradlew :androidApp:assembleDebug`
- iOS app: open the [/iosApp](./iosApp) directory in Xcode and run it from there.

### Running tests

Use the run button in your IDE's editor gutter, or run tests using Gradle tasks:

- Android tests: `./gradlew :shared:testAndroidHostTest`
- iOS tests: `./gradlew :shared:iosSimulatorArm64Test`
