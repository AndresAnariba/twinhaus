"""Generic wall-mounted panel radiator with a thermostat head. Placeholder used by the test house.

Real radiators are modelled after the owner's photos as their own models.
Origin: on the floor, at the wall face. The radiator hangs 12 cm above the floor
and extends towards -Y (into the room).
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import assign_material, bevelled_box, cylinder, finish_bmesh, new_empty, new_object

MODEL = "radiator_panel"
WIDTH = 1.0
HEIGHT = 0.6
DEPTH = 0.07
CLEARANCE = 0.12
WALL_GAP = 0.03
FINS = 12


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)
    center_y = -(WALL_GAP + DEPTH / 2)

    panel = bmesh.new()
    bevelled_box(panel, (WIDTH, DEPTH, HEIGHT), (0, center_y, CLEARANCE + HEIGHT / 2), bevel=0.012)
    fin_width = WIDTH / (FINS * 2 + 1)
    for index in range(FINS):  # shallow vertical ribs on the front
        x = -WIDTH / 2 + fin_width * (1.5 + index * 2)
        bevelled_box(panel, (fin_width, 0.012, HEIGHT * 0.86), (x, center_y - DEPTH / 2 - 0.004, CLEARANCE + HEIGHT / 2), bevel=0.004)
    panel_obj = new_object("body", finish_bmesh(panel, f"{MODEL}_body"))
    panel_obj.parent = root
    assign_material(panel_obj, materials.get("white_matte"))

    head = bmesh.new()  # thermostat head on the right side, pointing sideways
    bevelled_box(head, (0.085, 0.052, 0.052), (WIDTH / 2 + 0.05, center_y, CLEARANCE + HEIGHT - 0.07), bevel=0.018)
    cylinder(head, 0.012, 0.012, 0.03, (WIDTH / 2 + 0.005, center_y, CLEARANCE + HEIGHT - 0.085), segments=10)
    head_obj = new_object("thermostat", finish_bmesh(head, f"{MODEL}_thermostat"))
    head_obj.parent = root
    assign_material(head_obj, materials.get("metal_brushed"))
