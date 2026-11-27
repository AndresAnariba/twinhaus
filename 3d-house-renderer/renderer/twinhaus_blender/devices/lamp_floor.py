"""Generic floor lamp: round base, slim pole, fabric drum shade. Used by the test house."""

from __future__ import annotations

import bmesh

from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import assign_material, cylinder, finish_bmesh, new_empty, new_object

MODEL = "lamp_floor"
HEIGHT = 1.55
SHADE_HEIGHT = 0.26


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    body = bmesh.new()
    cylinder(body, 0.15, 0.14, 0.025, (0, 0, 0), segments=32)
    cylinder(body, 0.012, 0.012, HEIGHT - SHADE_HEIGHT * 0.5, (0, 0, 0.025), segments=12)
    body_obj = new_object("body", finish_bmesh(body, f"{MODEL}_body"))
    body_obj.parent = root
    assign_material(body_obj, materials.get("metal_dark"))

    shade = bmesh.new()
    cylinder(shade, 0.19, 0.15, SHADE_HEIGHT, (0, 0, HEIGHT - SHADE_HEIGHT), segments=32)
    shade_obj = new_object("emitter", finish_bmesh(shade, f"{MODEL}_emitter"))
    shade_obj.parent = root
    assign_material(shade_obj, materials.emitter())
