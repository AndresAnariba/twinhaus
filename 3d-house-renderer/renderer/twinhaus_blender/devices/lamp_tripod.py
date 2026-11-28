"""Tripod floor lamp: three slim legs and a large dome reflector that looks to the front (-Y).

Painted metal in one pastel color, the leg tips copper-colored. The bulb sits deep inside the
reflector. Its light is baked from the mouth of the reflector (`light_source`): a wide, soft
beam to the front and down to the floor, while the dome shades everything behind it.
Stands on the floor: origin under the middle of the tripod.
"""

from __future__ import annotations

import math

import bmesh
from mathutils import Matrix, Vector

from twinhaus_blender.devices._parts import add_glow, add_light_source, add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import cylinder, lathe, new_empty, sphere, tube

MODEL = "lamp_tripod"
PAINT = "#9bd0be"  # pastel mint
TIP = "#b47a4c"  # copper
HUB_HEIGHT = 1.10
FOOT_RADIUS = 0.36
PIVOT_HEIGHT = 1.29
TIP_LENGTH = 0.14
MOUTH_RADIUS = 0.2
DOME_DEPTH = 0.3
TILT = math.radians(12)  # the reflector looks slightly down


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)
    paint = materials.get("lacquer", PAINT)

    stand = bmesh.new()
    tips = bmesh.new()
    for index in range(3):
        angle = math.radians(90 + 120 * index)  # one leg to the back, two to the front
        foot = Vector((FOOT_RADIUS * math.cos(angle), FOOT_RADIUS * math.sin(angle), 0.0))
        top = Vector((0.022 * math.cos(angle), 0.022 * math.sin(angle), HUB_HEIGHT))
        knee = foot.lerp(top, TIP_LENGTH / HUB_HEIGHT)
        tube(stand, knee, top, 0.008)
        tube(tips, foot, knee, 0.0065, 0.008)
    cylinder(stand, 0.03, 0.026, 0.07, (0, 0, HUB_HEIGHT - 0.03), segments=16)
    tube(stand, (0, 0, HUB_HEIGHT + 0.04), (0, 0, PIVOT_HEIGHT), 0.011)
    add_part(root, MODEL, "stand", stand, paint)
    add_part(root, MODEL, "tips", tips, materials.get("lacquer", TIP))

    # The reflector is built looking up, then turned to the front and tilted down.
    # A rotation around X by 90 degrees + tilt turns +Z into (0, -cos tilt, -sin tilt).
    aim = Matrix.Translation(Vector((0, 0.06, PIVOT_HEIGHT + 0.03))) @ Matrix.Rotation(math.pi / 2 + TILT, 4, "X")

    dome = bmesh.new()
    lathe(dome, [(0.0, 0.0), (0.05, 0.004), (0.1, 0.045), (0.15, 0.115), (0.185, 0.2), (MOUTH_RADIUS, DOME_DEPTH)], segments=32)
    cylinder(dome, 0.042, 0.038, 0.075, (0, 0, -0.065), segments=16)  # the lamp holder at the back
    dome.transform(aim)
    add_part(root, MODEL, "reflector", dome, paint)

    bulb = bmesh.new()
    sphere(bulb, 0.05, (0, 0, 0.13))
    bulb.transform(aim)
    add_part(root, MODEL, "emitter", bulb, materials.emitter(color="#f4f0e6"))
    add_glow(root, tuple(aim @ Vector((0, 0, DOME_DEPTH * 0.8))))  # seen in the mouth of the reflector
    add_light_source(root, tuple(aim @ Vector((0, 0, DOME_DEPTH * 0.92))))
