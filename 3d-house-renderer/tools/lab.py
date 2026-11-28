#!/usr/bin/env python3
"""Open the weather lab: the packaged viewer in your browser, with a test panel.

The panel drives the viewer the way the app will with the values of Home Assistant: the sun
(from a clock and an example place, or by hand on a round dial), the house's orientation,
every weather condition, wind speed and direction, clouds, and what lies on the ground
(puddles, snow). A compass over the model shows north, the sun and the wind, and "Play the
day" runs a whole day in 40 seconds. Needs tools/build.py and tools/package.py to have run.

The lab serves the folder on this computer only (127.0.0.1) until you press Ctrl+C.

Examples:
    python tools/lab.py                          # artifacts/
    python tools/lab.py --out /tmp/t/artifacts
    python tools/lab.py --no-open                # only print the address
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from _node import run_node
from _paths import DEFAULT_ARTIFACTS


def main() -> int:
    parser = argparse.ArgumentParser(description="Serve the packaged viewer with the weather lab panel and open it in the browser.")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--no-open", action="store_true", help="do not open a browser, only print the address")
    args = parser.parse_args()

    try:
        return run_node("lab.mjs", ["--artifacts", str(args.out.resolve()), *(["--no-open"] if args.no_open else [])])
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    sys.exit(main())
