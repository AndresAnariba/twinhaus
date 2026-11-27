---
name: secret-check
description: Check for private house data and secrets before every commit, before a push, and after larger changes. Use whenever you are about to run git commit, when files were added or moved, or when the user asks "is this safe to commit/push".
allowed-tools: Bash(python *secret_check.py*), Bash(git status*), Bash(git diff*), Bash(git rev-parse*)
---

# secret-check

Shared skill. It lives in the repo root and is discovered from every subfolder.
All logic is in `tools/secret_check.py`; do not reimplement it here.

## Inputs
- The current git state (staged changes, or the whole repo).

## Commands
Find the repo root first when you are in a subfolder:

```
git rev-parse --show-toplevel
```

Then run, from anywhere (replace `<root>`):

```
python <root>/tools/secret_check.py --staged     # before a commit
python <root>/tools/secret_check.py --all        # after larger changes, before a push
```

## What it checks
1. **Private paths**: nothing from `3d-house-renderer/references/`, `model/`, `artifacts/`,
   `wiki/private/`, and no `.env*`, `config.local.json`, `house.json`, keystores or
   Firebase config files.
2. **gitleaks** with `.gitleaks.toml`: tokens/JWTs, Tailscale hostnames and keys,
   private IPs, local Home Assistant hostnames.

## What the script cannot see (check these yourself)
Read the staged diff (`git diff --cached`) and look for:
- real Home Assistant entity IDs, room names or a room inventory of the real house,
- Wi-Fi names, street address, family names, anything in a photo or screenshot,
- coordinates or dimensions copied from the real `house.json` into docs, tests or examples,
- preview renders or screenshots of the real house (any image file needs a second look).

Examples in public files use invented values (`light.example_lamp`, "Room A").

## Output
Report: clean or not, each finding with file and reason (never print a secret's value),
and the fix (`git restore --staged <file>`, move the fact to `wiki/private/`, replace
with a placeholder).

## Done criteria
- The script exits 0, and the manual diff review found nothing private.
- If anything was found: it is unstaged/removed and the check was run again.
- A secret that was ever committed is treated as leaked: tell the user to rotate it.
  Never rewrite history or use `--no-verify` on your own.
