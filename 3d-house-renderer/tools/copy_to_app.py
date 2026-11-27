#!/usr/bin/env python3
"""Copy the packaged artifacts into the app's resources.

Copies manifest.json, models/ and viewer/ from the artifacts folder to
TwinhausCmp/shared/src/commonMain/composeResources/files/house/, replacing what
is there, so no stale model stays behind. previews/ and CHANGELOG.md are not
copied. The destination is git-ignored: it describes a real home.

Examples:
    python tools/copy_to_app.py                    # artifacts/ -> the app
    python tools/copy_to_app.py --from /tmp/t/artifacts
    python tools/copy_to_app.py --check            # only report whether the app copy is current
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

from _paths import DEFAULT_ARTIFACTS, REPO_ROOT
from validate import validate_manifest

APP_HOUSE_DIR = REPO_ROOT / "TwinhausCmp" / "shared" / "src" / "commonMain" / "composeResources" / "files" / "house"
ITEMS = ("manifest.json", "models", "viewer")
KEEP = "README.md"


def is_ignored(path: Path) -> bool:
    """True when git ignores `path` (the safety net that keeps a real home out of the repo)."""
    result = subprocess.run(["git", "-C", str(REPO_ROOT), "check-ignore", "-q", str(path)], check=False)
    return result.returncode == 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Copy manifest.json, models/ and viewer/ into the app's resources (git-ignored).")
    parser.add_argument("--from", dest="source", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--check", action="store_true", help="only report whether the app copy matches the artifacts")
    args = parser.parse_args()

    source = args.source.resolve()
    manifest = source / "manifest.json"
    errors = validate_manifest(manifest)
    if errors:
        print("[FAIL] manifest.json is invalid. Run tools/build.py and tools/package.py first.")
        for error in errors:
            print(f"  - {error}")
        return 1
    if not (source / "viewer" / "index.html").is_file():
        print("[FAIL] the viewer is missing. Run tools/package.py first.")
        return 1

    target_manifest = APP_HOUSE_DIR / "manifest.json"
    if args.check:
        current = target_manifest.is_file() and target_manifest.read_bytes() == manifest.read_bytes()
        print("[OK]   the app copy is current" if current else "[WARN] the app copy is missing or older than the artifacts")
        return 0 if current else 1

    if not is_ignored(target_manifest):
        print(f"[FAIL] {APP_HOUSE_DIR} is not git-ignored. Refusing to copy a real home into a tracked folder.", file=sys.stderr)
        return 2

    APP_HOUSE_DIR.mkdir(parents=True, exist_ok=True)
    for entry in APP_HOUSE_DIR.iterdir():
        if entry.name == KEEP:
            continue
        if entry.is_dir():
            shutil.rmtree(entry)
        else:
            entry.unlink()
    for name in ITEMS:
        item = source / name
        if item.is_dir():
            shutil.copytree(item, APP_HOUSE_DIR / name)
        else:
            shutil.copy2(item, APP_HOUSE_DIR / name)

    size = sum(path.stat().st_size for path in APP_HOUSE_DIR.rglob("*") if path.is_file())
    print(f"[copy] {size / 1_000_000:.2f} MB -> {APP_HOUSE_DIR}")
    print("[copy] rebuild the app to see the new model")
    return 0


if __name__ == "__main__":
    sys.exit(main())
