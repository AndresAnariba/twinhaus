#!/usr/bin/env python3
"""Package the artifacts for the app: validate, bundle the viewer, record a changelog entry.

Steps: validate manifest.json -> bundle the three.js viewer into <artifacts>/viewer/
-> add the viewer entry to the manifest -> validate again -> append to CHANGELOG.md
-> print where to copy the folder in the app.

Examples:
    python tools/package.py                       # artifacts/
    python tools/package.py --message "Added the sofa and the floor lamp"
    python tools/package.py --out /tmp/t/artifacts --no-changelog
"""

from __future__ import annotations

import argparse
import datetime
import json
import sys
from pathlib import Path

from _node import run_node
from _paths import DEFAULT_ARTIFACTS
from validate import validate_manifest

BRIDGE_VERSION = "1.5"
APP_TARGET = "the app's composeResources/files/house/ folder (see artifacts/README.md)"


def folder_size(path: Path) -> int:
    return sum(item.stat().st_size for item in path.rglob("*") if item.is_file())


def fail(errors: list[str]) -> int:
    print("[FAIL] manifest.json is invalid. Run tools/build.py first.")
    for error in errors:
        print(f"  - {error}")
    return 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate and package the artifacts folder (adds the viewer bundle and a changelog entry).")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--message", default="", help="what changed, for the changelog entry")
    parser.add_argument("--no-changelog", action="store_true", help="do not append to CHANGELOG.md")
    args = parser.parse_args()

    out = args.out.resolve()
    manifest_path = out / "manifest.json"
    errors = validate_manifest(manifest_path)
    if errors:
        return fail(errors)

    if run_node("build_viewer.mjs", ["--out", str(out / "viewer")]) != 0:
        print("[FAIL] bundling the viewer failed.")
        return 1

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["viewer"] = {"entry": "viewer/index.html", "bridgeVersion": BRIDGE_VERSION}
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    errors = validate_manifest(manifest_path)
    if errors:
        return fail(errors)

    shipped = sum(folder_size(out / name) for name in ("models", "viewer")) + manifest_path.stat().st_size
    summary = f"{len(manifest['rooms'])} room(s), {len(manifest['devices'])} device(s), {shipped / 1_000_000:.2f} MB without previews"
    if not args.no_changelog:
        changelog = out / "CHANGELOG.md"
        if not changelog.is_file():
            changelog.write_text("# Artifacts changelog\n\nNewest entry last. This file is git-ignored like the rest of this folder.\n", encoding="utf-8")
        stamp = datetime.datetime.now().astimezone().replace(microsecond=0).isoformat()
        with changelog.open("a", encoding="utf-8", newline="\n") as handle:
            handle.write(f"\n## {stamp}\n- {args.message or 'Repackaged.'}\n- {summary}; manifest schema {manifest['schemaVersion']}, bridge {BRIDGE_VERSION}\n")

    print(f"[package] ok: {summary}")
    print(f"[package] copy the contents of {out} (models/, viewer/, manifest.json) to {APP_TARGET}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
