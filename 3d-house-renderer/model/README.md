# model/

**Git-ignored.** Everything here except this file and `.gitkeep` stays on your machine.

This folder holds `house.json`: the single source of truth for your house. Walls, rooms,
doors and windows, the essential furniture and every smart device are described here as
data, in meters. It reveals the floor plan and your Home Assistant entity IDs, so it is never
committed.

| File | Content |
|---|---|
| `house.json` | The house. Written by Claude Code (agent `plan-tracer`, skills `add-furniture`, `add-device`), corrected with your tape measurements |

- Format: [../spec/house.schema.json](../spec/house.schema.json), explained in [../spec/README.md](../spec/README.md).
- Check it: `python tools/validate.py house` (run in `3d-house-renderer/`).
- Every element has a `provenance` (where the value comes from and how sure it is).
  Low-confidence values are questions for you, not facts.
- To change the house, change `house.json` and rebuild with `python tools/build.py`.
- An example with invented data: `python tools/make_test_house.py --out <some temp folder>/house.json`.

Keep your own backup of `house.json`. Git does not track it.
