#!/usr/bin/env python3
"""End-to-end smoke test of the pipeline with the procedural test house.

Generates the 2-room test house in a temp folder (never in the repo), then runs
the real pipeline on it: validate -> Blender build + lightmap bake -> device
models -> manifest -> viewer bundle -> Playwright screenshots (home view, room
view, a lamp glowing in a chosen color, an evening scene, radiator and speaker active,
rain at dusk), and the checks of gestures, lamps and weather.

Examples:
    python tools/smoke_test.py                       # temp folder, kept for inspection
    python tools/smoke_test.py --dir /tmp/twinhaus-smoke
    python tools/smoke_test.py --fast                # small lightmap, few samples
    python tools/smoke_test.py --lamp-color "#3fa7ff"

Exit code 0 = every step passed and all expected files exist.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
EXPECTED = [
    "manifest.json",
    "models/house.glb",
    "models/house_lightmap.png",
    "models/devices/lamp_floor.glb",
    "models/devices/lamp_pendant_woven.glb",
    "models/devices/radiator_panel.glb",
    "models/devices/speaker_compact.glb",
    "models/devices/vacuum_station.glb",
    "viewer/index.html",
    "viewer/viewer.js",
    "previews/blender_home.png",
    "previews/smoke_home.png",
    "previews/smoke_room.png",
    "previews/smoke_room_lamp_color.png",
    "previews/smoke_home_lamp_color.png",
    "previews/smoke_room_evening_lamp.png",
    "previews/smoke_home_devices_active.png",
    "previews/smoke_home_rain_dusk.png",
]


def run(step: str, script: str, args: list[str]) -> None:
    print(f"\n=== {step} ===", flush=True)
    result = subprocess.run([sys.executable, str(TOOLS / script), *args], check=False)
    if result.returncode != 0:
        print(f"\n[smoke] FAILED at: {step}")
        raise SystemExit(1)


def main() -> int:
    parser = argparse.ArgumentParser(description="Run the whole pipeline on the procedural test house and take screenshots.")
    parser.add_argument("--dir", type=Path, help="working folder (default: a new temp folder)")
    parser.add_argument("--fast", action="store_true", help="512 px lightmap and 16 samples")
    parser.add_argument("--lamp-color", default="#ff7a3d", help="color for the lamp shot, as #rrggbb (default #ff7a3d)")
    args = parser.parse_args()

    work = (args.dir or Path(tempfile.mkdtemp(prefix="twinhaus-smoke-"))).resolve()
    work.mkdir(parents=True, exist_ok=True)
    house = work / "house.json"
    artifacts = work / "artifacts"
    quality = ["--lightmap-size", "512", "--samples", "16"] if args.fast else ["--lightmap-size", "1024", "--samples", "64"]

    run("1/8 generate the test house", "make_test_house.py", ["--out", str(house)])
    run("2/8 validate house.json", "validate.py", ["house", "--file", str(house)])
    run("3/8 build (Blender)", "build.py", ["--house", str(house), "--out", str(artifacts), "--preview", *quality])
    run("4/8 package (viewer bundle)", "package.py", ["--out", str(artifacts), "--message", "Smoke test with the procedural test house"])

    lamp_on = {"floor_lamp": {"on": True, "brightness": 230, "color": args.lamp_color}}
    lamp_off = {"floor_lamp": {"on": False}}
    shots = [
        {"name": "smoke_home", "focusRoom": None, "states": lamp_off},
        {"name": "smoke_room", "focusRoom": "room_a", "states": lamp_off},
        {"name": "smoke_room_lamp_color", "focusRoom": "room_a", "states": lamp_on},
        {"name": "smoke_home_lamp_color", "focusRoom": None, "states": lamp_on},
        {"name": "smoke_room_evening_lamp", "focusRoom": "room_a", "daylight": 0.25, "states": {"floor_lamp": {"on": True, "brightness": 255, "colorTempKelvin": 2700}}},
        {"name": "smoke_home_devices_active", "focusRoom": None, "daylight": 1, "states": {**lamp_off, "radiator": {"hvacAction": "heating"}, "speaker": {"state": "playing"}, "vacuum": {"state": "cleaning"}}},
        {"name": "smoke_home_rain_dusk", "focusRoom": None, "sun": {"azimuth": 265, "elevation": 3}, "weather": {"condition": "rainy", "windSpeed": 15, "windBearing": 250}, "states": lamp_on},
    ]
    shots_file = work / "shots.json"
    shots_file.write_text(json.dumps(shots, indent=2), encoding="utf-8")
    run("5/8 screenshots (Playwright)", "preview.py", ["--out", str(artifacts), "--shots", str(shots_file)])
    run("6/8 touch gestures (Playwright)", "check_gestures.py", ["--out", str(artifacts)])
    run("7/8 lamps, day and night (Playwright)", "check_lamps.py", ["--out", str(artifacts)])
    run("8/8 sun, weather and garden (Playwright)", "check_weather.py", ["--out", str(artifacts)])

    missing = [name for name in EXPECTED if not (artifacts / name).is_file() or (artifacts / name).stat().st_size == 0]
    print()
    if missing:
        print("[smoke] FAILED: missing outputs:\n  " + "\n  ".join(missing))
        return 1
    print(f"[smoke] PASSED. Artifacts: {artifacts}")
    print(f"[smoke] Look at the screenshots in: {artifacts / 'previews'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
