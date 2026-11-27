"""Ceiling spot bar: a round ceiling mount, a zigzag bar along X and five small adjustable
spots that look in different directions. Brushed metal.

The five lenses glow together and count as one light in the middle of the bar. Mounted on
the ceiling: the origin is the point on the ceiling, the lamp extends below z = 0. Place it
with z = ceiling height.
"""

from __future__ import annotations

import bmesh
from mathutils import Vector

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import cylinder, new_empty, sphere, tube

MODEL = "lamp_spot_bar"
BAR_Z = -0.055
# Joints of the zigzag bar (x, y), and where each spot looks (x, y; it always looks down as well).
JOINTS = [(-0.62, 0.07), (-0.31, -0.05), (0.0, 0.0), (0.31, 0.05), (0.62, -0.07)]
AIMS = [(-0.35, 0.25), (0.2, -0.4), (0.0, 0.35), (-0.25, -0.3), (0.4, 0.2)]
SPOT_LENGTH = 0.085


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    body = bmesh.new()
    lenses = bmesh.new()
    cylinder(body, 0.06, 0.06, 0.03, (0, 0, -0.03), segments=24)
    tube(body, (0, 0, -0.03), (0, 0, BAR_Z), 0.01)
    for (x0, y0), (x1, y1) in zip(JOINTS, JOINTS[1:]):
        tube(body, (x0, y0, BAR_Z), (x1, y1, BAR_Z), 0.008, segments=6)
    for (x, y), (aim_x, aim_y) in zip(JOINTS, AIMS):
        joint = Vector((x, y, BAR_Z - 0.012))
        direction = Vector((aim_x, aim_y, -1.0)).normalized()
        mouth = joint + direction * SPOT_LENGTH
        sphere(body, 0.014, joint, segments=10, rings=6)
        tube(body, joint, mouth, 0.02, 0.04, segments=16)
        tube(lenses, mouth - direction * 0.002, mouth + direction * 0.004, 0.034, segments=16)
    add_part(root, MODEL, "body", body, materials.get("metal_brushed"))
    add_part(root, MODEL, "emitter", lenses, materials.emitter(color="#f4f0e6"))
