---
type: decision
title: 3D display layer in the app
description: The dollhouse is rendered with three.js in a WebView under a native Compose UI. Native engines per platform were weighed and set aside.
tags: [3d, app, threejs, webview, filament, realitykit, compose-multiplatform]
status: stable
decision_status: accepted
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T08:07:00Z'
---

# 0005: 3D display layer in the app

> **Status: accepted.** The owner decided on 2026-11-28 to stay with the WebView.

## Context

The app is Compose Multiplatform for Android and iOS. It must show the artifacts of the
[3D pipeline](/decisions/0004-3d-pipeline.md) with the camera, navigation and interaction
behaviour of the [product vision](/concepts/product-vision.md). All text and controls are
native UI on top of the 3D scene.

## Decision

**three.js in a WebView** (Android WebView, iOS WKWebView), with a native Compose UI overlay
and a JavaScript bridge (`setDeviceState`, `focusRoom`, `resetCamera`, `onDeviceTapped`,
`onRoomTapped`).

## Alternatives considered

### A. three.js in a WebView (chosen)

Pros:
- One renderer and one interaction implementation for both platforms.
- The same viewer runs in a desktop browser, so the renderer pipeline can test and
  screenshot it (Playwright) without a device.
- glTF, lightmaps, emissive materials and raycasting are well supported.
- The viewer ships inside `artifacts/`, so the 3D contract is self-contained.

Cons:
- WebView start-up time and memory overhead.
- A bridge between JavaScript and Kotlin to maintain, with asynchronous messaging.
- Touch handling must be coordinated between the WebView and Compose overlays.
- WebGL performance and behaviour depend on the system WebView / WKWebView version.
- Loading local files into a WebView needs care on both platforms (asset loader, file access rules).

### B. Native engines through expect/actual

Filament or SceneView on Android, RealityKit or SceneKit on iOS.

Pros:
- Best performance and lowest memory use.
- No web layer and no bridge; direct state binding.
- Native gesture handling.

Cons:
- Two renderers and two implementations of camera, transitions, wall fading, glow and
  picking, which must be kept visually identical.
- Different material and lighting models per engine; baked lightmaps need per-engine handling.
- Cannot be tested in a desktop browser by the pipeline.
- More platform-specific code for a single developer.

## Consequences

- The viewer bundle and its bridge API become part of the artifacts contract.
- The app needs a small WebView host per platform and a typed wrapper around the bridge.

## Current state (2026-11-27)

The owner asked for the app's first screen to be a WebView that shows the dollhouse and can
be rotated. It is implemented as option A: `HouseViewer` in `TwinhausCmp/shared`, Android
`WebView` with `WebViewAssetLoader`, iOS `WKWebView` with a custom URL scheme handler. This
gives real measurements for the open questions below.

## How it was decided (2026-11-28)

- The owner wants the app to feel like a premium product, and eventually wants automatic day
  and night with real sun shadows, grass, and visible weather (see
  [day and night with the real sun](/concepts/day-night-lighting.md)). These make the scene
  move all the time, which is where a native engine has more headroom than a WebView.
- To compare, an Android-only prototype with Filament was started next to the WebView viewer.
  It compiled, crashed on its first start, and was never seen drawing: the emulator shut
  down during both attempts. It is parked on the local branch `native-prototype`.
- The owner then decided for the WebView. The reasons:
  - The viewer already has room selection, fading walls, hidden ceiling lamps, baked lamp
    light, gestures, day and night. A native viewer would need all of it again, once per
    platform, and every later effect twice.
  - Writing that code is not the hard part. Checking it is: the web viewer is checked in a
    desktop browser (gesture check, lamp check, review sheets); a native viewer only on an
    emulator or phone, and the iOS one not at all from the owner's machine.
  - For grass, rain, snow and sky there are many existing three.js examples to start from.
- What stays true: a native engine has more headroom for a scene that moves all the time.
  Measure the WebView on the owner's phone when weather is built, and keep the weather
  frugal. The artifacts stay engine-neutral, so the way back remains open.

## What the pipeline does meanwhile

The renderer builds a three.js viewer in any case, because it is needed for previews and
visual QA. `house.glb`, the device models and `manifest.json` are engine-neutral glTF and
JSON, so another display layer could use them later.

## Open questions

- Measured start-up time and frame rate of the viewer in a WebView on the owner's devices,
  above all once the scene moves all the time (weather).
- Whether transparent WebView backgrounds and Compose overlays compose cleanly on iOS.
