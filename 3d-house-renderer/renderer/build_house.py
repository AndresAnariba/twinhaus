"""Blender entry script: build house.glb (and the lightmap) from house.json.

Run headless through tools/build.py, or directly:

    blender -b --factory-startup -P renderer/build_house.py -- \
        --house model/house.json --out-dir artifacts/models [--no-bake] \
        [--lightmap-size 2048] [--samples 96] [--preview artifacts/previews/blender_home.png]

Outputs in --out-dir: house.glb, house_lightmap.png (unless --no-bake) and
house_build.json (lightmap intensity and node names, read by tools/build.py).
"""

from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from houselib.geometry import house_bounds, wall_segments  # noqa: E402
from twinhaus_blender.export import export_glb, reset_scene, script_args  # noqa: E402
from twinhaus_blender.house import build_house  # noqa: E402
from twinhaus_blender.lamplight import bake_lamps, build_blockers, place_devices, remove_objects, save_lamp_maps  # noqa: E402
from twinhaus_blender.lighting import bake_ao, bake_lightmap, ground_light, render_preview, save_lightmap, set_sun_visible, setup_cycles, setup_daylight, unwrap_lightmap  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(prog="build_house.py", description="Build house.glb and its lightmap from house.json (runs inside Blender).")
    parser.add_argument("--house", required=True, type=Path, help="path to house.json")
    parser.add_argument("--out-dir", required=True, type=Path, help="output folder for house.glb and the lightmap")
    parser.add_argument("--no-bake", action="store_true", help="skip the lightmap bake (fast geometry check)")
    parser.add_argument("--lightmap-size", type=int, default=2048, help="lightmap resolution in pixels (default 2048)")
    parser.add_argument("--samples", type=int, default=96, help="Cycles samples for the bake (default 96)")
    parser.add_argument("--lamp-size", type=int, default=1024, help="resolution of the lamp light maps in pixels (default 1024)")
    parser.add_argument("--preview", type=Path, help="also render an isometric Cycles preview to this PNG")
    args = parser.parse_args(script_args())

    started = time.time()
    house = json.loads(args.house.read_text(encoding="utf-8"))
    args.out_dir.mkdir(parents=True, exist_ok=True)

    reset_scene()
    scene = build_house(house)
    # The devices stand in the scene during the bakes, so they throw shadows. They are not exported here.
    casters, lamps = place_devices(house)
    setup_daylight(house)
    setup_cycles(args.samples)
    print(f"[twinhaus] built {len(scene.static)} static object(s), {len(scene.glass)} window(s)")

    report: dict = {"nodes": sorted(obj.name for obj in [*scene.static, *scene.glass]), "lightmap": None}
    unwrap_lightmap(scene.static, scene.ground)

    if not args.no_bake:
        for glass in scene.glass:
            glass.hide_render = True
        # The sky only: the viewer adds the sun live, from where the real sun stands.
        set_sun_visible(False)
        image = bake_lightmap(scene.static, args.lightmap_size)
        occlusion = bake_ao(scene.static, args.lightmap_size)
        intensity = save_lightmap(image, str(args.out_dir / "house_lightmap.png"), occlusion)
        report["lightmap"] = {"file": "house_lightmap.png", "texCoord": 1, "intensity": intensity, "sun": "live"}
        if scene.ground is not None:
            report["ground"] = {"node": scene.ground.name, "light": ground_light(image, scene.ground)}
        print(f"[twinhaus] baked lightmap {args.lightmap_size}px, intensity {intensity}")
        if lamps:
            blockers = build_blockers(house, wall_segments(house))
            values = bake_lamps(scene.static, lamps, blockers, args.lamp_size)
            report["lampLight"] = save_lamp_maps(lamps, values, str(args.out_dir), args.lamp_size)
            remove_objects(blockers)
            print(f"[twinhaus] baked the light of {len(lamps)} lamp(s) at {args.lamp_size}px into {len(report['lampLight']['files'])} map(s)")
        for glass in scene.glass:
            glass.hide_render = False
        set_sun_visible(True)

    if args.preview:
        args.preview.parent.mkdir(parents=True, exist_ok=True)
        bounds_min, bounds_max = house_bounds(house)
        view = house.get("render", {}).get("camera", {})
        render_preview(str(args.preview), tuple(bounds_min), tuple(bounds_max), azimuth=view.get("azimuth", 45.0), elevation=view.get("elevation", 35.0))
        print(f"[twinhaus] rendered preview {args.preview}")

    remove_objects(casters)
    export_glb(str(args.out_dir / "house.glb"))
    report["seconds"] = round(time.time() - started, 1)
    (args.out_dir / "house_build.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"[twinhaus] build_house done in {report['seconds']} s")


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except BaseException:
        import traceback

        traceback.print_exc()
        sys.exit(1)
