#!/usr/bin/env python3
"""Render the review set: every view in every case, as labelled contact sheets.

For a visual review (by a person or by the visual-qa agent) one needs to see the whole
house and every room with devices, by day and at night, with everything off, everything on,
each lamp alone and a few combinations. This writes those screenshots to
<artifacts>/previews/ and puts them, four to a sheet with their names, into
<artifacts>/review/.

Needs tools/build.py and tools/package.py to have run, and Pillow.

Examples:
    python tools/review_shots.py
    python tools/review_shots.py --out /tmp/t/artifacts --night-background "#1e2028"
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from _node import ensure_browser, run_node
from _paths import DEFAULT_ARTIFACTS
from PIL import Image, ImageDraw

ACTIVE = {"climate": {"hvacAction": "heating"}, "media_player": {"state": "playing"}, "vacuum": {"state": "cleaning"}, "switch": {"on": True}}
LAMP_ON = {"on": True, "brightness": 255}
TILE = (800, 600)


def review_shots(manifest: dict, night_background: str) -> list[dict]:
    """The list of shots: name, room, daylight and device states."""
    devices = manifest["devices"]
    lamps = [device for device in devices if device["type"] == "light"]
    others = [device for device in devices if device["type"] in ACTIVE]
    rooms = [room["id"] for room in manifest["rooms"] if any(device["roomId"] == room["id"] for device in devices)]
    all_lamps = {lamp["id"]: LAMP_ON for lamp in lamps}
    all_active = {device["id"]: ACTIVE[device["type"]] for device in others}
    night = {"daylight": 0, "nightBackground": night_background}

    shots = [
        {"name": "home_day_off"},
        {"name": "home_day_all_on", "states": {**all_lamps, **all_active}},
        {"name": "home_night_off", **night},
        {"name": "home_night_all_on", **night, "states": {**all_lamps, **all_active}},
        {"name": "home_top_night_all_on", **night, "azimuth": 0, "elevation": 90, "states": all_lamps},
        {"name": "home_low_night_all_on", **night, "elevation": 14, "states": all_lamps},
    ]
    for room in rooms:
        shots.append({"name": f"{room}_day_off", "focusRoom": room})
        shots.append({"name": f"{room}_day_all_on", "focusRoom": room, "states": {**all_lamps, **all_active}})
        shots.append({"name": f"{room}_night_all_on", "focusRoom": room, **night, "states": {**all_lamps, **all_active}})
    for lamp in lamps:  # each lamp alone, at night, in its room and in the whole house
        shots.append({"name": f"lamp_{lamp['id']}_room_night", "focusRoom": lamp["roomId"], **night, "states": {lamp["id"]: LAMP_ON}})
        shots.append({"name": f"lamp_{lamp['id']}_home_night", **night, "states": {lamp["id"]: LAMP_ON}})
    for room in rooms:  # combinations: two lamps of a room, dimmed and colored
        in_room = [lamp for lamp in lamps if lamp["roomId"] == room]
        if len(in_room) >= 2:
            first, second = in_room[0]["id"], in_room[1]["id"]
            shots.append({"name": f"{room}_night_two_lamps", "focusRoom": room, **night, "states": {first: LAMP_ON, second: LAMP_ON}})
            shots.append({"name": f"{room}_night_dim_and_color", "focusRoom": room, **night, "states": {first: {"on": True, "brightness": 90}, second: {"on": True, "brightness": 255, "color": "#7fb4ff"}}})
    return shots


def contact_sheets(previews: Path, names: list[str], out: Path) -> list[Path]:
    """Four screenshots per sheet, each with its name written on it."""
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("sheet_*.png"):
        old.unlink()
    sheets = []
    for start in range(0, len(names), 4):
        sheet = Image.new("RGB", (TILE[0] * 2 + 10, TILE[1] * 2 + 10), "white")
        for slot, name in enumerate(names[start : start + 4]):
            tile = Image.open(previews / f"{name}.png").convert("RGB").resize(TILE)
            draw = ImageDraw.Draw(tile)
            draw.rectangle((0, 0, 12 + 7 * len(name), 18), fill=(0, 0, 0))
            draw.text((6, 3), name, fill=(255, 255, 255))
            sheet.paste(tile, ((slot % 2) * (TILE[0] + 10), (slot // 2) * (TILE[1] + 10)))
        path = out / f"sheet_{start // 4 + 1:02d}.png"
        sheet.save(path)
        sheets.append(path)
    return sheets


def main() -> int:
    parser = argparse.ArgumentParser(description="Render every view in every case and put the screenshots on labelled contact sheets in <artifacts>/review/.")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--night-background", default="#1e2028", help="page color at night (default #1e2028)")
    args = parser.parse_args()

    out = args.out.resolve()
    manifest = json.loads((out / "manifest.json").read_text(encoding="utf-8"))
    shots = review_shots(manifest, args.night_background)
    review = out / "review"
    review.mkdir(parents=True, exist_ok=True)
    shots_file = review / "shots.json"
    shots_file.write_text(json.dumps(shots, indent=1), encoding="utf-8")

    ensure_browser()
    code = run_node("screenshot.mjs", ["--artifacts", str(out), "--shots", str(shots_file), "--width", "1280", "--height", "960"])
    if code != 0:
        return code
    sheets = contact_sheets(out / "previews", [shot["name"] for shot in shots], review)
    print(f"[review] {len(shots)} screenshot(s) on {len(sheets)} sheet(s) in {review}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
