#!/usr/bin/env python3
"""Validate house.json or manifest.json against the JSON Schemas in spec/.

For house.json it also checks what a schema cannot: duplicate ids, references
to unknown walls or rooms, openings that do not fit on their wall. For
manifest.json it checks that every referenced file exists.

Examples:
    python tools/validate.py house                       # model/house.json
    python tools/validate.py house --file /tmp/t/house.json
    python tools/validate.py manifest                    # artifacts/manifest.json
    python tools/validate.py manifest --file /tmp/t/artifacts/manifest.json

Exit code 0 = valid, 1 = invalid, 2 = cannot run (missing file or dependency).
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from _paths import DEFAULT_ARTIFACTS, DEFAULT_HOUSE, SPEC_DIR

from houselib.geometry import check_references


def load_json(path: Path) -> dict:
    if not path.is_file():
        print(f"[ERROR] file not found: {path}", file=sys.stderr)
        raise SystemExit(2)
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def schema_errors(data: dict, schema_name: str) -> list[str]:
    try:
        from jsonschema import Draft7Validator
    except ImportError:
        print("[ERROR] the 'jsonschema' package is missing. Run: python -m pip install -r 3d-house-renderer/requirements.txt", file=sys.stderr)
        raise SystemExit(2) from None
    schema = load_json(SPEC_DIR / schema_name)
    validator = Draft7Validator(schema)
    errors = []
    for error in sorted(validator.iter_errors(data), key=lambda item: list(item.absolute_path)):
        location = "/".join(str(part) for part in error.absolute_path) or "(root)"
        errors.append(f"{location}: {error.message}")
    return errors


def validate_house(path: Path) -> list[str]:
    data = load_json(path)
    errors = schema_errors(data, "house.schema.json")
    return errors or check_references(data)


def validate_manifest(path: Path) -> list[str]:
    data = load_json(path)
    errors = schema_errors(data, "manifest.schema.json")
    if errors:
        return errors
    base = path.parent
    referenced = [data["house"]["model"]]
    if "lightmap" in data["house"]:
        referenced.append(data["house"]["lightmap"]["texture"])
    referenced.extend(device["model"] for device in data["devices"])
    if data.get("viewer", {}).get("entry"):
        referenced.append(data["viewer"]["entry"])
    errors.extend(f"referenced file is missing: {item}" for item in sorted(set(referenced)) if not (base / item).is_file())
    room_ids = {room["id"] for room in data["rooms"]}
    errors.extend(f"device '{device['id']}': unknown roomId '{device['roomId']}'" for device in data["devices"] if device["roomId"] not in room_ids)
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate house.json or manifest.json against the schemas in spec/.",
        epilog="Exit code 0 = valid, 1 = invalid, 2 = cannot run.",
    )
    parser.add_argument("kind", choices=["house", "manifest"], help="which document to validate")
    parser.add_argument("--file", type=Path, help="path to the file (default: model/house.json or artifacts/manifest.json)")
    args = parser.parse_args()

    path = args.file or (DEFAULT_HOUSE if args.kind == "house" else DEFAULT_ARTIFACTS / "manifest.json")
    errors = validate_house(path) if args.kind == "house" else validate_manifest(path)
    if errors:
        print(f"[FAIL] {args.kind} is invalid ({len(errors)} problem(s)):")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(f"[OK]   {args.kind} is valid: {path.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
