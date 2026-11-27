"""Rise-and-fall pendant: white ceiling cup, coiled cord, a small white dome and a wide clear
glass disc with the bulb below it.

Hangs from the ceiling: the origin is the point on the ceiling, the lamp extends below z = 0.
Place it with z = ceiling height.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import cylinder, lathe, new_empty, sphere, tube

MODEL = "lamp_pendant_disc"
DROP = 0.8  # ceiling to the top of the lamp head
DISC_RADIUS = 0.26
COIL_PITCH = 0.022


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)
    white = materials.get("lacquer")

    body = bmesh.new()
    lathe(body, [(0.05, 0.0), (0.05, -0.035), (0.03, -0.06), (0.012, -0.06)], segments=24)
    # The coiled cord: a rod whose radius goes in and out with every turn.
    coil = []
    z = -0.06
    while z > -DROP:
        coil += [(0.008, z), (0.014, z - COIL_PITCH / 2)]
        z -= COIL_PITCH
    lathe(body, coil + [(0.008, -DROP)], segments=10)
    lathe(body, [(0.014, -DROP), (0.05, -DROP - 0.015), (0.078, -DROP - 0.05), (0.08, -DROP - 0.09)], segments=24)
    # Bulb holder below the glass: a ring carried by three thin struts.
    holder = -DROP - 0.1
    lathe(body, [(0.058, holder - 0.045), (0.066, holder - 0.045), (0.066, holder - 0.055), (0.058, holder - 0.055), (0.058, holder - 0.045)], segments=24)
    for x, y in ((0.062, 0.0), (-0.031, 0.0537), (-0.031, -0.0537)):
        tube(body, (x, y, holder), (x, y, holder - 0.05), 0.003, segments=6)
    add_part(root, MODEL, "body", body, white)

    disc = bmesh.new()
    cylinder(disc, DISC_RADIUS, DISC_RADIUS, 0.008, (0, 0, -DROP - 0.1), segments=40)
    add_part(root, MODEL, "disc", disc, materials.get("glass"))

    bulb = bmesh.new()
    sphere(bulb, 0.045, (0, 0, holder - 0.035), scale=(1.0, 1.0, 0.9))
    add_part(root, MODEL, "emitter", bulb, materials.emitter(color="#f4f0e6"))
