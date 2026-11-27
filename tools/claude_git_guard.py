#!/usr/bin/env python3
"""Claude Code PreToolUse guard for git commands that create or publish commits.

Reads the hook payload (JSON) from stdin. If the shell command commits, pushes
or otherwise creates commits (merge, pull, rebase, cherry-pick, ...), it runs
tools/secret_check.py and blocks the tool call (exit code 2, reason on stderr)
when private files or secrets are found.

The guard fails closed: if it cannot read the payload or crashes, it blocks.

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

GIT = r"\bgit(?:\.exe)?\b"
SEGMENT = r"[^|;&\n]*?"  # the rest of one command, up to a pipe or separator
# Git subcommands that create commits locally or send them somewhere.
COMMIT_ACTIONS = ("commit", "merge", "cherry-pick", "revert", "rebase", "am", "pull", "commit-tree")
PUBLISH_ACTIONS = ("push", "send-pack")
ACTION = re.compile(GIT + r"[^|;&\n]*?[\s\"'](" + "|".join(COMMIT_ACTIONS + PUBLISH_ACTIONS) + r")(?![\w-])")
GH_PUBLISH = re.compile(r"\bgh(?:\.exe)?\s+(?:pr|repo|release|workflow|api)\b")
GIT_STAGING = re.compile(GIT + r"[^|;&\n]*?\s(?:add|rm|mv|stage|apply|restore|reset|checkout|stash|switch)\b")
COMMIT_ALL_FLAG = re.compile(r"\s(?:--all\b|-[A-Za-z]*a[A-Za-z]*\b|--include\b|-i\b|--only\b|-o\b)")
NO_VERIFY = re.compile(r"\s(?:--no-verify\b|-[A-Za-z]*n[A-Za-z]*\b)")
GIT_ALIAS = re.compile(GIT + r"[^|;&\n]*\balias\.")
SHELL_WRAPPER = re.compile(r"\b(?:bash|sh|zsh|eval|cmd(?:\.exe)?|powershell(?:\.exe)?|pwsh(?:\.exe)?|xargs|env)\b", re.IGNORECASE)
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


def run_check(mode: str) -> tuple[int, str]:
    script = Path(__file__).resolve().parent / "secret_check.py"
    result = subprocess.run(
        [sys.executable, str(script), mode],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    return result.returncode, f"{result.stdout}{result.stderr}"


def configured_aliases() -> list[str]:
    """Names of git aliases from the user's and the repo's config (an alias can hide a commit or push)."""
    result = subprocess.run(["git", "config", "--get-regexp", r"^alias\."], capture_output=True, text=True, check=False)
    return [line.split()[0][len("alias.") :] for line in result.stdout.splitlines() if line.startswith("alias.")]


def guard() -> int:
    raw = sys.stdin.read()
    try:
        payload = json.loads(raw)
    except (json.JSONDecodeError, ValueError):
        return block("The hook payload could not be read, so the command cannot be checked.")

    command = str((payload.get("tool_input") or {}).get("command") or "")
    if not command:
        return 0
    skeleton = strip_literals(command)
    # A command wrapped in another shell (bash -c "...") hides its content in a quoted string.
    wrapped = bool(SHELL_WRAPPER.search(skeleton))
    visible = command if wrapped else skeleton

    if GIT_ALIAS.search(visible):
        return block("Do not define git aliases in a command: the guard cannot see what they run.")
    actions = set(ACTION.findall(visible))
    if GH_PUBLISH.search(visible):
        actions.add("push")
    alias_pattern = "|".join(re.escape(name) for name in configured_aliases())
    if alias_pattern and re.search(GIT + SEGMENT + r"\s(?:" + alias_pattern + r")(?![\w-])", visible):
        actions.add("push")  # unknown effect: run the full check
    if not actions:
        return 0
    if "commit" in actions:
        commit_part = visible[visible.find("commit") :]
        if NO_VERIFY.search(commit_part):
            return block("Do not skip the commit hooks (--no-verify / -n). Fix what the check reports instead.")
        if GIT_STAGING.search(visible) or COMMIT_ALL_FLAG.search(commit_part):
            return block(
                "Stage files in one command and commit in a separate one (no `git add ... && git commit`,\n"
                "no `git commit -a`). The guard can only inspect what is already staged."
            )
    if actions & set(PUBLISH_ACTIONS) and re.search(r"\s--no-verify\b", visible):
        return block("Do not skip the push hooks (--no-verify).")

    # --staged sees exactly what a commit would record; --all also covers the working tree
    # (for `git commit <path>`, merges, pulls) and the history (for pushes).
    for mode in ("--staged", "--all"):
        code, output = run_check(mode)
        if code != 0:
            return block(
                f"python tools/secret_check.py {mode} failed (exit {code}):\n{output}\n"
                "Unstage or remove the offending files/values, then retry. Never bypass the check."
            )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Claude Code PreToolUse hook: blocks git commands that commit or push when private files or secrets are found.",
        epilog="Reads the hook JSON payload from stdin. Exit 0 = allow, 2 = block. Fails closed.",
    )
    parser.parse_args()
    try:
        return guard()
    except Exception as error:  # noqa: BLE001 - any failure of the guard must block, not allow
        return block(f"The guard itself failed ({type(error).__name__}: {error}). Fix it before committing or pushing.")


if __name__ == "__main__":
    sys.exit(main())
