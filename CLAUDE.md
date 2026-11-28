# twinhaus: shared rules

twinhaus is an open-source monorepo: a Compose Multiplatform app (Android + iOS)
that shows a home as an interactive isometric 3D dollhouse and controls it
through Home Assistant.

This file is loaded in every folder of the repo (Claude Code loads `CLAUDE.md`
from the working directory and every directory above it). Folder-specific rules
are in `wiki/CLAUDE.md`, `3d-house-renderer/CLAUDE.md` and `TwinhausCmp/CLAUDE.md`.

**North star:** [wiki/concepts/product-vision.md](wiki/concepts/product-vision.md).
Every design, modelling and QA decision is checked against it.

## Layout

| Folder | Purpose |
|---|---|
| `tools/` | Shared Python scripts (doctor, secret check, wiki helpers) |
| `wiki/` | LLM-maintained knowledge base (decisions, concepts, guides) |
| `3d-house-renderer/` | Builds the 3D assets from references into `artifacts/` |
| `TwinhausCmp/` | The Compose Multiplatform app, built through its own harness of agents (`TwinhausCmp/harness/README.md`) |

## Rule 1: Open source and privacy (highest priority)

This repo is public. The owner's home is private. NEVER commit, and never copy
into a tracked file:

- anything in `3d-house-renderer/references/` (floor plan, vacuum map, photos, video, style image)
- the real `house.json`, the generated `3d-house-renderer/artifacts/`, preview renders of the real house
- Home Assistant URLs and tokens, Tailscale hostnames and tailnet names, IPs, Wi-Fi names,
  entity IDs of real devices, the real room inventory
- `.env*`, `config.local.json`, keystores, `local.properties`, `google-services.json`, `GoogleService-Info.plist`
- anything in `wiki/private/`

How to work with this:

- House-specific facts go to `wiki/private/` (git-ignored). Public pages describe the
  generic approach and use invented examples (`light.example_lamp`, "Room A").
- Tests, fixtures and docs use procedural or invented data, never values taken from the real house.
- Run the `secret-check` skill before every commit, and the `security-reviewer`
  agent after larger changes.
- Stage and commit in separate commands. The git guard hook inspects what is staged
  and blocks `git add ... && git commit` and `git commit -a`.
- Never use `--no-verify`, never add allowlist entries or relax `.gitignore` to get a
  commit through. If a check blocks you, fix the cause or ask the owner.
- Never push on your own. Push only when the owner explicitly authorizes that push in the
  conversation; each authorization covers one push, not later ones.
- If a secret was ever committed, tell the owner; it must be rotated.

The layers (details in [SECURITY.md](SECURITY.md)): `.gitignore`, pre-commit with gitleaks
and a private-path guard, a GitHub Action, the Claude Code PreToolUse hook
(`.claude/hooks/guard_git.py` → `tools/claude_git_guard.py`), the `secret-check` skill
and the `security-reviewer` agent. All of them call `tools/secret_check.py`.

## Rule 2: Code conventions

- No wildcard imports in any language. List imports explicitly.
- Small, documented scripts. Every script prints usage with `--help`.
- Pin dependency versions.
- Tooling scripts are Python 3.10+ and cross-platform (Windows, macOS, Linux). No bash or
  PowerShell scripts. Print ASCII only (Windows consoles). One exception: the harness scripts
  in `TwinhausCmp/scripts/` and `TwinhausCmp/harness/` stay bash (Git Bash on Windows), so the
  harness stays the same as in the owner's other projects.
- Tool paths (Blender and others) come from the git-ignored `config.local.json`, read through
  `tools/twinhaus_common.py`. Blender always runs headless: `blender -b -P script.py -- <args>`.

## Rule 3: Model usage

- `model: fable` for quality-critical agents: geometry, materials, device modelling, the viewer, visual QA.
- `model: sonnet` for routine agents: wiki upkeep, secret checks, docs, packaging, validation.
- The app harness in `TwinhausCmp/` uses the models the owner chose (2026-11-28): orchestrator,
  spec-writer, implementer and reviewer `opus`; designer and architect `fable`.

## Rule 4: Documentation

Every folder a human might open has a `README.md`. Update it in the same change that
alters the folder's contents, commands or layout.

## Rule 5: Wiki logging

After any significant work in any folder (a decision, a schema change, a new pipeline
step, a lesson learned), run the `wiki-ingest` skill to file it in `wiki/` and append
to `wiki/log.md`. Private facts go to `wiki/private/`.

## Working agreements

- When something is unclear, ask the owner instead of guessing. When a physical value
  cannot be inferred (ceiling height, sill height), ask for a tape measurement.
- Commit locally after each coherent step with a clear message.
- Do not process real references until the owner says they are in place.

## Shared skills and agents

Defined in the root `.claude/` and discovered from every subfolder (Claude Code walks
up to the repo root for skills and agents). Project settings and hooks are NOT inherited,
which is why each subfolder has its own `.claude/settings.json` and thin hook wrapper.

| Kind | Name | Use |
|---|---|---|
| skill | `secret-check` | before every commit and after larger changes |
| skill | `wiki-ingest` | file a decision, change or lesson in the wiki |
| agent | `security-reviewer` (sonnet) | privacy and secret review of a change or the whole repo |

Folder-specific skills and agents are listed in each folder's `CLAUDE.md`. Why it is
arranged this way: `wiki/concepts/claude-code-layout.md`.
