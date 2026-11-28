"""Ceiling spot bar: a round ceiling mount, a zigzag rail along X and five adjustable spot
heads that look in different directions. Brushed metal, each head with a bulb in its mouth.

The five bulbs glow together and count as one light in the middle of the bar. Mounted on
the ceiling: the origin is the point on the ceiling, the lamp extends below z = 0. Place it
with z = ceiling height.
"""

from __future__ import annotations

import bmesh
from mathutils import Vector

from twinhaus_blender.devices._parts import add_glow, add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import cylinder, new_empty, sphere, tube

MODEL = "lamp_spot_bar"
BAR_Z = -0.06
# Joints of the zigzag rail (x, y), and where each head looks (x, y; it always looks down as well).
JOINTS = [(-0.62, 0.07), (-0.31, -0.05), (0.0, 0.0), (0.31, 0.05), (0.62, -0.07)]
AIMS = [(-0.45, 0.3), (0.25, -0.5), (0.0, 0.45), (-0.3, -0.4), (0.5, 0.25)]
HEAD_LENGTH = 0.11
HEAD_RADIUS = (0.03, 0.056)  # at the joint, at the mouth
BULB_RADIUS = 0.036


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    body = bmesh.new()
    bulbs = bmesh.new()
    cylinder(body, 0.07, 0.07, 0.03, (0, 0, -0.03), segments=24)
    tube(body, (0, 0, -0.03), (0, 0, BAR_Z), 0.012)
    for (x0, y0), (x1, y1) in zip(JOINTS, JOINTS[1:]):
        tube(body, (x0, y0, BAR_Z), (x1, y1, BAR_Z), 0.012, segments=6)
    for index, ((x, y), (aim_x, aim_y)) in enumerate(zip(JOINTS, AIMS)):
        joint = Vector((x, y, BAR_Z - 0.016))
        direction = Vector((aim_x, aim_y, -1.0)).normalized()
        mouth = joint + direction * HEAD_LENGTH
        sphere(body, 0.02, joint, segments=10, rings=6)
        tube(body, joint, mouth, HEAD_RADIUS[0], HEAD_RADIUS[1], segments=16)
        sphere(bulbs, BULB_RADIUS, mouth - direction * 0.006, segments=12, rings=8)
        add_glow(root, tuple(mouth + direction * 0.02), index)
    add_part(root, MODEL, "body", body, materials.get("metal_brushed"))
    add_part(root, MODEL, "emitter", bulbs, materials.emitter(color="#f4f0e6"))
