"""Upright smart speaker: a black, slightly oval cylinder with a fabric-like wrap and a flat top.

Stands on a shelf or sideboard. Origin: under the middle of the speaker. The front faces -Y.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import cylinder, lathe, new_empty

MODEL = "speaker_cylinder"
BLACK = "#565a61"  # the touch panel: a lighter cap, so the dark speaker shows on a dark shelf
WRAP = "#2b2e33"  # charcoal, a shade lighter than a black shelf
WIDTH = 0.12
DEPTH = 0.13
HEIGHT = 0.1825


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)
    radius = WIDTH / 2
    stretch = DEPTH / WIDTH  # the footprint is a little deeper than wide

    body = bmesh.new()
    lathe(
        body,
        [(0.0, 0.0), (radius * 0.92, 0.0), (radius, 0.008), (radius, HEIGHT - 0.01), (radius * 0.95, HEIGHT - 0.002), (0.0, HEIGHT - 0.002)],
        segments=28,
    )
    for vertex in body.verts:
        vertex.co.y *= stretch
    add_part(root, MODEL, "body", body, materials.get("fabric_grey", WRAP))

    top = bmesh.new()  # the smooth touch panel on top
    cylinder(top, radius * 0.86, radius * 0.86, 0.003, (0, 0, HEIGHT - 0.002), segments=28)
    for vertex in top.verts:
        vertex.co.y *= stretch
    add_part(root, MODEL, "top", top, materials.get("lacquer", BLACK))
