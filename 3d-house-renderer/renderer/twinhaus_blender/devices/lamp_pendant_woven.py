"""Pendant with a wide lantern shade woven of jute cord: narrow at the top, widening in a
straight line to its widest ring in the lower third, then closing a little towards the open
bottom. Darker cords run around it and down its sides. Black ceiling cup and cord.

The shade glows; the darker cords stay visible against it. Hangs from the ceiling: the origin
is the point on the ceiling, the lamp extends below z = 0. Place it with z = ceiling height.
"""

from __future__ import annotations

import math

import bmesh

from twinhaus_blender.devices._parts import add_glow, add_part, ring
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import lathe, new_empty, tube

MODEL = "lamp_pendant_woven"
JUTE = "#c8b99d"  # grey-beige jute: pale when off, so the lit shade reads as lit
CORD = "#8f7b5e"
DROP = 0.48  # ceiling to the top of the shade
TOP = (0.075, 0.0)  # radius, depth below the top of the shade
WIDEST = (0.29, 0.21)
BOTTOM = (0.225, 0.32)
STRAND = 0.004  # how far the woven cords stand out
RIBS = 16


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    hanger = bmesh.new()
    lathe(hanger, [(0.05, 0.0), (0.05, -0.03), (0.015, -0.03)], segments=24)
    tube(hanger, (0, 0, -0.03), (0, 0, -DROP), 0.004, segments=6)
    add_part(root, MODEL, "hanger", hanger, materials.get("metal_dark"))

    profile = [(radius, -DROP - depth) for radius, depth in (TOP, WIDEST, BOTTOM)]
    shade = bmesh.new()
    lathe(shade, profile, segments=48, ripple=STRAND)
    add_part(root, MODEL, "emitter", shade, materials.emitter(color=JUTE))

    # The darker cords of the weave: around the shade and down its sides.
    cords = bmesh.new()
    for radius, z in profile:
        ring(cords, radius + 0.002, z, thickness=0.006)
    for share in (1 / 3, 2 / 3):  # two more rings on the long upper slope
        ring(cords, TOP[0] + (WIDEST[0] - TOP[0]) * share + 0.002, -DROP - WIDEST[1] * share, thickness=0.004)
    for index in range(RIBS):
        angle = 2 * math.pi * index / RIBS
        points = [((radius + 0.003) * math.cos(angle), (radius + 0.003) * math.sin(angle), z) for radius, z in profile]
        tube(cords, points[0], points[1], 0.0035, segments=5)
        tube(cords, points[1], points[2], 0.0035, segments=5)
    add_part(root, MODEL, "cords", cords, materials.get("white_matte", CORD))

    add_glow(root, (0, 0, -DROP - BOTTOM[1] + 0.05))
