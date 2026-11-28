# 3d-house-renderer/tools/

Command-line tools of the pipeline. Run them from `3d-house-renderer/`. Python 3.10+,
cross-platform. Every script supports `--help`.

| Script | Purpose |
|---|---|
| `validate.py house\|manifest` | Validate `house.json` or `manifest.json` against the schemas in `../spec/`, plus consistency checks |
| `build.py` | Validate, run Blender headless (geometry, lightmap bake, device models), write and validate `manifest.json`. The light of every lamp is baked too (`--lamp-size`). `--devices-only` keeps the house and its baked light and rebuilds only the device models and the manifest; a lamp that was moved loses its baked light until the next full build |
| `package.py` | Validate, bundle the viewer into the artifacts folder, add a changelog entry |
| `preview.py` | Screenshots of the packaged viewer with Playwright |
| `check_gestures.py` | Check the viewer's touch gestures (tap, rotate, tilt, pinch zoom, double tap) with real multi-touch input in headless Chromium |
| `check_lamps.py` | Check lamp switching (no new shaders in any combination), ceiling lamps, day and night, and recovery from a lost graphics context, in headless Chromium |
| `review_shots.py` | Render every view in every case (day, night, all off, all on, each lamp alone, combinations) and put the screenshots on labelled contact sheets in `artifacts/review/` |
| `check_square.py` | Measure in viewer screenshots (desktop or phone) whether the rooms are right-angled. Needs Pillow and numpy |
| `copy_to_app.py` | Copy the packaged artifacts into the app's git-ignored `files/house/` folder |
| `extract_frames.py` | Still frames from a walkthrough video with ffmpeg |
| `make_test_house.py` | Write the procedural test house (invented data) |
| `smoke_test.py` | Run the whole pipeline on the test house in a temp folder, including screenshots, the gesture check and the lamp check |
| `manifest.py` | Module: builds the manifest from `house.json` |
| `_blender.py`, `_node.py`, `_paths.py` | Helpers: run Blender and Node.js with paths from `config.local.json` |

Typical sequence:

```
python tools/validate.py house
python tools/build.py --preview
python tools/package.py --message "what changed"
python tools/preview.py
```

Defaults: input `model/house.json`, output `artifacts/`. Both are git-ignored. Use
`--house` and `--out` to work on another house, such as the test house.

Dependency: `jsonschema`, pinned in `../requirements.txt`.
