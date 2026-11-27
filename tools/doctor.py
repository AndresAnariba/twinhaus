#!/usr/bin/env python3
"""twinhaus doctor: verify that every required tool is installed and configured.

Checks Git, Python, Node.js, Blender, ffmpeg, gitleaks, pre-commit and Claude
Code, reads config.local.json, and prints a concrete fix for everything that
is missing.

Examples:
    python tools/doctor.py
    python tools/doctor.py --strict     # warnings also fail (used before a pipeline run)

Exit code 0 = ready, 1 = something required is missing.
"""

from __future__ import annotations

import argparse
import importlib.metadata
import platform
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from twinhaus_common import CONFIG_EXAMPLE_NAME, CONFIG_NAME, find_repo_root, load_local_config, resolve_tool  # noqa: E402

# Minimum versions. Blender: see wiki/guides for the version the pipeline was verified with.
MIN_PYTHON = (3, 10)
MIN_NODE = (20, 0)
MIN_BLENDER = (4, 2)
MIN_GITLEAKS = (8, 19)  # `gitleaks git` / `gitleaks dir` subcommands

OK, WARN, FAIL = "OK", "WARN", "FAIL"


def run_version(command: list[str]) -> str | None:
    """Return the first line of a tool's version output, or None if it cannot run."""
    try:
        result = subprocess.run(command, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60, check=False)
    except (OSError, subprocess.TimeoutExpired):
        return None
    lines = (result.stdout + result.stderr).strip().splitlines()
    return lines[0].strip() if lines else None


def parse_version(text: str | None) -> tuple[int, ...] | None:
    match = re.search(r"(\d+)\.(\d+)(?:\.(\d+))?", text or "")
    if not match:
        return None
    return tuple(int(part) for part in match.groups() if part is not None)


def os_key() -> str:
    return {"Windows": "windows", "Darwin": "macos"}.get(platform.system(), "linux")


INSTALL_HINTS = {
    "git": {
        "windows": "winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements",
        "macos": "brew install git",
        "linux": "sudo apt install git  |  sudo dnf install git",
    },
    "node": {
        "windows": "winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements",
        "macos": "brew install node",
        "linux": "sudo apt install nodejs npm  |  sudo dnf install nodejs",
    },
    "blender": {
        "windows": "winget install --id BlenderFoundation.Blender -e --accept-source-agreements --accept-package-agreements",
        "macos": "brew install --cask blender",
        "linux": "download the official tarball from blender.org, or: flatpak install flathub org.blender.Blender",
    },
    "ffmpeg": {
        "windows": "winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements",
        "macos": "brew install ffmpeg",
        "linux": "sudo apt install ffmpeg  |  sudo dnf install ffmpeg-free",
    },
    "gitleaks": {
        "windows": "winget install --id Gitleaks.Gitleaks -e --accept-source-agreements --accept-package-agreements",
        "macos": "brew install gitleaks",
        "linux": "release binary from github.com/gitleaks/gitleaks/releases, or: go install github.com/zricethezav/gitleaks/v8@latest",
    },
    "pre-commit": {
        "windows": "python -m pip install pre-commit   (open a new terminal first)",
        "macos": "brew install pre-commit",
        "linux": "pipx install pre-commit",
    },
    "claude": {
        "windows": "see https://code.claude.com/docs/en/setup",
        "macos": "see https://code.claude.com/docs/en/setup",
        "linux": "see https://code.claude.com/docs/en/setup",
    },
}


class Report:
    def __init__(self) -> None:
        self.rows: list[tuple[str, str, str, str]] = []

    def add(self, status: str, name: str, detail: str, fix: str = "") -> None:
        self.rows.append((status, name, detail, fix))

    def print(self) -> None:
        for status, name, detail, fix in self.rows:
            print(f"[{status:<4}] {name:<12} {detail}")
            if fix and status != OK:
                print(f"{'':7}{'':13}fix: {fix}")

    def count(self, status: str) -> int:
        return sum(1 for row in self.rows if row[0] == status)


def check_tool(report: Report, name: str, executable: str | None, version_args: list[str], minimum: tuple[int, ...] | None = None, required: bool = True, extra_fix: str = "") -> None:
    missing_status = FAIL if required else WARN
    hint = INSTALL_HINTS.get(name, {}).get(os_key(), "")
    if extra_fix:
        hint = f"{hint}\n{'':25}{extra_fix}" if hint else extra_fix
    if not executable:
        report.add(missing_status, name, "not found", hint)
        return
    line = run_version([executable, *version_args])
    if line is None:
        report.add(missing_status, name, f"found at {executable} but it does not run", hint)
        return
    version = parse_version(line)
    if minimum and version and version < minimum:
        wanted = ".".join(str(part) for part in minimum)
        report.add(FAIL, name, f"{line} (need >= {wanted})", hint)
        return
    report.add(OK, name, f"{line}  [{executable}]")


def check_python_packages(report: Report) -> None:
    """Python packages used by the renderer tools (3d-house-renderer/requirements.txt)."""
    try:
        version = importlib.metadata.version("jsonschema")
    except importlib.metadata.PackageNotFoundError:
        report.add(FAIL, "jsonschema", "Python package not installed", "python -m pip install -r 3d-house-renderer/requirements.txt")
        return
    report.add(OK, "jsonschema", f"Python package {version}")


def check_repo_setup(report: Report, root: Path) -> None:
    config_path = root / CONFIG_NAME
    if config_path.is_file():
        report.add(OK, "config", f"{CONFIG_NAME} found")
    else:
        report.add(FAIL, "config", f"{CONFIG_NAME} missing", f"copy {CONFIG_EXAMPLE_NAME} to {CONFIG_NAME} and fill in blenderPath")

    hooks_dir = subprocess.run(["git", "-C", str(root), "rev-parse", "--git-path", "hooks"], capture_output=True, text=True, check=False).stdout.strip()
    hook_file = (root / hooks_dir / "pre-commit") if hooks_dir else None
    if hook_file and hook_file.is_file() and "pre-commit" in hook_file.read_text(encoding="utf-8", errors="replace"):
        report.add(OK, "git hook", "pre-commit hook installed")
    else:
        report.add(FAIL, "git hook", "pre-commit hook not installed in this clone", "pre-commit install")

    email = subprocess.run(["git", "-C", str(root), "config", "user.email"], capture_output=True, text=True, check=False).stdout.strip()
    if email.endswith("@users.noreply.github.com"):
        report.add(OK, "git email", "GitHub noreply address")
    else:
        report.add(WARN, "git email", "commits would use a personal email address", 'git config --local user.email "<id>+<user>@users.noreply.github.com"')


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Verify the twinhaus toolchain and local configuration.",
        epilog="Exit code 0 = ready, 1 = something required is missing.",
    )
    parser.add_argument("--strict", action="store_true", help="treat warnings as failures")
    args = parser.parse_args()

    root = find_repo_root()
    config = load_local_config(root)
    report = Report()

    print(f"twinhaus doctor  ({platform.system()} {platform.release()}, repo: {root})\n")

    version = sys.version_info
    python_line = f"Python {version.major}.{version.minor}.{version.micro}  [{sys.executable}]"
    if (version.major, version.minor) >= MIN_PYTHON:
        report.add(OK, "python", python_line)
    else:
        report.add(FAIL, "python", f"{python_line} (need >= 3.10)", "install Python 3.10 or newer")

    check_tool(report, "git", shutil.which("git"), ["--version"])
    check_tool(report, "node", resolve_tool(config.get("nodePath"), "node"), ["--version"], MIN_NODE)
    check_tool(
        report,
        "blender",
        resolve_tool(config.get("blenderPath"), "blender"),
        ["--version"],
        MIN_BLENDER,
        extra_fix=f"then set blenderPath in {CONFIG_NAME} to the blender executable",
    )
    check_tool(report, "ffmpeg", resolve_tool(config.get("ffmpegPath"), "ffmpeg"), ["-version"])
    check_tool(report, "gitleaks", resolve_tool(config.get("gitleaksPath"), "gitleaks"), ["version"], MIN_GITLEAKS)
    check_tool(report, "pre-commit", shutil.which("pre-commit"), ["--version"])
    check_tool(report, "claude", shutil.which("claude"), ["--version"], required=False)
    check_python_packages(report)
    check_repo_setup(report, root)

    report.print()
    failures = report.count(FAIL) + (report.count(WARN) if args.strict else 0)
    print()
    if failures:
        print(f"doctor: {report.count(FAIL)} problem(s), {report.count(WARN)} warning(s). Apply the fixes above and run again.")
        return 1
    print(f"doctor: ready ({report.count(WARN)} warning(s)).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
