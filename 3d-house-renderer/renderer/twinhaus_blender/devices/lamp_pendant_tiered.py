"""Pendant with a two-tier woven bamboo shade: a wide drum with a rounded shoulder and a
narrower drum below it. Darker bamboo strips run around both drums and down their sides.
Black domed ceiling cup and cord.

The shade glows; the darker strips stay visible against it. Hangs from the ceiling: the
origin is the point on the ceiling, the lamp extends below z = 0. Place it with z = ceiling height.
"""

from __future__ import annotations

import math

import bmesh

from twinhaus_blender.devices._parts import add_glow, add_part, ring
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import lathe, new_empty, tube

MODEL = "lamp_pendant_tiered"
BAMBOO = "#cfab78"  # natural bamboo, honey-colored: paler than its glow, so switched off it does not look lit
STRIP = "#a07f54"
DROP = 0.27  # ceiling to the top of the shade
WEAVE = 0.004  # how far the strips stand out
RIBS = 18
# (radius, depth below the top of the shade): the upper drum, the step, the lower drum
UPPER = [(0.075, 0.0), (0.16, 0.015), (0.225, 0.05), (0.245, 0.1), (0.25, 0.18), (0.245, 0.26), (0.225, 0.285)]
LOWER = [(0.175, 0.295), (0.17, 0.33), (0.168, 0.41), (0.155, 0.435)]


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    hanger = bmesh.new()
    lathe(hanger, [(0.065, 0.0), (0.065, -0.02), (0.045, -0.055), (0.012, -0.075)], segments=24)
    tube(hanger, (0, 0, -0.075), (0, 0, -DROP), 0.004, segments=6)
    add_part(root, MODEL, "hanger", hanger, materials.get("metal_dark"))

    profile = [(radius, -DROP - depth) for radius, depth in [*UPPER, *LOWER]]
    shade = bmesh.new()
    lathe(shade, profile, segments=48, ripple=WEAVE)
    add_part(root, MODEL, "emitter", shade, materials.emitter(color=BAMBOO))

    # The darker strips of the weave. They are a part of their own, so they stay dark when the shade glows.
    strips = bmesh.new()
    for radius, depth in (UPPER[0], UPPER[3], UPPER[4], UPPER[5], UPPER[6], LOWER[1], LOWER[3]):
        ring(strips, radius + 0.002, -DROP - depth, thickness=0.004)
    for drum in (UPPER[2:], LOWER):
        for index in range(RIBS):
            angle = 2 * math.pi * (index + 0.5) / RIBS
            points = [((radius + 0.003) * math.cos(angle), (radius + 0.003) * math.sin(angle), -DROP - depth) for radius, depth in drum]
            for start, end in zip(points, points[1:]):
                tube(strips, start, end, 0.003, segments=5)
    add_part(root, MODEL, "strips", strips, materials.get("white_matte", STRIP))

    add_glow(root, (0, 0, -DROP - LOWER[-1][1] + 0.04))
