#!/usr/bin/env python3
"""Claude Code PreToolUse guard for `git commit` and `git push`.

Reads the hook payload (JSON) from stdin. If the shell command commits or
pushes, it runs tools/secret_check.py and blocks the tool call (exit code 2,
reason on stderr) when private files or secrets are found.

It is called by the thin `.claude/hooks/guard_git.py` wrapper that exists in
the repo root and in every subfolder, so the guard works wherever Claude Code
is launched.

Manual test:
    echo '{"tool_name":"Bash","tool_input":{"command":"git commit -m x"}}' | python tools/claude_git_guard.py
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

GIT_ACTION = re.compile(r"\bgit\b(?:\s+-[^\s]+(?:\s+[^\s-][^\s]*)?)*\s+(commit|push)\b")
GIT_ADD_LIKE = re.compile(r"\bgit\b[^|;&\n]*\s(?:add|rm|mv|stage|apply|restore|reset|checkout|stash)\b")
COMMIT_ALL_FLAG = re.compile(r"\s(?:--all\b|-[A-Za-z]*a[A-Za-z]*\b|--include\b|-i\b|--only\b|-o\b)")
QUOTED = re.compile(r"'[^']*'|\"(?:\\.|[^\"\\])*\"")
HEREDOC = re.compile(r"<<-?\s*['\"]?(\w+)['\"]?.*?\n\1\b", re.DOTALL)
HERE_STRING = re.compile(r"@(['\"]).*?\n\1@", re.DOTALL)


def strip_literals(command: str) -> str:
    """Remove heredocs and quoted strings so commit messages are not parsed as flags."""
    command = HEREDOC.sub(" ", command)
    command = HERE_STRING.sub(" ", command)
    return QUOTED.sub(" ", command)


def block(reason: str) -> int:
    print(f"twinhaus git guard: BLOCKED\n{reason}", file=sys.stderr)
    return 2


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Claude Code PreToolUse hook: blocks git commit/push when private files or secrets are found.",
        epilog="Reads the hook JSON payload from stdin. Exit 0 = allow, 2 = block.",
    )
    parser.parse_args()

    try:
        payload = json.load(sys.stdin)
    except (json.JSONDecodeError, ValueError):
        return 0  # not a hook payload, nothing to guard

    command = str((payload.get("tool_input") or {}).get("command") or "")
    skeleton = strip_literals(command)
    actions = set(GIT_ACTION.findall(skeleton))
    if not actions:
        return 0

    if "commit" in actions:
        commit_part = skeleton[skeleton.find("commit") :]
        if GIT_ADD_LIKE.search(skeleton) or COMMIT_ALL_FLAG.search(commit_part):
            return block(
                "Stage files in one command and commit in a separate one (no `git add ... && git commit`,\n"
                "no `git commit -a`). The guard can only inspect what is already staged."
            )

    script = Path(__file__).resolve().parent / "secret_check.py"
    mode = "--all" if "push" in actions else "--staged"
    result = subprocess.run(
        [sys.executable, str(script), mode],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if result.returncode == 0:
        return 0
    return block(
        f"python tools/secret_check.py {mode} failed (exit {result.returncode}):\n"
        f"{result.stdout}{result.stderr}\n"
        "Unstage or remove the offending files/values, then retry. Never bypass with --no-verify."
    )


if __name__ == "__main__":
    sys.exit(main())
