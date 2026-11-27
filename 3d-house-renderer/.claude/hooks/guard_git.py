#!/usr/bin/env python3
"""Thin Claude Code hook wrapper: forwards to <repo root>/tools/claude_git_guard.py.

An identical copy lives in every folder Claude Code can be launched from
(root, wiki/, 3d-house-renderer/, TwinhausCmp/), because project settings are only
read from the launch directory. All logic lives in the shared script.

Usage: called by Claude Code (PreToolUse) with the hook payload on stdin.
"""

import subprocess
import sys
from pathlib import Path


def main() -> int:
    if "--help" in sys.argv or "-h" in sys.argv:
        print(__doc__)
        return 0
    here = Path(__file__).resolve()
    for folder in here.parents:
        guard = folder / "tools" / "claude_git_guard.py"
        if guard.is_file() and (folder / ".gitleaks.toml").is_file():
            code = subprocess.run([sys.executable, str(guard)], stdin=sys.stdin, check=False).returncode
            # Claude Code only blocks on exit code 2. A crashed guard must block too.
            return 0 if code == 0 else 2
    print("twinhaus git guard: shared guard script not found, blocking to stay safe.", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
