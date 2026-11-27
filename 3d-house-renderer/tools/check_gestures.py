#!/usr/bin/env python3
"""Check the viewer's touch gestures with real multi-touch input (headless Chromium).

Opens the packaged viewer at phone size and performs taps, a one-finger drag, pinches,
two-finger drags and a double tap, then reads the camera back through the bridge:
zoom limits, the tilt range (along the floor to straight above), rotation, room taps.
Needs tools/build.py and tools/package.py to have run.

Examples:
    python tools/check_gestures.py                         # artifacts/
    python tools/check_gestures.py --out /tmp/t/artifacts
    python tools/check_gestures.py --width 390 --height 844
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from _node import ensure_browser, run_node
from _paths import DEFAULT_ARTIFACTS


def main() -> int:
    parser = argparse.ArgumentParser(description="Check tap, rotate, pinch zoom, two-finger tilt and double tap in the packaged viewer.")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--width", type=int, default=448, help="screen width in CSS pixels (default: a phone in portrait)")
    parser.add_argument("--height", type=int, default=920)
    args = parser.parse_args()

    ensure_browser()
    return run_node("gesture_check.mjs", ["--artifacts", str(args.out.resolve()), "--width", str(args.width), "--height", str(args.height)])


if __name__ == "__main__":
    sys.exit(main())
