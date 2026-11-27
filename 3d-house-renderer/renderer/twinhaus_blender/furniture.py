"""Furniture builders: essentials only, simplified shapes (see the product vision).

Each builder receives the furniture entry from house.json and returns a mesh
built around the origin: footprint centered on (0, 0), standing on z = 0,
front facing -Y. The caller places and rotates it.

Add a builder: write a function `build_<type>(item) -> bpy.types.Mesh`, register
it in BUILDERS, document the type in 3d-house-renderer/README.md.
"""

from __future__ import annotations

import bmesh
import bpy

from twinhaus_blender.meshes import bevelled_box, finish_bmesh

DEFAULT_MATERIAL = {
    "sofa": "fabric_beige",
    "bed": "fabric_beige",
    "dining_table": "wood_oak",
    "kitchen_counter": "white_matte",
    "wardrobe": "white_matte",
    "box": "white_matte",
}


def build_box(item: dict) -> bpy.types.Mesh:
    """Generic block: any furniture without a dedicated builder yet."""
    width, depth, height = item["size"]
    bm = bmesh.new()
    bevelled_box(bm, (width, depth, height), (0, 0, height / 2), bevel=0.015)
    return finish_bmesh(bm, f"furniture_{item['id']}")


def build_sofa(item: dict) -> bpy.types.Mesh:
    width, depth, height = item["size"]
    options = item.get("options", {})
    arm = min(0.18, width * 0.1)
    back = min(0.24, depth * 0.28)
    foot = 0.05
    base_top = height * 0.36
    seat_top = height * 0.56
    arm_top = height * 0.74
    inner = width - 2 * arm
    cushions = int(options.get("cushions", max(1, round(inner / 0.85))))
    gap = 0.02
    soft = 0.035

    bm = bmesh.new()
    bevelled_box(bm, (inner, depth, base_top - foot), (0, 0, (base_top + foot) / 2), bevel=0.02)
    for side in (-1, 1):
        bevelled_box(bm, (arm, depth, arm_top - foot), (side * (width - arm) / 2, 0, (arm_top + foot) / 2), bevel=soft)
    bevelled_box(bm, (inner, back, height - foot), (0, (depth - back) / 2, (height + foot) / 2), bevel=soft)

    cushion_width = (inner - gap * (cushions + 1)) / cushions
    seat_depth = depth - back - gap
    for index in range(cushions):
        x = -inner / 2 + gap + cushion_width / 2 + index * (cushion_width + gap)
        bevelled_box(bm, (cushion_width, seat_depth, seat_top - base_top), (x, -back / 2 - gap / 2, (seat_top + base_top) / 2), bevel=soft)
        bevelled_box(bm, (cushion_width, 0.15, height * 0.9 - seat_top), (x, (depth / 2) - back - 0.075, (height * 0.9 + seat_top) / 2), bevel=soft)
    return finish_bmesh(bm, f"furniture_{item['id']}")


def build_dining_table(item: dict) -> bpy.types.Mesh:
    width, depth, height = item["size"]
    top = 0.04
    leg = 0.06
    inset = 0.08
    bm = bmesh.new()
    bevelled_box(bm, (width, depth, top), (0, 0, height - top / 2), bevel=0.008)
    for sx in (-1, 1):
        for sy in (-1, 1):
            bevelled_box(bm, (leg, leg, height - top), (sx * (width / 2 - inset), sy * (depth / 2 - inset), (height - top) / 2), bevel=0.006)
    return finish_bmesh(bm, f"furniture_{item['id']}")


BUILDERS = {
    "box": build_box,
    "sofa": build_sofa,
    "dining_table": build_dining_table,
}


def build_furniture(item: dict) -> tuple[bpy.types.Mesh, str]:
    """Return (mesh, default material name). Unknown types fall back to a plain box."""
    builder = BUILDERS.get(item["type"], build_box)
    if item["type"] not in BUILDERS:
        print(f"[twinhaus] no builder for furniture type '{item['type']}', using a box")
    return builder(item), item.get("material") or DEFAULT_MATERIAL.get(item["type"], "white_matte")
