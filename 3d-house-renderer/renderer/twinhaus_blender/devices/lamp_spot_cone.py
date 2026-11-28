"""Small uplight for the floor: round base, short bent neck and an open cone shade that looks
up and to the front (-Y). All white.

The bulb sits in the cone, so the light goes up the wall and not down onto the floor. It is
baked from deep in the cone (`light_source`): a fan of light that widens upward.
Stands on the floor: origin under the middle of the base.
"""

from __future__ import annotations

import math

import bmesh
from mathutils import Matrix, Vector

from twinhaus_blender.devices._parts import add_glow, add_light_source, add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import lathe, new_empty, sphere, tube

MODEL = "lamp_spot_cone"
NECK_TOP = (0.0, -0.03, 0.17)
TILT = math.radians(25)  # the cone leans to the front


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)
    white = materials.get("lacquer")

    body = bmesh.new()
    lathe(body, [(0.065, 0.0), (0.065, 0.012), (0.05, 0.022), (0.0, 0.022)], segments=24)
    tube(body, (0, 0, 0.02), NECK_TOP, 0.007)
    add_part(root, MODEL, "body", body, white)

    # Built looking up, then leaned to the front: a rotation around X turns +Z towards -Y.
    aim = Matrix.Translation(Vector(NECK_TOP)) @ Matrix.Rotation(TILT, 4, "X")

    cone = bmesh.new()
    lathe(cone, [(0.0, -0.005), (0.028, 0.0), (0.036, 0.02), (0.08, 0.12)], segments=24)
    cone.transform(aim)
    add_part(root, MODEL, "shade", cone, white)

    bulb = bmesh.new()
    sphere(bulb, 0.03, (0, 0, 0.075), segments=12, rings=8)
    bulb.transform(aim)
    add_part(root, MODEL, "emitter", bulb, materials.emitter(color="#f4f0e6"))
    add_glow(root, tuple(aim @ Vector((0, 0, 0.11))))  # seen in the mouth of the cone
    add_light_source(root, tuple(aim @ Vector((0, 0, 0.04))))
