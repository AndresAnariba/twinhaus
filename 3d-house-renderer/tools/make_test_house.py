#!/usr/bin/env python3
"""Generate a tiny procedural test house (2 rooms, a sofa, a lamp, a radiator, a speaker).

The test house is invented data. It is used for smoke tests, screenshots in
docs and for contributors who have no house of their own. Nothing in it comes
from a real home.

Examples:
    python tools/make_test_house.py --out /tmp/twinhaus-test/house.json
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

PROCEDURAL = {"source": "procedural", "confidence": "high"}


def build_test_house() -> dict:
    return {
        "schemaVersion": "1.3",
        "name": "Procedural test house",
        "units": "m",
        "site": {"upBearing": 30},  # plan up points north-north-east: tests that the sun comes from the correct side
        "defaults": {"wallHeight": 2.5, "wallThickness": 0.24, "floorThickness": 0.08},
        "render": {"wallCutHeight": 1.0, "sun": {"azimuth": 215, "elevation": 52, "softness": 12}},
        "walls": [
            {
                "id": "outer",
                "points": [[0, 0], [8.5, 0], [8.5, 4], [0, 4]],
                "closed": True,
                "kind": "exterior",
                "thickness": 0.3,
                "provenance": PROCEDURAL,
            },
            {
                "id": "divider",
                "points": [[5, 0], [5, 4]],
                "kind": "interior",
                "thickness": 0.12,
                "provenance": PROCEDURAL,
            },
        ],
        "openings": [
            {"id": "door_entry", "type": "door", "wallId": "outer", "segment": 0, "position": 1.2, "width": 0.95, "height": 2.05, "sillHeight": 0, "provenance": PROCEDURAL},
            {"id": "window_a_west", "type": "window", "wallId": "outer", "segment": 3, "position": 2.0, "width": 1.6, "height": 1.3, "sillHeight": 0.6, "provenance": PROCEDURAL},
            {"id": "window_a_north", "type": "window", "wallId": "outer", "segment": 2, "position": 6.0, "width": 1.8, "height": 1.3, "sillHeight": 0.6, "provenance": PROCEDURAL},
            {"id": "window_b_east", "type": "window", "wallId": "outer", "segment": 1, "position": 2.0, "width": 1.4, "height": 1.3, "sillHeight": 0.6, "provenance": PROCEDURAL},
            {"id": "door_a_b", "type": "door", "wallId": "divider", "segment": 0, "position": 1.0, "width": 0.85, "height": 2.0, "sillHeight": 0, "provenance": PROCEDURAL},
        ],
        "rooms": [
            {"id": "room_a", "name": "Room A", "haArea": "example_room_a", "polygon": [[0, 0], [5, 0], [5, 4], [0, 4]], "floorMaterial": "floor_oak", "provenance": PROCEDURAL},
            {"id": "room_b", "name": "Room B", "haArea": "example_room_b", "polygon": [[5, 0], [8.5, 0], [8.5, 4], [5, 4]], "floorMaterial": "floor_oak_light", "provenance": PROCEDURAL},
        ],
        "furniture": [
            {"id": "sofa", "type": "sofa", "roomId": "room_a", "position": [2.6, 3.25, 0], "rotation": 0, "size": [2.1, 0.9, 0.78], "color": "#c9b8a3", "provenance": PROCEDURAL},
            {"id": "sideboard", "type": "box", "roomId": "room_b", "position": [6.9, 3.6, 0], "rotation": 0, "size": [1.4, 0.42, 0.55], "material": "wood_oak", "provenance": PROCEDURAL},
        ],
        "devices": [
            {
                "id": "floor_lamp",
                "entityId": "light.example_floor_lamp",
                "type": "light",
                "roomId": "room_a",
                "model": "lamp_floor",
                "position": [4.1, 3.3, 0],
                "rotation": 0,
                "emitter": {"range": 3.5, "intensity": 1.0, "defaultColor": "#ffd9a8"},
                "provenance": PROCEDURAL,
            },
            {
                "id": "ceiling_lamp",
                "entityId": "light.example_ceiling_lamp",
                "type": "light",
                "roomId": "room_b",
                "model": "lamp_pendant_woven",
                "position": [6.75, 2.0, 2.05],
                "rotation": 0,
                "mount": "ceiling",
                "emitter": {"range": 4.5, "intensity": 2.0, "defaultColor": "#ffd4a0"},
                "provenance": PROCEDURAL,
            },
            {
                "id": "radiator",
                "entityId": "climate.example_radiator",
                "type": "climate",
                "roomId": "room_a",
                "model": "radiator_panel",
                "position": [0.15, 0.85, 0],
                "rotation": 90,
                "provenance": PROCEDURAL,
            },
            {
                "id": "speaker",
                "entityId": "media_player.example_speaker",
                "type": "media_player",
                "roomId": "room_b",
                "model": "speaker_compact",
                "position": [6.5, 3.6, 0.55],
                "rotation": 0,
                "provenance": PROCEDURAL,
            },
            {
                "id": "vacuum",
                "entityId": "vacuum.example_robot",
                "type": "vacuum",
                "roomId": "room_b",
                "model": "vacuum_station",
                "position": [7.0, 0.15, 0],
                "rotation": 180,
                "provenance": PROCEDURAL,
            },
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate the procedural 2-room test house.json (invented data).")
    parser.add_argument("--out", required=True, type=Path, help="output path for the test house.json (use a temp folder)")
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(build_test_house(), indent=2) + "\n", encoding="utf-8")
    print(f"wrote {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
