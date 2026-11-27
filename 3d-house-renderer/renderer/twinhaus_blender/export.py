"""glTF export and script-argument helpers."""

from __future__ import annotations

import sys

import bpy


def script_args() -> list[str]:
    """Arguments after `--` on the Blender command line."""
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def reset_scene() -> None:
    """Start from an empty file, so no default cube, camera or light leaks into the export."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


def export_glb(path: str) -> None:
    """Export every object of the scene (meshes and empties) as one binary glTF, +Y up."""
    for obj in bpy.context.view_layer.objects:
        obj.select_set(False)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_materials="EXPORT",
        export_texcoords=True,
        export_normals=True,
        export_animations=False,
    )
