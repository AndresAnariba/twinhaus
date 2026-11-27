---
name: package-artifacts
description: Validate and package the artifacts for the app - manifest validation, viewer bundle, changelog entry - and report where to copy them. Use when a build has passed visual QA and should be handed to the app.
allowed-tools: Bash(python tools/*), Read, Glob
---

# package-artifacts

Run in `3d-house-renderer/`. Usually executed by the `artifact-publisher` agent.

## Inputs
- A current build in `artifacts/` that passed visual QA.
- A one-line description of what changed since the last package.

## Commands
```
python tools/validate.py house
python tools/validate.py manifest
python tools/package.py --message "<what changed>"
python tools/preview.py
```
`package.py` validates `manifest.json` against `spec/manifest.schema.json` before and after
bundling, so an invalid manifest is never packaged.

## Steps
1. Validate both documents. Stop on any error and report it.
2. Check that the build is newer than `model/house.json`; otherwise rebuild first.
3. Package with a factual message.
4. Verify: `manifest.json` has `viewer.entry`; every referenced file exists;
   `artifacts/CHANGELOG.md` has the new entry.
5. Refresh the previews so they match the package.
6. Report the size and the copy instructions from `artifacts/README.md`: copy `manifest.json`,
   `models/` and `viewer/` into the app's `composeResources/files/house/` folder. `previews/`
   and `CHANGELOG.md` are not shipped.

## Outputs
- `artifacts/viewer/` (bundle and `BRIDGE.md`), updated `artifacts/manifest.json`,
  a new entry in `artifacts/CHANGELOG.md`, fresh `artifacts/previews/`.

## Done criteria
- Both validations pass after packaging.
- The changelog entry describes the change.
- `git status` shows nothing from `artifacts/`; nothing was copied into a tracked folder.
