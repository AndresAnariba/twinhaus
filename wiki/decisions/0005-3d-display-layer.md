---
type: decision
title: 3D display layer in the app (proposed)
description: Proposal to render the dollhouse with three.js in a WebView under a native Compose UI, compared with native engines per platform. Not decided.
tags: [3d, app, threejs, webview, filament, realitykit, compose-multiplatform]
status: draft
decision_status: proposed
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# 0005: 3D display layer in the app (proposed)

> **Status: proposed. This is not decided.** The owner decides when the app is set up.

## Context

The app is Compose Multiplatform for Android and iOS. It must show the artifacts of the
[3D pipeline](/decisions/0004-3d-pipeline.md) with the camera, navigation and interaction
behaviour of the [product vision](/concepts/product-vision.md). All text and controls are
native UI on top of the 3D scene.

## Proposal

**three.js in a WebView** (Android WebView, iOS WKWebView), with a native Compose UI overlay
and a JavaScript bridge (`setDeviceState`, `focusRoom`, `resetCamera`, `onDeviceTapped`,
`onRoomTapped`).

## Options

### A. three.js in a WebView (proposed)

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

## Consequences if A is accepted

- The viewer bundle and its bridge API become part of the artifacts contract.
- The app needs a small WebView host per platform and a typed wrapper around the bridge.

## Current state (2026-11-27)

The owner asked for the app's first screen to be a WebView that shows the dollhouse and can
be rotated. It is implemented as option A: `HouseViewer` in `TwinhausCmp/shared`, Android
`WebView` with `WebViewAssetLoader`, iOS `WKWebView` with a custom URL scheme handler. This
gives real measurements for the open questions below. The decision stays **proposed** until
the owner confirms it as the long-term choice.

## What the pipeline does meanwhile

The renderer builds a three.js viewer in any case, because it is needed for previews and
visual QA. That does not commit the app to option A: `house.glb`, the device models and
`manifest.json` are engine-neutral glTF and JSON.

## Open questions

- Measured start-up time and frame rate of the viewer in a WebView on the owner's devices.
- Whether transparent WebView backgrounds and Compose overlays compose cleanly on iOS.
