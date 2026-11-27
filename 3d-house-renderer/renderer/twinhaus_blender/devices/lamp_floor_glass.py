"""Floor lamp with a large smoked-glass shade: black round base, slim wooden stem, a wide
glass drum with rounded edges and a brass cap on top.

The whole shade glows. Stands on the floor: origin under the middle of the base.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import cylinder, lathe, new_empty

MODEL = "lamp_floor_glass"
SMOKED = "#484c55"
STEM = "#c8a67a"
SHADE_BOTTOM = 1.1
SHADE_RADIUS = 0.21
SHADE_HEIGHT = 0.27


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    base = bmesh.new()
    lathe(base, [(0.15, 0.0), (0.15, 0.018), (0.13, 0.028), (0.0, 0.028)], segments=32)
    add_part(root, MODEL, "base", base, materials.get("metal_dark"))

    stem = bmesh.new()
    cylinder(stem, 0.011, 0.011, SHADE_BOTTOM - 0.02, (0, 0, 0.026), segments=12)
    add_part(root, MODEL, "stem", stem, materials.get("wood_oak", STEM))

    shade = bmesh.new()
    z = SHADE_BOTTOM
    lathe(
        shade,
        [
            (0.02, z),
            (0.13, z),
            (0.185, z + 0.022),
            (SHADE_RADIUS, z + 0.08),
            (SHADE_RADIUS, z + SHADE_HEIGHT - 0.08),
            (0.185, z + SHADE_HEIGHT - 0.022),
            (0.13, z + SHADE_HEIGHT),
            (0.04, z + SHADE_HEIGHT),
        ],
        segments=32,
    )
    add_part(root, MODEL, "emitter", shade, materials.emitter(color=SMOKED))

    cap = bmesh.new()
    cylinder(cap, 0.062, 0.058, 0.018, (0, 0, SHADE_BOTTOM + SHADE_HEIGHT - 0.004), segments=24)
    add_part(root, MODEL, "cap", cap, materials.get("brass"))
