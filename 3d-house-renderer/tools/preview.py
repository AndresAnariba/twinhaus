#!/usr/bin/env python3
"""Take QA screenshots of the packaged viewer with Playwright (headless Chromium).

Saves PNGs to <artifacts>/previews/: the home view, each room, and the lights
switched on. Needs tools/build.py and tools/package.py to have run.

Examples:
    python tools/preview.py                               # artifacts/
    python tools/preview.py --out /tmp/t/artifacts
    python tools/preview.py --shots my_shots.json         # custom shots, see preview/screenshot.mjs
    python tools/preview.py --width 390 --height 844      # phone portrait
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from _node import ensure_browser, run_node
from _paths import DEFAULT_ARTIFACTS


def main() -> int:
    parser = argparse.ArgumentParser(description="Screenshot the packaged viewer (home view, rooms, lights on) into <artifacts>/previews/.")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--shots", type=Path, help="JSON file with custom shots")
    parser.add_argument("--width", type=int, default=1280)
    parser.add_argument("--height", type=int, default=960)
    args = parser.parse_args()

    ensure_browser()
    node_args = ["--artifacts", str(args.out.resolve()), "--width", str(args.width), "--height", str(args.height)]
    if args.shots:
        node_args += ["--shots", str(args.shots.resolve())]
    return run_node("screenshot.mjs", node_args)


if __name__ == "__main__":
    sys.exit(main())
