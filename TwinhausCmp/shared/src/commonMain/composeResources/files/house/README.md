# files/house/

**Git-ignored.** Everything here except this file stays on your machine.

This folder holds the app's copy of the generated 3D artifacts of your home: `manifest.json`,
`models/` and `viewer/`. They contain the floor plan, room names and Home Assistant entity
IDs, so they are never committed.

Fill or refresh it from the repo root with:

```
python 3d-house-renderer/tools/copy_to_app.py
```

Without these files the app shows a hint instead of the 3D view.
