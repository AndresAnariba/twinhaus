"""Run Blender headless with a script from renderer/. Blender's path comes from config.local.json."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from _paths import BLENDER_SCRIPTS

from twinhaus_common import load_local_config, resolve_tool


def blender_executable() -> str:
    path = resolve_tool(load_local_config().get("blenderPath"), "blender")
    if path is None:
        print("[ERROR] Blender not found. Set blenderPath in config.local.json and run: python tools/doctor.py", file=sys.stderr)
        raise SystemExit(2)
    return path


def run_blender(script: str, args: list[str], verbose: bool = False) -> None:
    """Run `blender -b --factory-startup -P renderer/<script> -- <args>`. Exits on failure."""
    command = [blender_executable(), "-b", "--factory-startup", "-P", str(BLENDER_SCRIPTS / script), "--", *args]
    process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
    tail: list[str] = []
    assert process.stdout is not None
    for line in process.stdout:
        line = line.rstrip()
        tail = [*tail[-60:], line]
        if verbose or line.startswith("[twinhaus]"):
            print(line, flush=True)
    if process.wait() != 0:
        print(f"[ERROR] Blender failed running {script} (exit {process.returncode}). Last output:", file=sys.stderr)
        print("\n".join(tail), file=sys.stderr)
        raise SystemExit(1)


def check_outputs(paths: list[Path]) -> None:
    missing = [str(path) for path in paths if not path.is_file()]
    if missing:
        print("[ERROR] Blender finished but these outputs are missing:\n  " + "\n  ".join(missing), file=sys.stderr)
        raise SystemExit(1)
