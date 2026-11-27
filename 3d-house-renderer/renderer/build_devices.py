"""Blender entry script: export one .glb per device model.

Run headless through tools/build.py, or directly:

    blender -b --factory-startup -P renderer/build_devices.py -- \
        --out-dir artifacts/models/devices --models lamp_floor [more ...]

    blender -b --factory-startup -P renderer/build_devices.py -- --list
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from twinhaus_blender.devices import BUILDERS  # noqa: E402
from twinhaus_blender.export import export_glb, reset_scene, script_args  # noqa: E402
from twinhaus_blender.materials import MaterialLibrary  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(prog="build_devices.py", description="Export device models as .glb files (runs inside Blender).")
    parser.add_argument("--out-dir", type=Path, help="output folder for <model>.glb files")
    parser.add_argument("--models", nargs="*", default=[], help="model names to build (default: all registered models)")
    parser.add_argument("--list", action="store_true", help="print the registered model names and exit")
    args = parser.parse_args(script_args())

    if args.list:
        print("[twinhaus] device models: " + " ".join(sorted(BUILDERS)))
        return
    if args.out_dir is None:
        parser.error("--out-dir is required")
    unknown = sorted(set(args.models) - set(BUILDERS))
    if unknown:
        raise SystemExit(f"[twinhaus] unknown device model(s): {', '.join(unknown)}. Registered: {', '.join(sorted(BUILDERS))}")

    args.out_dir.mkdir(parents=True, exist_ok=True)
    for model in sorted(args.models or BUILDERS):
        reset_scene()
        BUILDERS[model](MaterialLibrary())
        export_glb(str(args.out_dir / f"{model}.glb"))
        print(f"[twinhaus] exported device model {model}.glb")


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except BaseException:
        import traceback

        traceback.print_exc()
        sys.exit(1)
