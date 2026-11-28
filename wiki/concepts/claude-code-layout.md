---
type: concept
title: Claude Code layout in the monorepo
description: How CLAUDE.md, skills, agents, settings and hooks are discovered when Claude Code is launched in the root or a subfolder, and how twinhaus is arranged around that.
tags: [claude-code, monorepo, tooling]
status: stable
sources:
  - resource: https://code.claude.com/docs/en/memory
  - resource: https://code.claude.com/docs/en/skills
  - resource: https://code.claude.com/docs/en/sub-agents
  - resource: https://code.claude.com/docs/en/settings
  - resource: https://code.claude.com/docs/en/hooks
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T14:30:00Z'
---

# Claude Code layout in the monorepo

Each of `wiki/`, `3d-house-renderer/` and `TwinhausCmp/` must work when Claude Code is launched
inside it. The discovery rules below were checked against the Claude Code documentation on
2026-11-27 (Claude Code 2.1.x).

## Discovery rules

| Thing | Launched in a subfolder | Launched in the root |
|---|---|---|
| `CLAUDE.md` | Loaded from the working directory and every directory above it, so the root rules always apply | Subfolder files load lazily, when Claude first touches a file in that subfolder |
| Skills (`.claude/skills/`) | Loaded from the launch directory and every parent up to the repo root | Nested skills load when Claude first reads or edits a file in that subfolder |
| Agents (`.claude/agents/`) | Discovered by walking up to the repo root; the closest definition wins on a name clash | The documentation does not say that nested agent folders are discovered |
| `.claude/settings.json` (and hooks) | Read **only** from the launch directory | Root file only |

## Consequences for twinhaus

- **Shared rules** live once, in the root `CLAUDE.md`. Subfolder `CLAUDE.md` files add their
  own rules and do not repeat the shared ones.
- **Shared skills and agents** (`secret-check`, `wiki-ingest`, `security-reviewer`) live once,
  in the root `.claude/`, and are found from every subfolder.
- **Folder-specific skills and agents** live in that folder's `.claude/`. To use the renderer
  agents, launch Claude Code in `3d-house-renderer/`.
- **Hooks are not inherited.** Every launch folder has the same small `.claude/settings.json`
  and a thin `.claude/hooks/guard_git.py` that forwards to the shared
  `tools/claude_git_guard.py`. Logic is never duplicated, only the wrapper is.
- **Scripts** live in the root `tools/` (shared) or in the subfolder's `tools/`. Skills call
  the scripts; they do not reimplement them.

## Model aliases

Agent frontmatter accepts `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit`.
twinhaus uses `fable` for quality-critical agents and `sonnet` for routine ones.

Related: [security and privacy decision](/decisions/0006-security-and-privacy.md),
[lessons learned](/guides/lessons-learned.md).

## The app's harness

`TwinhausCmp/` has its own agents, skills and settings: the
[app harness](/decisions/0008-app-delivery-harness.md). Its `.claude/settings.json` makes the
orchestrator the main session there and keeps the repository's git guard hook.

## Orchestrating across folders

Because agents of a subfolder are found only from that folder, an orchestrator in the root
cannot simply call them. The owner's idea for this and the ways to build it are in
[agent orchestration](/concepts/agent-orchestration.md).

