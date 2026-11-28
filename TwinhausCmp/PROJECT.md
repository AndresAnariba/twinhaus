# twinhaus

## What it is
A smart-home app for Home Assistant that shows the home as an interactive isometric 3D
dollhouse: tap a room to open it, tap a device to control it, and see every change in the
model. Open source; the 3D model of a home is built from its floor plan and photos by
`../3d-house-renderer/`. What the app should contain: `../wiki/concepts/app-design.md`.

## Facts
- Namespace root: `com.twinhaus`   App package: `com.twinhaus.app` (module `shared`)
- Features: `feature/<name>` = `:feature:<name>`   Core: `core/<name>` = `:core:<name>`
- Core modules in use: to be decided in the foundation plan, plus `core:houseviewer` (the 3D view, architecture section 14)
- Platforms: Android (min SDK 24, target SDK 37); iOS exists as a thin host but is not built or tested yet (no Mac)
- Database and preferences: to be decided in the foundation plan (scenes, automations and the device links are stored in the app; light and dark mode are a setting)
- Feature convention plugin id: `kmp.feature` (also set in `konsist/build.gradle.kts`)
- Build variants: `mock` (the invented example home and a fake Home Assistant), `real` (the owner's home and their Home Assistant)   Smoke variant: `mockDebug`
- Reference feature: none yet; set to the first approved feature
- Design: `claude-design/` (created by the designer in phase 2), gallery `claude-design/design/index.html`
- Release state: in development, not released

## Constraints the code does not show
- The repository is public and the owner's home is private: only the example home appears
  in anything committed (`CLAUDE.md`, privacy rules).
- The owner's house files are git-ignored and must never be read by agents. The `mock`
  variant uses the example home, built locally from
  `../3d-house-renderer/examples/example-home/example-home.json` with the renderer.
- The 3D view is a WebView with a JavaScript bridge (`../wiki/decisions/0005-3d-display-layer.md`).
  Robolectric does not render it; its behaviour is tested by the renderer's browser checks
  (`../3d-house-renderer/tools/check_lamps.py`, `check_gestures.py`).
- Home Assistant features were checked for feasibility in `../wiki/concepts/app-design.md`
  (section "Can Home Assistant do this?"). Scenes live in the app; automations are defined
  in the app and run by Home Assistant.
- iOS is skipped until a Mac is available.

## Where things are
- Specs: `delivery/Phase_1_Spec/openspec/specs/`   Notes: `delivery/Phase_1_Spec/notes/`
- The wiki (decisions, concepts, the app design): `../wiki/`
- The 3D pipeline and the viewer's bridge: `../3d-house-renderer/`, `../3d-house-renderer/preview/viewer/BRIDGE.md`
