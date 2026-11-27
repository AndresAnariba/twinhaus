"""Shared helper for the device model builders."""

from __future__ import annotations

import bmesh
import bpy

from twinhaus_blender.meshes import assign_material, finish_bmesh, new_object


def add_part(root: bpy.types.Object, model: str, name: str, bm: bmesh.types.BMesh, material: bpy.types.Material) -> bpy.types.Object:
    """Turn `bm` into the child mesh `name` of the model root. A light's glowing part is named `emitter`."""
    obj = new_object(name, finish_bmesh(bm, f"{model}_{name}"))
    obj.parent = root
    assign_material(obj, material)
    return obj
