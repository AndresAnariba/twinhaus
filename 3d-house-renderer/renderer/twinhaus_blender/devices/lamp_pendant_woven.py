"""Pendant with a wide woven shade of jute cord: narrow at the top, widest in the middle,
open at the bottom. Black ceiling cup and cord.

The whole shade glows. Hangs from the ceiling: the origin is the point on the ceiling, the
lamp extends below z = 0. Place it with z = ceiling height.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import lathe, new_empty, tube

MODEL = "lamp_pendant_woven"
JUTE = "#cbb48f"
DROP = 0.48  # ceiling to the top of the shade
STRAND = 0.005  # how far the cords stand out


def ring(bm: bmesh.types.BMesh, radius: float, z: float, thickness: float = 0.007) -> None:
    """A cord running around the shade."""
    t = thickness
    lathe(bm, [(radius - t, z - t), (radius + t, z - t), (radius + t, z + t), (radius - t, z + t), (radius - t, z - t)], segments=48)


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    hanger = bmesh.new()
    lathe(hanger, [(0.05, 0.0), (0.05, -0.03), (0.015, -0.03)], segments=24)
    tube(hanger, (0, 0, -0.03), (0, 0, -DROP), 0.004, segments=6)
    add_part(root, MODEL, "hanger", hanger, materials.get("metal_dark"))

    shade = bmesh.new()
    lathe(
        shade,
        [(0.09, -DROP), (0.17, -DROP - 0.05), (0.27, -DROP - 0.13), (0.295, -DROP - 0.18), (0.285, -DROP - 0.23), (0.21, -DROP - 0.32)],
        segments=48,
        ripple=STRAND,
    )
    ring(shade, 0.09, -DROP)
    ring(shade, 0.272, -DROP - 0.13)
    ring(shade, 0.297, -DROP - 0.18)
    ring(shade, 0.21, -DROP - 0.32)
    add_part(root, MODEL, "emitter", shade, materials.emitter(color=JUTE))
