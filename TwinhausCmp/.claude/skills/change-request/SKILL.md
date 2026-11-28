---
name: change-request
description: Handle a change to an already approved or built feature as a small delta (CR), or a bug against an approved scenario as a small fix (FIX). Use when the human asks to add or change behaviour, or reports a bug.
---

# Change request (coordinated by the orchestrator)

A change request (CR) is one small file, `delivery/Changes/CR-<n>_Draft.md`, plus an
OpenSpec change holding the spec delta. Only the change is specified, planned and built;
nothing is re-planned from scratch. Number CRs in sequence (next free number).

## 1. Specify the delta (agent: spec-writer)
Input: `delivery/Phase_1_Spec/notes/CR-<n>.md`, which the orchestrator writes from the
conversation before dispatching (what the human wants, in their words, and their
answers to any question asked).
1. From `delivery/Phase_1_Spec/`: `openspec new change cr-<n>-<slug> --schema spec-only`.
2. Write the delta spec for the affected feature with `## ADDED Requirements`,
   `## MODIFIED Requirements` (the complete updated requirement) and
   `## REMOVED Requirements`. Keep existing ids; new requirements and scenarios take the
   next free numbers. Read only the requirements the change touches.
3. Run `openspec validate cr-<n>-<slug> --strict`.
4. Write `delivery/Changes/CR-<n>_Draft.md` from `cr-template.md` (maximum 40 lines in
   total): source, type, feature, the delta in one line per id. Set
   `OpenSpec-Change: cr-<n>-<slug>`.

## 2. Plan the change (agent: architect)
1. Read the CR file and only the spec items it names.
2. Find affected code by searching for the scenario ids and the symbols involved. Do not
   read whole features.
3. Fill the Impact and Tasks sections of the CR file. Do not create a plan file. If a
   contract changes, list every plan and file that references it. A changed field
   usually runs through every layer: DTO (and entity), domain model, UI model, their
   mappers, the use cases and the UiState.
4. Type `logic` or `data`: do not read design files. Type `ui`: dispatch the designer
   first to update the feature's design draft and `.visual.json` (reopen the design with
   the human's consent, since masks are frozen after approval).

## 3. Gate
Tell the human to review `CR-<n>_Draft.md`. On approval, `scripts/approve.sh` validates
and archives the OpenSpec change, which merges the delta into the feature's spec.

## 4. Build
Follow `.claude/skills/phase-4-build/SKILL.md` with unit `CR-<n>`, using the Tasks
section of the CR file as the plan. Skip polish for types `logic` and `data`.
The feature's plan file is not rewritten; add one line to its end through the
architect only if a contract changed (reopen and re-approve that plan).

## F. Small fix (FIX-<n>, no spec change)
For a bug against a scenario that is already approved. Number fixes in sequence.
1. The orchestrator writes `delivery/Changes/FIX-<n>.md` from `fix-template.md` with the
   report and the scenario id it violates (ask the human for the scenario if unclear),
   then runs `scripts/progress.sh FIX-<n> ...` so evidence lands in the fix's folder.
2. Dispatch the implementer: "Fix FIX-<n>. Write a failing test named after the
   scenario first, then the fix. Fill Cause and Change. Run
   `scripts/verify.sh task <feature>`, commit."
3. Dispatch the reviewer on FIX-<n> (diff only, review.md, short mode). No polish unless
   the fix is visual; then run `scripts/verify.sh visual <feature>` once.
4. If the implementer finds the spec itself is wrong or silent, it stops and reports
   `spec gap`; the orchestrator turns it into a CR.
A fix needs no approval file; the review verdict closes it. Fixes never touch plans.

## Cost rules
- Read by id, never whole specs or features.
- One CR file, hard cap 40 lines. No proposal essay, no separate design or task files.
- Verification runs the full checks, but fixes stay within the files the CR lists.
