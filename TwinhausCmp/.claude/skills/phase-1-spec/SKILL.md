---
name: phase-1-spec
description: Phase 1. Work out the app and each feature together with the human, record what they say as notes, and write the app feature map and one OpenSpec spec per feature with the OpenSpec CLI. Use when the orchestrator starts phase 1 or a feature needs a spec.
---

# Phase 1: Spec

All paths are under `delivery/Phase_1_Spec/`. The human's input lives in `notes/`
(format: `notes/_FORMAT.md`), the OpenSpec CLI's files in `openspec/`. Run every
`openspec` command from `delivery/Phase_1_Spec/` (the folder that contains `openspec/`).

There is no external documentation to import. Specs are worked out in conversation:
the orchestrator asks, the human answers, the answers become notes, the spec-writer turns
notes into specs, and its open questions go back to the human. After approval, every
addition or change is an OpenSpec change (change-request skill), never a rewrite.

## Part A: capture (orchestrator, in the conversation with the human)
Subagents cannot talk to the human, so this part is yours.

**In twinhaus, start from the wiki.** The owner has already written down what the app should
do: `../wiki/concepts/app-design.md` (screens, features, the check against Home Assistant,
limits), `../wiki/concepts/device-linking.md`, `../wiki/concepts/assistant.md`,
`../wiki/concepts/product-vision.md` and `../wiki/concepts/day-night-lighting.md`. Before you
ask anything, read them and copy what applies under "Handed over" in the notes, with the page
it came from (step 3). Marked "Suggestion" or "proposal" there means not decided: ask before
it becomes a requirement. Then ask only what the pages leave open, starting with their
"Open questions" sections. Never copy a real room, device or entity ID into the notes
(`CLAUDE.md`, privacy rules).
1. **App** (new project): ask what the app is for, who uses it, on which platforms, and
   which features it has, one sentence each. Ask at most five questions at a time.
   Write the answers to `notes/_app.md`.
2. **Feature**: ask what the feature does from the user's side, its rules and limits
   (numbers, free versus paid, validation), what happens on errors and when offline, and
   which screens it has. If a design exists, ask for the board names (phase 2 uses them).
   Write the answers to `notes/<feature>.md`.
3. **Existing material**: if the human hands over an existing document (a spec in the
   repo, a description), copy the relevant parts under "Handed over" with their origin.
   For an app that already exists, one notes file per documented feature is enough.
4. Record, do not interpret. Use the human's words. Add a row to `notes/index.md`.
5. When the human answers open questions later, append them under "Answers" in the
   same notes file, then dispatch the spec-writer again for that feature.

## Part B: feature map (agent: spec-writer)
1. Read `notes/index.md`, `notes/_app.md`, and the feature notes needed to see the whole app.
2. Write `_app_Draft.md` from `app-template.md` (maximum 80 lines): feature list (slug,
   purpose, dependencies, notes file), build order, shared entities, navigation
   overview, cross-cutting concerns, open questions. No requirements here.
3. Rule of two: something is "shared" only if two or more features need it.

## Part C: feature spec (agent: spec-writer), for one feature
Precondition: `_app_Approved.md` exists. Read only this feature's row in it and its
notes file.
1. Create the change: `openspec new change <feature> --schema spec-only`
   (if it exists from an earlier round, continue it).
2. Ask the CLI what to write: `openspec instructions --change <feature> --json`, and
   check progress with `openspec status --change <feature> --json`.
3. Write the proposal and the delta spec at
   `openspec/changes/<feature>/specs/<feature>/spec.md`, following `spec-format.md`.
   For a new feature everything is under `## ADDED Requirements`.
4. Run `openspec validate <feature> --strict` and fix what it reports.
5. Write `<feature>_Draft.md` from `feature-notes-template.md`: notes file, screens with
   their design boards (if the human named them), open questions, out of scope. Keep the
   line `OpenSpec-Change: <feature>`; `scripts/approve.sh` uses it to archive the change
   when the human approves.
6. Never run `openspec archive`. Never invent requirements: anything the notes do not
   say becomes an open question, phrased so the human can answer it in one sentence.
7. Report in 5 lines or fewer: number of requirements and scenarios, validate result,
   number of blocking questions.

If the `openspec` command or the `spec-only` schema is missing, stop and report it; do
not fall back to writing files by hand.
