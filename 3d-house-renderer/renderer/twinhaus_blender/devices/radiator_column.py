"""Long, low column radiator under a window, with a stone shelf on top and a smart thermostat head.

A row of slim upright columns between two header pipes, painted cream, standing on short
feet. The stone slab on top is the shelf people put plants on. The round thermostat head
with its small display sits at the +X end.
Origin: on the floor, at the wall face. The radiator extends towards -Y (into the room).
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import bevelled_box, new_empty, tube

MODEL = "radiator_column"
PAINT = "#e2d3b3"  # cream, not white
STONE = "#c8bfae"  # grey-beige stone
LENGTH = 2.0
HEIGHT = 0.47  # of the columns
CLEARANCE = 0.07
DEPTH = 0.15
WALL_GAP = 0.04
COLUMN_PITCH = 0.058
SHELF = (2.12, 0.27, 0.036)
HEAD_RADIUS = 0.027
HEAD_LENGTH = 0.085


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)
    center_y = -(WALL_GAP + DEPTH / 2)
    top = CLEARANCE + HEIGHT

    body = bmesh.new()
    columns = round(LENGTH / COLUMN_PITCH)
    pitch = LENGTH / columns
    for index in range(columns):
        x = -LENGTH / 2 + pitch * (index + 0.5)
        bevelled_box(body, (pitch * 0.62, DEPTH, HEIGHT), (x, center_y, CLEARANCE + HEIGHT / 2), bevel=0.012)
    for z in (CLEARANCE + 0.035, top - 0.035):  # the header pipes that join the columns
        tube(body, (-LENGTH / 2, center_y, z), (LENGTH / 2, center_y, z), 0.024, segments=10)
    for x in (-LENGTH * 0.38, LENGTH * 0.38):  # feet
        bevelled_box(body, (0.03, DEPTH * 0.7, CLEARANCE), (x, center_y, CLEARANCE / 2))
    add_part(root, MODEL, "body", body, materials.get("lacquer", PAINT))

    shelf = bmesh.new()
    width, depth, thickness = SHELF
    bevelled_box(shelf, (width, depth, thickness), (0, -depth / 2, top + 0.012 + thickness / 2), bevel=0.006)
    add_part(root, MODEL, "shelf", shelf, materials.get("stone_marble", STONE))

    valve_z = CLEARANCE + 0.035
    head_x = LENGTH / 2 + 0.03
    fittings = bmesh.new()
    tube(fittings, (LENGTH / 2, center_y, valve_z), (head_x, center_y, valve_z), 0.012)
    add_part(root, MODEL, "valve", fittings, materials.get("chrome"))

    head = bmesh.new()
    tube(head, (head_x, center_y, valve_z), (head_x + HEAD_LENGTH, center_y, valve_z), HEAD_RADIUS, segments=20)
    add_part(root, MODEL, "thermostat", head, materials.get("lacquer"))

    display = bmesh.new()
    bevelled_box(display, (HEAD_LENGTH * 0.5, 0.026, 0.004), (head_x + HEAD_LENGTH * 0.5, center_y, valve_z + HEAD_RADIUS - 0.001))
    add_part(root, MODEL, "display", display, materials.get("screen"))
