"""Compact soundbar: a low black bar with rounded, tapered ends and a perforated front.

Stands on furniture in front of a TV. Origin: under the middle of the bar. The front faces -Y.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import bevelled_box, lathe, new_empty

MODEL = "speaker_soundbar"
BLACK = "#17181a"
GRILLE = "#101113"
WIDTH = 0.56
DEPTH = 0.095
HEIGHT = 0.071


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)

    body = bmesh.new()
    # The middle is a box; each end is half of a flattened round cap, which gives the tapered outline.
    middle = WIDTH - DEPTH * 1.5
    bevelled_box(body, (middle, DEPTH, HEIGHT), (0, 0, HEIGHT / 2), bevel=0.012)
    for side in (-1, 1):
        existing = len(body.verts)
        lathe(body, [(0.0, 0.0), (DEPTH * 0.42, 0.0), (DEPTH * 0.5, HEIGHT * 0.18), (DEPTH * 0.5, HEIGHT * 0.82), (DEPTH * 0.42, HEIGHT), (0.0, HEIGHT)], segments=20)
        body.verts.ensure_lookup_table()
        for vertex in body.verts[existing:]:  # stretch the round cap along the bar and move it to its end
            vertex.co.x = vertex.co.x * 1.5 + side * middle / 2
    add_part(root, MODEL, "body", body, materials.get("lacquer", BLACK))

    grille = bmesh.new()  # the perforated front, a shade darker
    bevelled_box(grille, (middle * 0.98, 0.004, HEIGHT * 0.62), (0, -DEPTH / 2 - 0.001, HEIGHT * 0.47), bevel=0.001)
    add_part(root, MODEL, "grille", grille, materials.get("fabric_grey", GRILLE))
