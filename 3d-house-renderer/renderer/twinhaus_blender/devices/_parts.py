"""Shared helpers for the device model builders."""

from __future__ import annotations

import bmesh
import bpy

from twinhaus_blender.meshes import assign_material, finish_bmesh, lathe, new_empty, new_object


def add_part(root: bpy.types.Object, model: str, name: str, bm: bmesh.types.BMesh, material: bpy.types.Material) -> bpy.types.Object:
    """Turn `bm` into the child mesh `name` of the model root. A light's glowing part is named `emitter`."""
    obj = new_object(name, finish_bmesh(bm, f"{model}_{name}"))
    obj.parent = root
    assign_material(obj, material)
    return obj


def add_glow(root: bpy.types.Object, position: tuple[float, float, float], index: int = 0) -> bpy.types.Object:
    """Mark where the bright core of a lit lamp is seen: the bulb behind a shade, the lens of a spot.

    The viewer draws a small bright dot at every node whose name starts with `glow` while the
    lamp is on. A lamp whose emitter is the bare bulb needs none.
    """
    glow = new_empty(f"glow_{index}", root)
    glow.location = position
    return glow


def add_light_source(root: bpy.types.Object, position: tuple[float, float, float]) -> bpy.types.Object:
    """Mark where the light leaves the lamp, when that is not the middle of its glowing part.

    A bulb deep in a reflector lights little more than the reflector. The light of such a
    lamp is baked from this point instead: in the mouth of the reflector for a wide beam,
    deep in a cone for a narrow one. The rest of the lamp still shades the light.
    """
    source = new_empty("light_source", root)
    source.location = position
    return source


def ring(bm: bmesh.types.BMesh, radius: float, z: float, thickness: float = 0.006, segments: int = 48) -> None:
    """A cord or rim running around a shade at height z."""
    t = thickness
    lathe(bm, [(radius - t, z - t), (radius + t, z - t), (radius + t, z + t), (radius - t, z + t), (radius - t, z - t)], segments=segments)
