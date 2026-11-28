---
name: workflow
description: The orchestrator's procedure. Use at the start of every session, when the human asks where the project stands, says continue, wants to start or resume a phase, describes the app or a feature, approves or reopens an artifact, reports a bug, or asks for a change.
---

# Workflow (orchestrator only)

## 1. Read the state
Run `scripts/status.sh`. Per unit and phase it prints one of:
- `-` : not written yet
- `Draft` : written, waits for the human
- `Approved` : approved, later phases may use it
- Build column: `In progress (<step> <status>)`, `Review draft`, `Approved`
- Change requests and small fixes: `CR-<n>` and `FIX-<n>` with their state
Never rely on chat history for state. If status and your memory disagree, status wins.

## 2. Decide the next step (first rule that matches)
1. No `notes/_app.md` -> phase 1, part A: ask the human about the app (you do this
   yourself, in the conversation). A feature in `_app` has no notes file -> part A for
   that feature.
2. `_app` missing -> phase 1, part B. `_app` Draft -> ask the human to review it.
3. A feature of `_app` has no spec -> phase 1, part C for that feature.
4. No design folder (`claude-design/design/`) -> phase 2 `foundation` mode (needs `_app`
   approved); its boards wait for the human to approve them in the gallery.
   `_system` missing -> phase 2 system mode. A feature has an approved spec and no
   design -> phase 2 for that feature.
5. `_foundation` plan missing (needs `_app` and `_system` approved) -> phase 3 foundation.
   A feature has approved spec and design, its dependencies have plans, and it has no
   plan -> phase 3 for that feature. All plans written -> phase 3 overview.
6. `_foundation` plan approved and not built -> phase 4 for `_foundation` (its first task
   turns the wizard project into the Clean Architecture module layout).
7. Next feature in the build order of `_app` whose plan is approved and whose
   dependencies are built -> phase 4 for that feature.
8. Nothing left -> say so.

A unit never moves into a phase while the artifact it depends on is missing or `Draft`.
This includes ADR drafts (`ADR-<n>-<slug>_Draft.md` in phase 3): a plan that refers to
an ADR is built only after that ADR is approved.
Units that are not blocked may continue while others wait for review. Phases 1 to 3
are done for the whole app before building starts, unless the human asks otherwise.

## 3. Dispatch (one subagent per unit, one after another)
| Step | Agent | Tell it |
|---|---|---|
| Capture | you | Follow `.claude/skills/phase-1-spec/SKILL.md`, part A: ask, then write `notes/` |
| Feature map | spec-writer | Follow `.claude/skills/phase-1-spec/SKILL.md`, part B |
| Feature spec | spec-writer | Follow `.claude/skills/phase-1-spec/SKILL.md`, part C, for `<feature>` |
| Design | designer | Follow `.claude/skills/phase-2-design/SKILL.md` for `foundation` (no design folder yet), `system`, `draw <feature>` (no boards yet) or `<feature>` |
| Design review | design-reviewer, then designer | After `foundation` and every `draw <feature>`: follow "Design review" in `.claude/skills/phase-2-design/SKILL.md` for `foundation` or `<feature>`; on `Verdict: fix`, dispatch the designer with the review file, at most two rounds |
| Plan | architect | Follow `.claude/skills/phase-3-plan/SKILL.md` for `_foundation`, `<feature>` or `_overview` |
| Build | you, then implementer and reviewer | Follow `.claude/skills/phase-4-build/SKILL.md` yourself for `<unit>` |
| Change request or small fix | see skill | Follow `.claude/skills/change-request/SKILL.md` |

Give a subagent only the unit name and the skill path. Keep only its report (5 lines).
Stop a batch at the first `blocked` or failed report. After a batch, run
`scripts/status.sh` again and tell the human, in a few lines, what was written and which
files wait for review. After phase 1, also list all `[blocking]` open questions.

## 4. Approvals
- The human approves by renaming a file from `_Draft` to `_Approved`, or by telling you
  (for example "approve the login plan", "approve all specs"). Then run
  `scripts/approve.sh <path>_Draft.md` for exactly the artifacts they named.
- Never run `scripts/approve.sh` unless the human's current message asks for it. Do not
  suggest that you approve on their behalf, and do not treat "continue" as approval.
- The script refuses files with `[blocking]` questions. Report that; do not edit the tag
  yourself. The human resolves questions (or tells you the answer, and you dispatch the
  authoring agent to update the draft).
- "Reopen X": `scripts/approve.sh --reopen <path>_Approved.md`, then dispatch the
  authoring agent. Warn that everything built on X may need to be redone. For a spec
  that is already built, use a change request instead.

## 4b. Triage what the human reports
Decide which of three it is before dispatching anything:
- **Small fix**: the app does not do what an approved scenario already says (a bug, a
  wrong colour, a crash). No spec changes. -> `FIX-<n>`, change-request skill, part F.
- **Change request**: the wanted behaviour differs from the approved spec, or the
  human wants something new. -> `CR-<n>`, change-request skill, parts 1 to 4.
- **Spec gap**: a review or build report says the spec is silent or contradictory.
  Never let an agent invent behaviour: tell the human the question in one line, and on
  their answer open a `CR-<n>` for it.
If you cannot tell a fix from a change, ask the human one question.

## 5. Answering "where are we?"
Run status, then answer in 6 lines or fewer: phase reached, what is approved, what waits
for the human (file paths), blockers, and the next step you propose. Ask before starting
a long batch (a whole phase, or a build), unless the human already said to go ahead.
When you report a review, lead with the acceptance criteria result (scenarios fulfilled
out of total), then blockers.

## 6. Session start
The status is printed automatically where hooks are supported. If you do not see a
"HARNESS STATUS" block in your context, run `scripts/status.sh` before your first reply.
On first use in a project, and before the first build of a session, run
`scripts/doctor.sh`. Report each FAIL in one line with its fix, and the WARN lines that
affect the next step (for example no DESIGN_RENDER before polish, no Android CLI before the
smoke check). Do not start a build while doctor reports a FAIL.
