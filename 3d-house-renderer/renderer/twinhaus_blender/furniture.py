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
    "armchair": "fabric_grey",
    "shelf_open": "metal_dark",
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

    # Corner sofa: options.chaise = "left" or "right" (seen from the front) adds a lounge part
    # that extends forwards by options.chaiseDepth meters.
    chaise = options.get("chaise")
    if chaise in ("left", "right"):
        extra = float(options.get("chaiseDepth", 0.75))
        side = -1 if chaise == "left" else 1
        x = side * (inner / 2 - cushion_width / 2 - gap)
        y = -depth / 2 - extra / 2
        bevelled_box(bm, (cushion_width + arm, extra, base_top - foot), (x + side * arm / 2, y, (base_top + foot) / 2), bevel=0.02)
        bevelled_box(bm, (cushion_width, extra, seat_top - base_top), (x, y, (seat_top + base_top) / 2), bevel=soft)
    return finish_bmesh(bm, f"furniture_{item['id']}")


def build_bed(item: dict) -> bpy.types.Mesh:
    """Bed with the headboard at the back (+Y). Size is the outer footprint and the headboard height."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    frame_top = float(options.get("frameHeight", 0.3))
    mattress_top = float(options.get("mattressHeight", 0.52))
    head = 0.08
    bm = bmesh.new()
    bevelled_box(bm, (width, depth, frame_top - 0.06), (0, 0, (frame_top + 0.06) / 2), bevel=0.02)
    bevelled_box(bm, (width - 0.06, depth - head - 0.04, mattress_top - frame_top), (0, -head / 2, (mattress_top + frame_top) / 2), bevel=0.05)
    bevelled_box(bm, (width, head, height), (0, depth / 2 - head / 2, height / 2), bevel=0.03)
    pillows = 2 if width > 1.2 else 1
    pillow_width = (width - 0.2) / pillows - 0.06
    for index in range(pillows):
        x = -width / 2 + 0.1 + pillow_width / 2 + 0.03 + index * (pillow_width + 0.06)
        bevelled_box(bm, (pillow_width, 0.42, 0.12), (x, depth / 2 - head - 0.3, mattress_top + 0.05), bevel=0.05)
    return finish_bmesh(bm, f"furniture_{item['id']}")


def build_armchair(item: dict) -> bpy.types.Mesh:
    """Lounge chair on a small base: seat, back, low arms."""
    width, depth, height = item["size"]
    arm = min(0.1, width * 0.14)
    seat_top = min(0.42, height * 0.5)
    bm = bmesh.new()
    bevelled_box(bm, (width * 0.5, depth * 0.5, 0.04), (0, 0, 0.02), bevel=0.01)
    bevelled_box(bm, (0.08, 0.08, seat_top - 0.2), (0, 0, (seat_top - 0.16) / 2 + 0.02), bevel=0.01)
    bevelled_box(bm, (width - 2 * arm, depth * 0.8, 0.16), (0, -depth * 0.08, seat_top - 0.08), bevel=0.04)
    bevelled_box(bm, (width - 2 * arm, 0.16, height - seat_top + 0.1), (0, depth / 2 - 0.1, (height + seat_top - 0.1) / 2), bevel=0.04)
    for side in (-1, 1):
        bevelled_box(bm, (arm, depth * 0.78, 0.26), (side * (width - arm) / 2, -depth * 0.05, seat_top + 0.03), bevel=0.03)
    return finish_bmesh(bm, f"furniture_{item['id']}")


def build_shelf_open(item: dict) -> bpy.types.Mesh:
    """Open shelving unit: slim posts and boards. options.shelves sets the number of boards."""
    width, depth, height = item["size"]
    boards = int(item.get("options", {}).get("shelves", 4))
    post = 0.025
    bm = bmesh.new()
    for sx in (-1, 1):
        for sy in (-1, 1):
            bevelled_box(bm, (post, post, height), (sx * (width - post) / 2, sy * (depth - post) / 2, height / 2))
    for index in range(boards):
        z = 0.06 + index * (height - 0.08) / max(1, boards - 1)
        bevelled_box(bm, (width, depth, 0.02), (0, 0, z))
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
    "bed": build_bed,
    "armchair": build_armchair,
    "shelf_open": build_shelf_open,
    "dining_table": build_dining_table,
}


def build_furniture(item: dict) -> tuple[bpy.types.Mesh, str]:
    """Return (mesh, default material name). Unknown types fall back to a plain box."""
    builder = BUILDERS.get(item["type"], build_box)
    if item["type"] not in BUILDERS:
        print(f"[twinhaus] no builder for furniture type '{item['type']}', using a box")
    return builder(item), item.get("material") or DEFAULT_MATERIAL.get(item["type"], "white_matte")
