"""Pendant with a two-tier woven bamboo shade: a wide drum with a rounded shoulder and a
narrower drum below it. Black domed ceiling cup and cord.

The whole shade glows. Hangs from the ceiling: the origin is the point on the ceiling, the
lamp extends below z = 0. Place it with z = ceiling height.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import lathe, new_empty, tube

MODEL = "lamp_pendant_tiered"
BAMBOO = "#cf9c58"
DROP = 0.27  # ceiling to the top of the shade
WEAVE = 0.004  # how far the strips stand out


def rim(bm: bmesh.types.BMesh, radius: float, z: float, thickness: float = 0.006) -> None:
    t = thickness
    lathe(bm, [(radius - t, z - t), (radius + t, z - t), (radius + t, z + t), (radius - t, z + t), (radius - t, z - t)], segments=48)


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    hanger = bmesh.new()
    lathe(hanger, [(0.065, 0.0), (0.065, -0.02), (0.045, -0.055), (0.012, -0.075)], segments=24)
    tube(hanger, (0, 0, -0.075), (0, 0, -DROP), 0.004, segments=6)
    add_part(root, MODEL, "hanger", hanger, materials.get("metal_dark"))

    z = -DROP
    shade = bmesh.new()
    lathe(
        shade,
        [
            (0.075, z),
            (0.16, z - 0.015),
            (0.225, z - 0.05),
            (0.245, z - 0.1),
            (0.25, z - 0.18),
            (0.245, z - 0.26),
            (0.225, z - 0.285),
            (0.175, z - 0.295),  # the step in to the lower drum
            (0.17, z - 0.33),
            (0.168, z - 0.41),
            (0.155, z - 0.435),
        ],
        segments=48,
        ripple=WEAVE,
    )
    # The rims belong to the glowing shade: as a part of their own they would throw ring
    # shadows across the room.
    rim(shade, 0.075, z)
    rim(shade, 0.2, z - 0.29)
    rim(shade, 0.155, z - 0.435)
    add_part(root, MODEL, "emitter", shade, materials.emitter(color=BAMBOO))
