"""Wall-mounted panel radiators with a smart thermostat head, in three sizes.

White steel panel with shallow vertical flutes, a grille on top, a valve at the lower corner
and a round thermostat head with a small display: the smart part of the radiator.
Origin: on the floor, at the wall face. The radiator hangs above the floor and extends
towards -Y (into the room). The thermostat sits at the +X end.

Models: `radiator_panel` (1.0 x 0.6 m, also used by the test house), `radiator_panel_wide`
(1.4 x 0.5 m) and `radiator_panel_compact` (0.6 x 0.6 m).
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import bevelled_box, new_empty, tube

DEPTH = 0.075
CLEARANCE = 0.12
WALL_GAP = 0.035
FLUTE_PITCH = 0.04
HEAD_RADIUS = 0.027
HEAD_LENGTH = 0.085


def build_panel(model: str, width: float, height: float, materials: MaterialLibrary) -> None:
    root = new_empty(model)
    center_y = -(WALL_GAP + DEPTH / 2)
    front = center_y - DEPTH / 2
    top = CLEARANCE + height

    panel = bmesh.new()
    bevelled_box(panel, (width, DEPTH, height), (0, center_y, CLEARANCE + height / 2), bevel=0.012)
    flutes = max(4, round(width / FLUTE_PITCH))
    pitch = width / flutes
    for index in range(flutes):  # shallow vertical flutes on the front
        x = -width / 2 + pitch * (index + 0.5)
        bevelled_box(panel, (pitch * 0.55, 0.01, height * 0.84), (x, front - 0.003, CLEARANCE + height / 2), bevel=0.003)
    for x in (-width * 0.36, width * 0.36):  # the brackets that hold it on the wall
        bevelled_box(panel, (0.03, WALL_GAP, 0.05), (x, -WALL_GAP / 2, CLEARANCE + height * 0.75))
    add_part(root, model, "body", panel, materials.get("lacquer"))

    grille = bmesh.new()  # the air outlet on top
    bevelled_box(grille, (width * 0.96, DEPTH * 0.72, 0.006), (0, center_y, top + 0.001))
    add_part(root, model, "grille", grille, materials.get("lacquer", "#c9c7c2"))

    # Valve and thermostat head at the lower +X corner, the head pointing sideways.
    valve_z = CLEARANCE + 0.07
    head_x = width / 2 + 0.03
    fittings = bmesh.new()
    tube(fittings, (width / 2 - 0.01, center_y, valve_z), (head_x, center_y, valve_z), 0.012)
    tube(fittings, (width / 2 + 0.012, center_y, valve_z), (width / 2 + 0.012, center_y, 0.0), 0.008, segments=6)
    add_part(root, model, "valve", fittings, materials.get("chrome"))

    head = bmesh.new()
    tube(head, (head_x, center_y, valve_z), (head_x + HEAD_LENGTH, center_y, valve_z), HEAD_RADIUS, segments=20)
    add_part(root, model, "thermostat", head, materials.get("lacquer"))

    display = bmesh.new()  # the small display on top of the head
    bevelled_box(display, (HEAD_LENGTH * 0.5, 0.026, 0.004), (head_x + HEAD_LENGTH * 0.5, center_y, valve_z + HEAD_RADIUS - 0.001))
    add_part(root, model, "display", display, materials.get("screen"))


def build(materials: MaterialLibrary) -> None:
    build_panel("radiator_panel", 1.0, 0.6, materials)


def build_wide(materials: MaterialLibrary) -> None:
    build_panel("radiator_panel_wide", 1.4, 0.5, materials)


def build_compact(materials: MaterialLibrary) -> None:
    build_panel("radiator_panel_compact", 0.6, 0.6, materials)
