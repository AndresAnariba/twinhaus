# docs/

Images used by the READMEs. All of them show the **invented example home**
(`3d-house-renderer/examples/example-home/`), never a real one.

| File | Shows |
|---|---|
| `images/test-house-floor-plan.png` | The example home's floor plan: one of the two pictures it was built from |
| `images/test-house-style.png` | The example home's style sheet: the other picture it was built from |
| `images/test-house-home.png` | The built example home by day, whole-house view |
| `images/test-house-night.png` | The same view at night, every device on |

The two reference pictures are drawn by
`3d-house-renderer/examples/example-home/draw_references.py`. To refresh the two renders,
build the example home (its `README.md` says how), then take the screenshots with
`node preview/screenshot.mjs --artifacts <folder> --shots <file>` in `3d-house-renderer/`, at
1280 x 960: the whole house by day with everything off, and at night with every lamp on and
every radiator, speaker and robot working.

Renders, screenshots or photos of a real home must never be added to this folder. The secret
check allows images here only with names starting `test-house-`.

Project documentation lives elsewhere: the [root README](../README.md), the
[renderer README](../3d-house-renderer/README.md) and the [wiki](../wiki/README.md).
