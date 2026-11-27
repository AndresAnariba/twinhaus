"""Run Node.js and npm for the viewer in preview/. Node's path comes from config.local.json."""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

from _paths import PREVIEW_DIR

from twinhaus_common import load_local_config, resolve_tool


def _clean_env(node: str) -> dict[str, str]:
    """One PATH variable with node's folder first.

    Under Git Bash on Windows the environment can carry PATH in a form that npm's
    lifecycle scripts (run through cmd.exe) cannot use to find node.
    """
    env = {key: value for key, value in os.environ.items() if key.upper() != "PATH"}
    env["PATH"] = os.pathsep.join([str(Path(node).parent), os.environ.get("PATH", "")])
    return env


def node_executable() -> str:
    node = resolve_tool(load_local_config().get("nodePath"), "node")
    if node is None:
        print("[ERROR] Node.js not found. Install it or set nodePath in config.local.json, then run: python tools/doctor.py", file=sys.stderr)
        raise SystemExit(2)
    return node


def ensure_dependencies() -> None:
    """Install the pinned npm packages of preview/ on first use (npm ci)."""
    if (PREVIEW_DIR / "node_modules" / "three" / "package.json").is_file() and (PREVIEW_DIR / "node_modules" / "esbuild" / "package.json").is_file():
        return
    node = node_executable()
    npm = shutil.which("npm", path=str(Path(node).parent)) or shutil.which("npm")
    if npm is None:
        print("[ERROR] npm not found next to node.", file=sys.stderr)
        raise SystemExit(2)
    print("[node] installing pinned viewer dependencies (npm ci)")
    result = subprocess.run([npm, "ci", "--no-audit", "--no-fund"], cwd=PREVIEW_DIR, env=_clean_env(node), check=False)
    if result.returncode != 0:
        print("[ERROR] npm ci failed in 3d-house-renderer/preview/", file=sys.stderr)
        raise SystemExit(1)


def run_node(script: str, args: list[str]) -> int:
    """Run `node preview/<script> <args>` and return its exit code."""
    node = node_executable()
    ensure_dependencies()
    return subprocess.run([node, str(PREVIEW_DIR / script), *args], cwd=PREVIEW_DIR, env=_clean_env(node), check=False).returncode


def ensure_browser() -> None:
    """Download Playwright's Chromium on first use."""
    node = node_executable()
    ensure_dependencies()
    cli = PREVIEW_DIR / "node_modules" / "playwright" / "cli.js"
    result = subprocess.run([node, str(cli), "install", "chromium"], cwd=PREVIEW_DIR, env=_clean_env(node), check=False)
    if result.returncode != 0:
        print("[ERROR] could not install Playwright's Chromium.", file=sys.stderr)
        raise SystemExit(1)
