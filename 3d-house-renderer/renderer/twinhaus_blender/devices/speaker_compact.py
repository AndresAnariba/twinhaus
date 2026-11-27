"""Generic compact speaker: a rounded upright box with a darker grille. Placeholder used by the test house.

Real speakers are modelled after the owner's photos as their own models.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import assign_material, bevelled_box, finish_bmesh, new_empty, new_object

MODEL = "speaker_compact"
WIDTH = 0.12
DEPTH = 0.12
HEIGHT = 0.165


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    body = bmesh.new()
    bevelled_box(body, (WIDTH, DEPTH, HEIGHT), (0, 0, HEIGHT / 2), bevel=0.028)
    body_obj = new_object("body", finish_bmesh(body, f"{MODEL}_body"))
    body_obj.parent = root
    assign_material(body_obj, materials.get("white_matte"))

    grille = bmesh.new()
    bevelled_box(grille, (WIDTH * 1.012, DEPTH * 1.012, HEIGHT * 0.72), (0, 0, HEIGHT * 0.47), bevel=0.028)
    grille_obj = new_object("grille", finish_bmesh(grille, f"{MODEL}_grille"))
    grille_obj.parent = root
    assign_material(grille_obj, materials.get("fabric_grey"))
