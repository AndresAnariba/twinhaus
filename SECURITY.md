# Security and privacy

twinhaus is a public repository that models a private home. The code is open;
the house is not. This document explains what must never be committed, how the
repo enforces that, and what to do when something goes wrong.

## What never goes into the repo

| Category | Examples | Where it lives instead |
|---|---|---|
| Reference material | floor plan, robot-vacuum map, room photos, walkthrough video, style image | `3d-house-renderer/references/` (git-ignored) |
| The house model | the real `house.json` | `3d-house-renderer/model/` (git-ignored) |
| Generated output | `house.glb`, device models, `manifest.json`, preview renders | `3d-house-renderer/artifacts/` (git-ignored) |
| Smart-home details | Home Assistant URL and tokens, Tailscale hostnames and tailnet name, IP addresses, Wi-Fi names, real entity IDs, room inventory | `wiki/private/` (git-ignored), the platform keystore in the app |
| Local configuration | `.env*`, `config.local.json`, keystores, `local.properties`, `google-services.json`, `GoogleService-Info.plist` | your machine only |

Ignored folders keep a `README.md` and `.gitkeep` so the structure stays visible.
Examples, fixtures and documentation use invented values only.

## Protection layers

Every layer calls the same script, `tools/secret_check.py`, so the rules are defined once.

| # | Layer | What it does | Where |
|---|---|---|---|
| 1 | `.gitignore` | Keeps private folders and local config out of `git add` | `.gitignore` |
| 2 | pre-commit | Runs gitleaks on staged changes and a private-path guard that also catches force-added files | `.pre-commit-config.yaml`, `.gitleaks.toml` |
| 3 | GitHub Action | Runs the same check on every push and pull request, including the full history | `.github/workflows/secret-scan.yml` |
| 4 | Claude Code hook | A PreToolUse hook blocks `git commit` / `git push` issued by Claude when the check fails | `.claude/settings.json`, `.claude/hooks/guard_git.py`, `tools/claude_git_guard.py` |
| 5 | Skill and agent | `secret-check` skill before every commit, `security-reviewer` agent after larger changes; they also review what scanners cannot judge (entity IDs, room names, images) | `.claude/skills/secret-check/`, `.claude/agents/security-reviewer.md` |
| 6 | GitHub push protection | GitHub's own secret scanning rejects known token formats on push | repository settings (enable it, see below) |

The custom gitleaks rules (on top of the default ruleset) detect Home Assistant
long-lived access tokens (JWTs), token assignments, Tailscale MagicDNS hostnames
and keys, private and CGNAT IPv4 ranges, and local Home Assistant hostnames.

### Run the check yourself

```
python tools/secret_check.py --staged    # what you are about to commit
python tools/secret_check.py --all       # all files and the full history
pre-commit run --all-files
```

### Setup per clone

```
pre-commit install
python tools/doctor.py
```

Use a GitHub noreply address for commits:

```
git config --local user.email "<id>+<username>@users.noreply.github.com"
```

Enable **Settings → Code security → Secret scanning → Push protection** on your fork.

### The Claude Code hook

Claude Code reads project settings only from the folder it is launched in, so the
root and each subfolder (`wiki/`, `3d-house-renderer/`, `TwinhausCmp/`) carry the same
small `.claude/settings.json` and a thin `guard_git.py` wrapper that forwards to the
shared `tools/claude_git_guard.py`. The guard:

- runs `secret_check.py --staged` before a commit and `--all` before a push,
- refuses commands that stage and commit in one go (`git add ... && git commit`,
  `git commit -a`), because it can only inspect what is already staged.

### Known limits

- Scanners cannot recognise a real entity ID, a room name or a photo of a real
  room. That is what the manual review in layer 5 is for.
- The layers protect commits. They do not protect text pasted into issues, pull
  request descriptions or discussions.

## If something private was committed

1. Do not push. If it is only in local commits, remove it from them before pushing.
2. If it was pushed: treat it as leaked. **Rotate first** (revoke the Home Assistant
   token, regenerate Tailscale keys, change passwords), then clean up the history.
3. Images of the house cannot be rotated. Remove them from history and contact
   GitHub support to purge cached views if needed.

## Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's private
vulnerability reporting ("Report a vulnerability" under the repository's Security
tab). If you find private data in this repository or its history, report it the
same way.

## App security principles

- The Home Assistant long-lived access token is stored with the platform keystore
  (Android Keystore, iOS Keychain), never in code, resources or logs.
- The Home Assistant base URL is user configuration, never hardcoded.
