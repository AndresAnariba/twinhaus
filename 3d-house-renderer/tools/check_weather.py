#!/usr/bin/env python3
"""Check the live sun, day and night, the weather and the lawn of the packaged viewer (headless Chromium).

Checks that the sun and the wind come from the correct side for several house orientations,
that the house's shadow falls on the lawn away from the sun, that day and night follow the
sun's height, that rain falls around the house and never into a room, that wind and rain keep
the picture moving while calm weather lets it rest, that every Home Assistant weather
condition shows without errors and without new shaders the second time, and that the plain
background still works. Needs tools/build.py and tools/package.py to have run.

To look at the weather yourself, use tools/lab.py; for pictures of every case,
tools/review_shots.py --only weather.

Examples:
    python tools/check_weather.py                         # artifacts/
    python tools/check_weather.py --out /tmp/t/artifacts
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from _node import ensure_browser, run_node
from _paths import DEFAULT_ARTIFACTS


def main() -> int:
    parser = argparse.ArgumentParser(description="Check the live sun, day and night, the weather effects and the lawn in the packaged viewer.")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--width", type=int, default=448, help="screen width in CSS pixels (default: a phone in portrait)")
    parser.add_argument("--height", type=int, default=920)
    args = parser.parse_args()

    ensure_browser()
    return run_node("weather_check.mjs", ["--artifacts", str(args.out.resolve()), "--width", str(args.width), "--height", str(args.height)])


if __name__ == "__main__":
    sys.exit(main())
