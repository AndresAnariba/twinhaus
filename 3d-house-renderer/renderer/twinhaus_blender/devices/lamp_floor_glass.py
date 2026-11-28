"""Floor lamp with a large smoked-glass shade: black round base, oak pole, a wide rounded
glass drum and a brass cap on top.

The whole shade glows. Stands on the floor: origin under the middle of the base.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_glow, add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import cylinder, lathe, new_empty

MODEL = "lamp_floor_glass"
SMOKED = "#3c3d41"
OAK = "#c39a66"
BLACK = "#1b1b1d"
SHADE_BOTTOM = 1.08
SHADE_RADIUS = 0.225
SHADE_HEIGHT = 0.28
CORNER = 0.09  # how round the edges of the drum are


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    base = bmesh.new()
    lathe(base, [(0.155, 0.0), (0.155, 0.018), (0.135, 0.03), (0.0, 0.03)], segments=32)
    add_part(root, MODEL, "base", base, materials.get("lacquer", BLACK))

    stem = bmesh.new()
    cylinder(stem, 0.016, 0.016, SHADE_BOTTOM - 0.02, (0, 0, 0.028), segments=12)
    add_part(root, MODEL, "stem", stem, materials.get("wood_oak", OAK))

    z, r, h, c = SHADE_BOTTOM, SHADE_RADIUS, SHADE_HEIGHT, CORNER
    shade = bmesh.new()
    lathe(
        shade,
        [
            (0.02, z),
            (r - c, z),
            (r - c * 0.45, z + c * 0.12),
            (r - c * 0.12, z + c * 0.45),
            (r, z + c),
            (r, z + h - c),
            (r - c * 0.12, z + h - c * 0.45),
            (r - c * 0.45, z + h - c * 0.12),
            (r - c, z + h),
            (0.04, z + h),
        ],
        segments=36,
    )
    add_part(root, MODEL, "emitter", shade, materials.emitter(color=SMOKED, roughness=0.16))

    cap = bmesh.new()
    cylinder(cap, 0.05, 0.046, 0.016, (0, 0, SHADE_BOTTOM + SHADE_HEIGHT - 0.004), segments=24)
    add_part(root, MODEL, "cap", cap, materials.get("brass"))

    add_glow(root, (0, 0, SHADE_BOTTOM + SHADE_HEIGHT * 0.45))
