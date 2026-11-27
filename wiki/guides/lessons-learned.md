---
type: guide
title: Lessons learned
description: Pitfalls found while building twinhaus and how they were solved, newest at the bottom.
tags: [lessons, pitfalls, tooling]
status: stable
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Lessons learned

One section per lesson: what happened, why, what to do. Add new lessons at the bottom.

## The gitleaks-system pre-commit hook passes silently unless `pass_filenames: false` is set

- **What happened:** with the upstream `gitleaks-system` hook, a staged file full of fake
  secrets passed. pre-commit handed the staged file names to gitleaks, gitleaks treated the
  first one as the repository path, failed with a git error, scanned 0 bytes and reported
  "no leaks found" with exit code 0.
- **Fix:** `pass_filenames: false` on the hook in `.pre-commit-config.yaml`.
- **General lesson:** a secret scanner is only trusted after it has been seen to fail on a
  planted fake secret. Test every layer that way after changing it.

Context: [security decision](/decisions/0006-security-and-privacy.md).

## Claude Code hooks and settings are not inherited by subfolders

- **What happened:** project `.claude/settings.json` is read only from the folder Claude Code
  is launched in. A hook defined in the repo root does not run when launching in `wiki/`.
- **Fix:** the same small settings file and a thin hook wrapper in every launch folder; all
  logic in the shared `tools/claude_git_guard.py`.

Details: [Claude Code layout](/concepts/claude-code-layout.md).

## A hook can only inspect what is already staged

- **What happened:** a command such as `git add . && git commit` stages files after the
  PreToolUse hook has run, so the hook would check an outdated index.
- **Fix:** the guard refuses commands that stage and commit in one go, and `git commit -a`.
  Stage first, commit in a second command.

## Anchored patterns in .gitignore

- **What happened:** `.obsidian/workspace*.json` only matched in the repo root, because a
  pattern containing a slash is anchored to the folder of the `.gitignore` file. The vault
  is in `wiki/`.
- **Fix:** prefix with `**/` (now `**/.obsidian/*` with `!**/.obsidian/app.json`, so only the
  shared link settings are committed). Verify ignore rules with `git check-ignore -v <path>`.

## Windows consoles

- Tooling scripts print ASCII only; the default Windows console encoding cannot print many
  Unicode symbols and raises an error instead.
- `python3` may be a Microsoft Store alias on Windows. Scripts and docs call `python`.
