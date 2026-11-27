#!/usr/bin/env python3
"""Check the lamps and the day and night change of the packaged viewer (headless Chromium).

Switches the lamps on and off in many combinations and checks that this builds no new
shaders, that ceiling lamps are hidden outside their room while their light shows, that
night and day come back to the same picture, and that the picture returns after the
graphics context was lost. Needs tools/build.py and tools/package.py to have run.

Examples:
    python tools/check_lamps.py                         # artifacts/
    python tools/check_lamps.py --out /tmp/t/artifacts
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from _node import ensure_browser, run_node
from _paths import DEFAULT_ARTIFACTS


def main() -> int:
    parser = argparse.ArgumentParser(description="Check lamp switching, ceiling lamps, day and night, and recovery from a lost graphics context in the packaged viewer.")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--width", type=int, default=448, help="screen width in CSS pixels (default: a phone in portrait)")
    parser.add_argument("--height", type=int, default=920)
    args = parser.parse_args()

    ensure_browser()
    return run_node("lamp_check.mjs", ["--artifacts", str(args.out.resolve()), "--width", str(args.width), "--height", str(args.height)])


if __name__ == "__main__":
    sys.exit(main())
