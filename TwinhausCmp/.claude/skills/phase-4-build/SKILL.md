---
name: phase-4-build
description: Phase 4. Build one unit (_foundation, a feature, a change request or a small fix) from its approved plan by implementing, verifying, smoke-testing, polishing and reviewing it. Use when the orchestrator starts or resumes a build.
---

# Phase 4: Build (run by the orchestrator, for one unit)

You coordinate; you do not write feature code and you do not read source code.
Everything this phase records goes to `delivery/Phase_4_Build/<unit>/`:
`progress.md` (what has been done), `verify.md`, `visual.md`, `review_Draft.md`, and
`evidence.log` plus `smoke/`, which only the scripts write.
After every step run `scripts/progress.sh <unit> <step> done|blocked|failed "<note>"`.
Run it once with step `start` before anything else: it makes `<unit>` the active unit, so
every `verify.sh`, `smoke.sh` result lands in that unit's `evidence.log` with the commit.
A report counts only if `evidence.log` shows the result; a claim without a line there
is treated as not done.

## Preconditions
- The plan is approved: `delivery/Phase_3_Plan/<unit>_Approved.md`
  (for a change request: `delivery/Changes/CR-<n>_Approved.md`).
- Every ADR the plan refers to is approved.
- The units it depends on are built (their `review_Approved.md` exists).
- `git status` is clean. If not, stop and report the uncommitted changes.
- `scripts/doctor.sh` has no FAIL (run it once per session).

## Resume
Read `progress.md`. Skip every step that has a `done` line and continue with the next.
A task that was cut off has no `done` line and is simply run again.

## A. Implement
1. Run the first task (F0 or T0) with one `implementer` subagent. F0 follows
   `.claude/skills/project-setup/SKILL.md`; T0 follows its section "Adding a feature
   module later". Then `scripts/verify.sh quick` must pass. Continue only if it does.
2. For each following task in dependency order, start one `implementer` subagent with
   exactly this and nothing else:
   - the task block from the plan and the contract signatures it needs
   - the text of the scenarios it covers (from the approved spec, by id)
   - for UI tasks: that screen's section of the approved design file
   - which file of `.claude/skills/clean-patterns/` matches its layer (or the
     reference feature named in `PROJECT.md`, once there is one)
   - the module to verify: `scripts/verify.sh task <feature name>` (resolves to
     `:feature:<name>`; use `core/<name>` or `shared` for those modules)
3. Sequential by default. Run tasks marked `parallel:` concurrently only if the human
   asked for it and git worktrees are in use.
4. Read only the subagent's report. Record `scripts/progress.sh <unit> <task> done <commit>`.
   On "blocked" or "contract change needed": record `blocked`, stop, tell the human.
   Never edit contracts or plans.

## B. Verify
1. Run `scripts/verify.sh full`, then `scripts/ac-coverage.sh <feature>` (skip coverage
   for `_foundation`; for a change request use the feature it names).
2. On failures, group them by rule ID, file or task and start one `implementer` in fix
   mode per group with only: the filtered output, the files involved, the rule text from
   architecture section 12 or the related scenario text.
   Maximum 2 fix rounds in total, re-running step 1 after each.
3. Write `verify.md` (maximum 30 lines): result per check, remaining failures with rule
   ID, file and line, uncovered scenario ids. Never report success unless every check passed.

## B2. Smoke check on a device (skip for `_foundation` only if it has no screen yet)
Needs the plan's "End-to-end check" table and `scripts/doctor.sh` without an Android CLI
warning. If the CLI is missing, record `B2 blocked "no android CLI"` and continue with C;
the review then marks the smoke scenarios `not verifiable`.
Start one `implementer` in smoke mode with only the table and this procedure:
1. `scripts/smoke.sh start` (builds the mock variant, starts the emulator if needed).
2. For each row: run its steps with `android input tap|text|scroll <selector>` and
   `--wait=<ms>`, then `scripts/smoke.sh capture <row id>`, then check the expected
   result in the captured layout (`<row id>.layout.json`), by text, test tag or content
   description. Never judge from memory of the code.
3. Report per row: pass or fail and the capture name. On a fail it does not fix code;
   the orchestrator starts a fix-mode implementer with the capture and the scenario,
   then runs B and B2 again (counts toward the 2 fix rounds).
On macOS also run `scripts/smoke.sh ios` once per feature and note the screenshot.

## C. Polish (skip for units without UI, and say so)
Needs `delivery/Phase_2_Design/<feature>.visual.json`.
1. If `delivery/Phase_2_Design/ref/<feature>/` is missing or older than the JSON file
   or the feature's board file, run `scripts/design-export.sh <feature>` (renders the
   boards with `DESIGN_RENDER`). If it cannot render, stop and tell the human.
2. Run `scripts/verify.sh visual <feature>`. `pixel` screens pass or fail by diff;
   `look` screens are listed as LOOK with both image paths.
3. For each failing `pixel` screen and each `look` screen (maximum 5 per round) start one
   `implementer` with only: the reference image, the actual image, the diff image (pixel
   only), the screen's design section and its `Content` composable. For a `look` screen
   it first lists the differences it sees (layout, spacing, size, color, typography,
   missing or extra elements), ignoring data that differs only because the board
   generates it, then fixes them, using design tokens. The implementer needs a model
   with image input.
   Its inner loop is the `<X>ContentPreview` render (when a preview renderer is
   available), and `verify.sh visual` only to confirm.
4. Maximum 3 rounds. Differences that look like rendering (text anti-aliasing, shadows,
   fonts) are not chased: list them for the human, who decides on masks or tolerances.
5. Write `visual.md` (maximum 25 lines): per screen pass or fail (pixel: % difference;
   look: "matches" or the differences left), remaining differences with image paths,
   rendering differences.
   This checks Android/JVM rendering only; remind the human to look at iOS for new screens.

## D. Review
Start the `reviewer` subagent with: "Follow `.claude/skills/phase-4-build/review.md`
for `<unit>`". It writes `review_Draft.md` with three parts (acceptance criteria, code
quality, architecture) and the merge request text. Do not fix findings automatically;
report them to the human. Findings typed `spec gap` or `plan gap` go to the human as
questions (workflow section 4b), never to an implementer.

## Finish
Report in 8 lines or fewer: tasks done, verify result, polish result, review verdict
with the number of scenarios not fulfilled, and the path of `review_Draft.md`. The human
reviews it and the diff; approving `review_Draft.md` marks the unit as built. If the
human wants findings fixed, run one `implementer` in fix mode per finding group, then
repeat B to D.

After the first feature is approved, suggest to the human to name it as the reference
feature in `PROJECT.md`.

## Small fixes (FIX-<n>)
Follow the change-request skill, part F, instead of A to D. Preconditions are the
fix file and a clean tree; the plan is not needed.
