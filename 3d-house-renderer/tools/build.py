#!/usr/bin/env python3
"""Build the 3D artifacts from house.json: house.glb, lightmap, device models, manifest.json.

Steps: validate house.json -> headless Blender (geometry + lightmap bake)
-> headless Blender (device models) -> manifest.json -> validate manifest.

Examples:
    python tools/build.py                                  # model/house.json -> artifacts/
    python tools/build.py --no-bake                        # fast geometry-only build
    python tools/build.py --preview                        # also render previews/blender_home.png
    python tools/build.py --house /tmp/t/house.json --out /tmp/t/artifacts

Then run tools/package.py to add the viewer, and tools/preview.py for screenshots.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from _blender import check_outputs, run_blender
from _paths import DEFAULT_ARTIFACTS, DEFAULT_HOUSE
from manifest import build_manifest
from validate import validate_house, validate_manifest


def fail(title: str, errors: list[str]) -> int:
    print(f"[FAIL] {title}:")
    for error in errors:
        print(f"  - {error}")
    return 1


def previous_house_report(out: Path, house: dict) -> dict | None:
    """What the last full build reported about the house (lightmap, ground, lamp light), read back from its manifest."""
    manifest_path = out / "manifest.json"
    if not manifest_path.is_file() or not (out / "models" / "house.glb").is_file():
        return None
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    previous = manifest["house"]
    report = {"seconds": 0}
    if "lightmap" in previous:
        lightmap = previous["lightmap"]
        report["lightmap"] = {"file": Path(lightmap["texture"]).name, "texCoord": lightmap["texCoord"], "intensity": lightmap["intensity"]}
        if "sun" in previous:
            report["lightmap"]["sun"] = "live"  # the kept lightmap holds the sky only
    if "ground" in previous:
        report["ground"] = previous["ground"]
    if "lampLight" in previous:
        # The baked light of a lamp stays valid while the lamp stands where it stood.
        placed = {device["id"]: (device["model"], device["transform"]) for device in manifest["devices"]}
        current = {entry["id"]: (entry["model"], entry["transform"]) for entry in build_manifest(house, {})["devices"]}
        lamps = {}
        for device in manifest["devices"]:
            baked = device.get("emitter", {}).get("baked")
            if baked and placed[device["id"]] == current.get(device["id"]):
                lamps[device["id"]] = baked
            elif baked:
                print(f"[build] note: lamp '{device['id']}' was moved or changed. Its baked light is dropped; run a full build to bake it again.")
        light = previous["lampLight"]
        report["lampLight"] = {"files": [Path(path).name for path in light["maps"]], "max": light["max"], "texCoord": light["texCoord"], "lamps": lamps}
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="Build house.glb, the lightmap, device models and manifest.json from house.json.")
    parser.add_argument("--house", type=Path, default=DEFAULT_HOUSE, help="path to house.json (default: model/house.json)")
    parser.add_argument("--out", type=Path, default=DEFAULT_ARTIFACTS, help="artifacts folder (default: artifacts/)")
    parser.add_argument("--no-bake", action="store_true", help="skip the lightmap bake")
    parser.add_argument("--lightmap-size", type=int, default=2048, help="lightmap resolution in pixels (default 2048)")
    parser.add_argument("--samples", type=int, default=96, help="Cycles samples for the bake (default 96)")
    parser.add_argument("--lamp-size", type=int, default=1024, help="resolution of the baked lamp light in pixels (default 1024)")
    parser.add_argument("--preview", action="store_true", help="also render previews/blender_home.png with Cycles")
    parser.add_argument("--skip-devices", action="store_true", help="do not rebuild device models")
    parser.add_argument("--devices-only", action="store_true", help="keep house.glb and the lightmap of the last build; rebuild only the device models and manifest.json. Use it when nothing but devices changed in house.json")
    parser.add_argument("--verbose", action="store_true", help="show the full Blender output")
    args = parser.parse_args()

    errors = validate_house(args.house)
    if errors:
        return fail("house.json is invalid", errors)
    house = json.loads(args.house.read_text(encoding="utf-8"))
    out = args.out.resolve()
    models = out / "models"

    if args.devices_only:
        report = previous_house_report(out, house)
        if report is None:
            return fail("--devices-only needs a finished build", [f"{out / 'manifest.json'} or {models / 'house.glb'} is missing. Run tools/build.py without --devices-only first."])
        print("[build] devices only: keeping house.glb and the lightmap")
    else:
        blender_args = ["--house", str(args.house.resolve()), "--out-dir", str(models), "--lightmap-size", str(args.lightmap_size), "--samples", str(args.samples), "--lamp-size", str(args.lamp_size)]
        if args.no_bake:
            blender_args.append("--no-bake")
        if args.preview:
            blender_args += ["--preview", str(out / "previews" / "blender_home.png")]
        print("[build] house geometry" + ("" if args.no_bake else " + lightmap bake"))
        run_blender("build_house.py", blender_args, args.verbose)
        report_path = models / "house_build.json"
        check_outputs([models / "house.glb", report_path])
        report = json.loads(report_path.read_text(encoding="utf-8"))
        report_path.unlink()
        if args.no_bake:
            (models / "house_lightmap.png").unlink(missing_ok=True)
        check_outputs([models / name for name in (report.get("lampLight") or {}).get("files", [])])
        stale = {path.name for path in models.glob("house_lamps_*.png")} - set((report.get("lampLight") or {}).get("files", []))
        for name in stale:  # maps of a build with more lamps, or of a build that baked
            (models / name).unlink()

    device_models = sorted({device["model"] for device in house.get("devices", [])})
    if device_models and not args.skip_devices:
        print(f"[build] device models: {', '.join(device_models)}")
        run_blender("build_devices.py", ["--out-dir", str(models / "devices"), "--models", *device_models], args.verbose)
    check_outputs([models / "devices" / f"{name}.glb" for name in device_models])

    manifest_path = out / "manifest.json"
    manifest = build_manifest(house, report)
    if manifest_path.is_file():  # keep what tools/package.py added
        previous = json.loads(manifest_path.read_text(encoding="utf-8"))
        if "viewer" in previous and (out / previous["viewer"].get("entry", "")).is_file():
            manifest["viewer"] = previous["viewer"]
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    errors = validate_manifest(manifest_path)
    if errors:
        return fail("manifest.json is invalid", errors)
    print(f"[build] done: {manifest_path} ({len(manifest['rooms'])} room(s), {len(manifest['devices'])} device(s), {report['seconds']} s in Blender)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
