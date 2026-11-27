---
type: decision
title: Public repo, private house, layered secret protection
description: The repository is public while all house data stays local, enforced by several independent layers that share one check script.
tags: [security, privacy, gitleaks, pre-commit, open-source]
status: stable
decision_status: accepted
sources:
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# 0006: Public repo, private house, layered secret protection

## Context

twinhaus is open source, but it models a real home and controls real devices. A floor plan,
room photos, a Home Assistant token or a tailnet hostname in a public repository would be a
privacy and security problem that cannot be fully undone.

## Decision

The repo is public. House data stays on the owner's machine. This is enforced in layers, so
that one failing layer does not leak anything:

1. **`.gitignore`** for references, the real `house.json`, artifacts, `wiki/private/` and
   local configuration. Ignored folders keep a `README.md` and `.gitkeep`.
2. **pre-commit** running gitleaks with custom rules (Home Assistant tokens/JWTs, Tailscale
   hostnames and keys, private IP ranges, local Home Assistant hostnames) and a private-path
   guard that also catches force-added files.
3. **GitHub Action** running the same check on push and pull request, including history.
4. **Claude Code PreToolUse hook** that blocks `git commit` and `git push` when the check fails.
5. **`secret-check` skill and `security-reviewer` agent** for what scanners cannot judge:
   entity IDs, room names, images.
6. **GitHub push protection** as the last net on the server side.

The private-path check denies by default what no scanner can judge: images are only allowed
in listed locations, and 3D models and media are blocked everywhere. The Claude Code hook
fails closed.

All layers call one script, `tools/secret_check.py`. The full description is in `SECURITY.md`
in the repo root.

Supporting rules:

- House-specific knowledge goes to `wiki/private/`; public pages are generic.
- Tests and examples use a procedural test house and invented entity IDs.
- Commits use a GitHub noreply email address.
- Claude pushes only when the owner explicitly authorizes that specific push; otherwise the
  owner pushes after review.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Private repository | No leak risk from commits | Not open source, which is a goal of the project |
| Two repositories (public code, private data) | Hard separation | More friction; the pipeline needs both side by side anyway; ignored folders achieve the same locally |
| `.gitignore` only | Simple | One `git add -f` or one pasted token defeats it |

## Consequences

- Contributors never see a real house; the repo must stay fully usable with the test house.
- Scanners cannot recognise a real entity ID, a room name or a photo. Human or agent review
  remains necessary before commits with new content.
- The hook wrapper and settings file are repeated in every launch folder, because hooks are
  not inherited ([Claude Code layout](/concepts/claude-code-layout.md)).
- A secret that reaches a commit is treated as leaked and rotated.

Pitfalls found while setting this up are in [lessons learned](/guides/lessons-learned.md).
