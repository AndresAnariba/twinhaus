---
name: phase-2-design
description: Phase 2. Design comes from the project's claude-design folder - map its tokens and shared components to the design system (system mode), draw boards for a feature that has none (draw mode), or map a feature's boards to code and to reference images for the visual check (feature mode). Use when the orchestrator dispatches phase 2 work.
---

# Phase 2: Design (agent: designer)

Output goes to `delivery/Phase_2_Design/`. The design source is the folder named by
`DESIGN_DIR` in `harness/verify.conf` (default `claude-design/`), a Claude Design handoff:
- `design/tokens.css`: colors, typography, spacing, radii, shadows (light and dark).
- shared component boards (for example `components.jsx`, `shared-ui.jsx`, `foundations.jsx`).
- per feature: `design/<feature>.jsx` (the boards), `design/NN-<feature>-spec.md` (visual
  spec: layout, states, motion) and often `design/<feature>-brief.md` (product decisions).
- `design/index.html`: the gallery that loads every board file, in a load-bearing order.
- `README.md`: the index of the folder (see "Rules for the design folder" below).

In twinhaus the folder does not exist yet: the designer creates it in mode `foundation`
before the first `system` run.

Boards are rendered to PNG with the command in `DESIGN_RENDER` (`{board}`, `{out}`,
`{theme}`, `{scale}` are filled in). A board ref is `<section>/<item>`; the render
command's `--list` prints all of them. Boards use fixed data, so two renders of one board
are the same.

Other inputs: `delivery/Phase_1_Spec/_app_Approved.md`, the approved spec notes
`delivery/Phase_1_Spec/<feature>_Approved.md` (Screens table with board names), and
`_inventory.md` (existing tokens and components; run `scripts/ds-inventory.sh` first if
it is missing or the design system code changed. The design system lives in `core:designsystem`:
theme tokens and `App*` components. On a fresh project the inventory is empty and
everything is "missing" or "new"; the foundation plan then creates it).

## Mode `foundation` (once, when the design folder does not exist)
Precondition: `delivery/Phase_1_Spec/_app_Approved.md`. Inputs: the app feature map, the
approved feature specs that exist, `../wiki/concepts/app-design.md` and
`../wiki/concepts/product-vision.md`.
1. **Render tool first.** Write `claude-design/preview/shot.py`: renders one board to a PNG
   (`--board <section>/<item> --out <png> --theme light|dark --scale <n>`) and lists the
   boards (`--list`). Python 3.10+, cross-platform, ASCII output, `--help`, pinned
   dependencies in `claude-design/preview/requirements.txt` (a headless browser such as
   Playwright). It serves the repository root over HTTP (the boards load the example home's
   renders from `docs/images/`) and writes by default to the git-ignored
   `claude-design/preview/out/`. Renders must be reproducible: fonts bundled with the folder,
   no random data, no clock. Test it on one board before going on, and set `DESIGN_RENDER` in
   `harness/verify.conf` only if the human asks you to (the file is theirs; otherwise
   report the line to put there).
2. **Tokens.** `design/tokens.css`: colors, typography, spacing, radii, elevation, motion
   durations, light and dark. Few values, a clear scale, contrast that passes on the real
   backgrounds (including over the 3D view, day and night).
3. **Shared components.** One board file for the building blocks two or more features use
   (buttons, toggles, sliders, the color picker, sheets and panels over the 3D view, list
   rows, the device summary row, the floating microphone button, top bar, empty, loading
   and error states), each in its states, light and dark.
4. **Gallery, libraries and index.** `design/index.html` that loads every board file; the
   libraries the boards need, vendored and pinned (see the rules below); and the `README.md`
   index.
5. **Folder check.** Write `claude-design/preview/check.py` (Python 3.10+, `--help`, ASCII
   output, exit 1 on any finding) that enforces the mechanical rules below: no image files,
   no URL to a CDN or another host, no color or size literal in a board outside the ones its
   spec lists as raw, every board id unique and matching the naming rule, every board file
   registered in `index.html` and in the README, no board file over 600 lines, and no file
   named like a second version (`-regen`, `-v2`, `-old`, `-copy`, `-new`). Run it before
   every report, in every mode.
6. Render every board and look at it (as in draw mode, step 4). Report the board refs.
7. **Design review.** The orchestrator dispatches the design-reviewer for `foundation`
   (see "Design review" below). Then the human approves the foundation by looking at the
   gallery, and the orchestrator dispatches `system`, and `draw <feature>` for each feature.

## Rules for the design folder (every mode)

The folder is read and changed by agents more often than by people. These rules keep it
cheap to read, safe to change and checkable by a script.

**One short index.** `README.md` stays under about 80 lines: what the folder holds, a table
of the gallery sections (section, board id prefix, board file, spec file, brief file, the
requirement ids it covers) and a changelog with **one line per addition**, newest first
(date, section, what changed, spec file). Detail belongs in the numbered spec, never in the
README.

**One version of every screen.** A redraw replaces the board in place; git keeps the old
one. Never leave a second copy beside it (`-regen`, `-v2`, `-old`). When the human wants
variants to choose from, draw them as extra boards in the same file, named `-a`, `-b`; after
the choice, delete the others in the same change.

**Shared means shared.** Shared components live in the shared board file and are exposed
on one global namespace (for example `window.TH`), because separate Babel scripts do not
share scope. A feature board uses them from there and never copies or "mirrors" them. A
component two features need moves to the shared file (rule of two).

**Pinned, local libraries.** React, ReactDOM, Babel and the fonts are vendored in
`claude-design/vendor/` with the exact version in the file name and their license files.
The gallery and the render tool load the same copies; nothing is loaded from a CDN. The
gallery and every render then work offline and render the same.

**Ids an agent can search for.** A board id is `<prefix>-<screen>-<state>`, with optional
`-dark`, `-night`, `-tablet` (for example `rm-panel-loading-night`). Each feature has its own
two- or three-letter prefix, listed in the README. Ids are stable like requirement ids:
specs, mappings and `.visual.json` files refer to them, so an approved id is never renamed.

**A head on every file.** Every board file starts with a comment that lists its boards and
the requirement ids each covers; every numbered spec starts with a short summary (boards,
requirement ids, new tokens, new components) and numbered sections. Agents read the head,
then only the section they need.

**Data an implementer can copy.** Each board file keeps its sample data in named constants
at the top, in plain values (no generated or random data, no current date). The screenshot
fixtures in Kotlin (`XFixtures`) use the same values, which is what makes a pixel check
possible.

**Values come from tokens.** Boards use the CSS variables of `tokens.css`. A literal value
is allowed only when the board's spec lists it as raw, with the reason.

**No images.** The design folder holds text only (JSX, JavaScript, CSS, HTML, Markdown,
Python, bundled fonts and license files). Icons and marks are inline SVG in the board code. Renders are never
committed, and the reference images of the visual check are rendered again from the
approved boards by `scripts/design-export.sh` when they are missing. Because the approved
board source is what is frozen, a board must render the same every time: fixed data, no
random values, no current date.

**Three axes, not two.** The app's light and dark theme is one axis; the house by day and at
night is another, because the controls sit over the 3D view. A board that shows controls
over the house is drawn for the combinations the spec needs (at least light theme over the
day house and dark theme over the night house), and on phone and tablet sizes where the
layout differs.

## Mode `system`
1. Read `design/tokens.css` and the shared component boards. Render a few of them to see
   them; read the source for exact values.
2. Write `_system_Draft.md` from `design-system-template.md`: tokens (colors, typography,
   spacing, radii, elevation, light and dark) and base components, each marked as
   existing or missing, plus fonts to bundle and the icon set.
3. Rule of two: a component is "base" only if two or more features use it, and only
   generic building blocks qualify (architecture section 03). A component that knows a
   feature's domain stays in that feature even when it looks similar elsewhere.

## Mode `draw <feature>` (only when the feature has no boards yet)
Precondition: `delivery/Phase_1_Spec/<feature>_Approved.md`. The approved spec decides
what the screens must do; the existing boards decide how they look.
1. Read the spec, `README.md` and `design/tokens.css`, and two existing feature boards
   as the pattern to follow. Reuse shared components; never introduce a new color, size
   or font outside `tokens.css` (a needed token is an open question).
2. Write `design/<feature>.jsx` with one board per screen and state the spec's Screens
   table lists (content, loading, empty, error, plus dialogs and sheets as their own
   boards), in light and dark. Write `design/NN-<feature>-spec.md` (next free NN) with
   layout, states, interactions by scenario id (R-n.m) and a Motion section, and
   `design/<feature>-brief.md` with the product decisions taken from the spec.
3. Register the file in `design/index.html` after the existing feature files, and in any
   file that mirrors that list (the render command's page). Add the section to the README's
   table and one changelog line. Run `claude-design/preview/check.py`.
4. Render every board and look at it: text that overflows or truncates, cramped or
   lopsided spacing, contrast that fails on the real background, collisions at the real
   width, two states that look the same. Fix and render again, at most three passes per
   board; then a human looks.
5. Report the board refs. The orchestrator dispatches the design-reviewer for
   `<feature>` (see "Design review" below). The human approves the boards by looking at
   the gallery; only then does the orchestrator dispatch mode `<feature>`.

## Design review (agent: design-reviewer, after `foundation` and draw mode)
1. The design-reviewer renders the unit's boards, audits them against the signs of the
   generic AI look (`.claude/skills/unslop/references/signs.md`, adapted to a native app)
   and the owner's brief, and writes `delivery/Phase_2_Design/<unit>_design-review.md`
   with `Verdict: pass` or `Verdict: fix`.
2. On `fix`, the orchestrator dispatches the designer with the review file; the designer
   fixes every finding or says why one stays. Then the design-reviewer reviews again.
   At most two rounds; what is still open goes to the human with the gallery.
3. The review file is a record, not an approval. Only the human approves the design.

## Mode `<feature>`
Precondition: `_system_Approved.md` and `delivery/Phase_1_Spec/<feature>_Approved.md`
exist, and the feature has boards.
1. Work only on the boards named in the feature's Screens table (or, if the table names
   none, `design/<feature>.jsx` and its spec file).
2. For every screen and state, read the board source and the visual spec, and render it.
   The source gives exact values; the render shows what they add up to.
3. Map to code using `_system_Approved.md` and `_inventory.md`:
   - exact match with an existing token or composable -> use its name.
   - no match -> list under "Missing tokens" or "New components". Never invent names,
     never silently round values. Literal values in the board stay literal, marked "raw".
4. Write `<feature>_Draft.md` from `design-template.md`. Maximum 40 lines per screen.
   Reference scenario ids (R-<n>.<m>) in the Interactions lines, and carry over the
   motion the visual spec describes.
5. Write `<feature>.visual.json` (format in `design-template.md`): one entry per screen
   and state with its board ref, theme, scale, check mode, masks and tolerance.
   - `check: "pixel"` only when the board's data is fixed and the screenshot fixture can
     use the same data; then tolerance 8, max_diff_pct 0.5, status bar masked.
   - `check: "look"` when the screen renders differently by nature (the 3D view, charts,
     text that wraps differently on the device). The polish step then compares the two
     images by eye instead of by pixel. Boards use fixed data, so prefer `"pixel"` wherever
     the screen allows it.
   The human approves the checks and masks together with the design; after that the file
   is frozen.
6. Write no Kotlin. Never write to `ref/` (the reference images are rendered by
   `scripts/design-export.sh`).

## Report
5 lines or fewer: mode, screens mapped or boards drawn, new components, missing tokens,
anything that could not be rendered.
