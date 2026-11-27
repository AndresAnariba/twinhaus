---
name: visual-qa-loop
description: Run the build, preview, compare and fix loop until the house passes visual QA against the room photos, the style reference and the product vision, or until the owner's input is needed. Use after tracing the plan, after adding furniture or devices, and before packaging.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(python tools/*)
---

# visual-qa-loop

Run in `3d-house-renderer/`. The loop from `CLAUDE.md`:

```
build -> render preview -> visual-qa -> fix -> repeat
```

## Inputs
- `model/house.json` and a working build.
- References: `references/house-plan/`, `references/rooms/<room>/`, `references/style/`.
- Acceptance criteria: `../wiki/concepts/product-vision.md` and `../wiki/concepts/vision-checklist.md`.

## Steps
1. **Build and preview:** `python tools/build.py --preview`, `python tools/package.py --no-changelog`,
   `python tools/preview.py` (plus a shots file for lights on, an evening scene, active devices).
2. **QA:** the `visual-qa` agent (or you, following its instructions) compares every preview
   with the plan, the room photos, the style reference and the vision checklist, and writes
   `../wiki/private/qa/<date>-<scope>.md` with a verdict and findings.
3. **Fix** every blocker and major finding at its source:
   - layout, sizes, positions, colors of this house: `model/house.json`;
   - how things are built or lit in general: the Blender scripts (`model-builder`);
   - a device's likeness: its builder (`device-modeler`);
   - display behaviour: the viewer (`viewer-builder`).
4. **Repeat** from step 1. Use `--no-bake` while only geometry changes, bake again before judging light.
5. **Stop** when one of these is true:
   - verdict PASS;
   - the remaining findings need the owner (a measurement, a photo, a decision): collect
     them as one short list of concrete questions and ask;
   - three rounds brought no improvement on a finding: stop and report it instead of looping.

## Outputs
- QA reports in `../wiki/private/qa/`, updated `house.json` and code, current previews.
- A summary for the owner: verdict, what was fixed, what is open, questions.

## Done criteria
- The final report says PASS, or NEEDS OWNER INPUT with specific questions.
- Never silently guess a physical value to get a pass: ask for a tape measurement.
- Lessons that apply beyond this house are filed with `wiki-ingest`; house facts stay in
  `../wiki/private/`.
