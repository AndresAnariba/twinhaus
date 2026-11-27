"""Furniture builders: essentials only, simplified but detailed enough to be recognizable.

Each builder receives the furniture entry from house.json and a `Parts` collector, and adds
shapes around the origin: footprint centered on (0, 0), standing on z = 0, front facing -Y.
The caller places and rotates the result.

Every shape names its material:
    "main"            the entry's own `material` / `color`
    "wood_oak"        a palette material
    "#2a2826"         a plain color
    "metal_dark:#333" a palette material (for its roughness and metalness) in another color

Add a builder: write `build_<type>(item, parts)`, register it in BUILDERS and in
DEFAULT_MATERIAL, and list it in 3d-house-renderer/README.md.
"""

from __future__ import annotations

import math

import bmesh
import bpy
from mathutils import Matrix, Vector

from twinhaus_blender.meshes import bevelled_box, cylinder, finish_bmesh

DEFAULT_MATERIAL = {
    "sofa": "fabric_beige",
    "armchair": "fabric_grey",
    "bed": "fabric_beige",
    "dining_table": "wood_oak",
    "coffee_table": "white_matte",
    "desk": "wood_oak",
    "cabinet": "white_matte",
    "kitchen_counter": "white_matte",
    "shelf_open": "metal_dark",
    "bathtub": "white_matte",
    "vanity": "wood_dark",
    "tv": "metal_dark",
    "laptop": "metal_brushed",
    "plant": "plant_green",
    "rug": "fabric_beige",
    "box": "white_matte",
}


class Parts:
    """Collects shapes into one mesh and remembers which material each face uses."""

    def __init__(self) -> None:
        self.bm = bmesh.new()
        self.materials: list[str] = []

    def _slot(self, material: str) -> int:
        if material not in self.materials:
            self.materials.append(material)
        return self.materials.index(material)

    def _tag_new(self, before: set, material: str) -> None:
        slot = self._slot(material)
        for face in self.bm.faces:
            if face not in before:
                face.material_index = slot

    def box(self, material: str, size, center, bevel: float = 0.0, rotation_z: float = 0.0) -> None:
        before = set(self.bm.faces)
        bevelled_box(self.bm, size, center, bevel=bevel, rotation_z=rotation_z)
        self._tag_new(before, material)

    def blob(self, material: str, radii, center, tilt_x: float = 0.0, turn_z: float = 0.0) -> None:
        """An ellipsoid with radii (x, y, z), tilted around X and then turned around Z (radians)."""
        before = set(self.bm.faces)
        matrix = Matrix.Translation(Vector(center)) @ Matrix.Rotation(turn_z, 4, "Z") @ Matrix.Rotation(tilt_x, 4, "X") @ Matrix.Diagonal(Vector((*radii, 1.0)))
        bmesh.ops.create_icosphere(self.bm, subdivisions=2, radius=1.0, matrix=matrix)
        self._tag_new(before, material)

    def cyl(self, material: str, radius_bottom: float, radius_top: float, height: float, base_center, segments: int = 20) -> None:
        before = set(self.bm.faces)
        cylinder(self.bm, radius_bottom, radius_top, height, base_center, segments=segments)
        self._tag_new(before, material)


# --- seating --------------------------------------------------------------------

def build_sofa(item: dict, parts: Parts) -> None:
    """Sofa. options: cushions (count); chaise ("left" = towards -X, "right" = towards +X)
    adds a lounge part that extends forwards; chaiseDepth (meters)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    arm = min(0.18, width * 0.1)
    back = min(0.24, depth * 0.28)
    foot = 0.07
    base_top = height * 0.36
    seat_top = height * 0.56
    arm_top = height * 0.74
    inner = width - 2 * arm
    cushions = int(options.get("cushions", max(1, round(inner / 0.85))))
    gap = 0.02
    soft = 0.035

    parts.box("main", (inner, depth, base_top - foot), (0, 0, (base_top + foot) / 2), bevel=0.02)
    for side in (-1, 1):
        parts.box("main", (arm, depth, arm_top - foot), (side * (width - arm) / 2, 0, (arm_top + foot) / 2), bevel=soft)
    parts.box("main", (inner, back, height - foot), (0, (depth - back) / 2, (height + foot) / 2), bevel=soft)

    cushion_width = (inner - gap * (cushions + 1)) / cushions
    seat_depth = depth - back - gap
    for index in range(cushions):
        x = -inner / 2 + gap + cushion_width / 2 + index * (cushion_width + gap)
        parts.box("main", (cushion_width, seat_depth, seat_top - base_top), (x, -back / 2 - gap / 2, (seat_top + base_top) / 2), bevel=soft)
        parts.box("main", (cushion_width, 0.15, height * 0.9 - seat_top), (x, (depth / 2) - back - 0.075, (height * 0.9 + seat_top) / 2), bevel=soft)

    chaise = options.get("chaise")
    if chaise in ("left", "right"):
        extra = float(options.get("chaiseDepth", 0.75))
        side = -1 if chaise == "left" else 1
        x = side * (inner / 2 - cushion_width / 2 - gap)
        y = -depth / 2 - extra / 2
        parts.box("main", (cushion_width + arm, extra, base_top - foot), (x + side * arm / 2, y, (base_top + foot) / 2), bevel=0.02)
        parts.box("main", (cushion_width, extra, seat_top - base_top), (x, y, (seat_top + base_top) / 2), bevel=soft)
        parts.cyl("metal_dark", 0.02, 0.014, foot, (x + side * arm / 2, -depth / 2 - extra + 0.08, 0), segments=10)

    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.cyl("metal_dark", 0.02, 0.014, foot, (sx * (width / 2 - 0.09), sy * (depth / 2 - 0.09), 0), segments=10)


def build_armchair(item: dict, parts: Parts) -> None:
    """Lounge chair on a swivel base. options: base (material of the base, default brushed metal)."""
    width, depth, height = item["size"]
    base = item.get("options", {}).get("base", "metal_brushed")
    arm = min(0.1, width * 0.14)
    seat_top = min(0.42, height * 0.5)
    parts.cyl(base, width * 0.3, width * 0.3, 0.02, (0, 0, 0), segments=24)
    parts.cyl(base, 0.03, 0.03, seat_top - 0.2, (0, 0, 0.02), segments=12)
    parts.box("main", (width - 2 * arm, depth * 0.8, 0.16), (0, -depth * 0.08, seat_top - 0.08), bevel=0.04)
    parts.box("main", (width - 2 * arm, 0.16, height - seat_top + 0.1), (0, depth / 2 - 0.1, (height + seat_top - 0.1) / 2), bevel=0.04)
    parts.box("main", (width - 2 * arm - 0.1, 0.1, 0.16), (0, depth / 2 - 0.2, height - 0.12), bevel=0.04)
    for side in (-1, 1):
        parts.box("main", (arm, depth * 0.78, 0.26), (side * (width - arm) / 2, -depth * 0.05, seat_top + 0.03), bevel=0.03)


def build_bed(item: dict, parts: Parts) -> None:
    """Bed with the headboard at the back (+Y). Size = footprint and headboard height.
    options: blanket, pillows, mattress (materials); frameHeight; mattressHeight."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    frame_top = float(options.get("frameHeight", 0.3))
    mattress_top = float(options.get("mattressHeight", 0.52))
    blanket = options.get("blanket", "main")
    head = 0.08
    foot = 0.12
    parts.box("main", (width, depth, frame_top - foot), (0, 0, (frame_top + foot) / 2), bevel=0.02)
    parts.box("main", (width, head, height), (0, depth / 2 - head / 2, height / 2), bevel=0.03)
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.cyl("wood_oak", 0.03, 0.02, foot, (sx * (width / 2 - 0.08), sy * (depth / 2 - 0.1), 0), segments=10)
    parts.box(options.get("mattress", "#f4f2ec"), (width - 0.06, depth - head - 0.04, mattress_top - frame_top), (0, -head / 2, (mattress_top + frame_top) / 2), bevel=0.05)
    blanket_depth = (depth - head) * 0.68
    parts.box(blanket, (width + 0.04, blanket_depth, 0.07), (0, -depth / 2 + blanket_depth / 2 - 0.01, mattress_top + 0.02), bevel=0.03)
    parts.box(blanket, (width + 0.04, 0.22, 0.05), (0, -depth / 2 + blanket_depth + 0.06, mattress_top + 0.045), bevel=0.02)
    count = 2 if width > 1.2 else 1
    pillow_width = (width - 0.2) / count - 0.06
    for index in range(count):
        x = -width / 2 + 0.1 + pillow_width / 2 + 0.03 + index * (pillow_width + 0.06)
        parts.box(options.get("pillows", "#efe9df"), (pillow_width, 0.42, 0.13), (x, depth / 2 - head - 0.28, mattress_top + 0.055), bevel=0.055)


# --- tables ---------------------------------------------------------------------

def build_dining_table(item: dict, parts: Parts) -> None:
    """Four-legged table. options: legs (material, default same as the top)."""
    width, depth, height = item["size"]
    legs = item.get("options", {}).get("legs", "main")
    top, leg, inset = 0.04, 0.06, 0.08
    parts.box("main", (width, depth, top), (0, 0, height - top / 2), bevel=0.008)
    parts.box(legs, (width - 2 * inset, depth - 2 * inset, 0.07), (0, 0, height - top - 0.035))
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.box(legs, (leg, leg, height - top), (sx * (width / 2 - inset), sy * (depth / 2 - inset), (height - top) / 2), bevel=0.006)


def build_coffee_table(item: dict, parts: Parts) -> None:
    """Low table: a slab on a slim metal frame. options: frame (material)."""
    width, depth, height = item["size"]
    frame = item.get("options", {}).get("frame", "metal_brushed")
    top, bar = 0.035, 0.025
    parts.box("main", (width, depth, top), (0, 0, height - top / 2), bevel=0.006)
    for sx in (-1, 1):
        x = sx * (width / 2 - 0.1)
        parts.box(frame, (bar, depth - 0.12, bar), (x, 0, bar / 2))
        parts.box(frame, (bar, depth - 0.12, bar), (x, 0, height - top - bar / 2))
        for sy in (-1, 1):
            parts.box(frame, (bar, bar, height - top), (x, sy * (depth / 2 - 0.06 - bar / 2), (height - top) / 2))


def build_desk(item: dict, parts: Parts) -> None:
    """Desk on two T-shaped legs (the look of a height-adjustable desk). options: frame (material)."""
    width, depth, height = item["size"]
    frame = item.get("options", {}).get("frame", "white_matte")
    top = 0.03
    parts.box("main", (width, depth, top), (0, 0, height - top / 2), bevel=0.008)
    parts.box(frame, (width - 0.3, 0.06, 0.04), (0, 0, height - top - 0.02))
    for sx in (-1, 1):
        x = sx * (width / 2 - 0.15)
        parts.box(frame, (0.08, 0.06, height - top - 0.03), (x, 0, (height - top + 0.03) / 2))
        parts.box(frame, (0.08, depth * 0.85, 0.03), (x, 0, 0.015), bevel=0.006)


# --- storage --------------------------------------------------------------------

def _fronts(parts: Parts, options: dict, width: float, depth: float, z0: float, z1: float) -> None:
    """Door and drawer fronts with handles on the -Y face of a cabinet body between z0 and z1."""
    cols = int(options.get("cols", max(1, round(width / 0.55))))
    rows = int(options.get("rows", 1))
    handle = options.get("handle", "bar")
    handle_material = options.get("handleMaterial", "metal_brushed")
    front_material = options.get("front", "main")
    skip = {tuple(cell) for cell in options.get("open", [])}  # [col, row] cells left open (a shelf)
    dark = {tuple(cell) for cell in options.get("dark", [])}  # [col, row] cells with a black front (oven, glass)
    margin, gap, thick = 0.012, 0.008, 0.02
    cell_w = (width - 2 * margin - gap * (cols - 1)) / cols
    cell_h = (z1 - z0 - 2 * margin - gap * (rows - 1)) / rows
    y = -depth / 2 + thick / 2
    out = -depth / 2 - 0.012
    for col in range(cols):
        for row in range(rows):
            x = -width / 2 + margin + cell_w / 2 + col * (cell_w + gap)
            z = z0 + margin + cell_h / 2 + row * (cell_h + gap)
            if (col, row) in skip:
                parts.box("#2b2623", (cell_w, 0.006, cell_h), (x, -depth / 2 + thick + 0.003, z))
                continue
            parts.box("#1b1b1d" if (col, row) in dark else front_material, (cell_w, thick, cell_h), (x, y, z), bevel=0.003)
            if handle == "bar":
                parts.box(handle_material, (min(0.16, cell_w * 0.5), 0.014, 0.014), (x, out, z + cell_h / 2 - min(0.06, cell_h * 0.2)))
            elif handle == "knob":
                knobs = 2 if cell_w > 0.7 else 1
                for k in range(knobs):
                    parts.box(handle_material, (0.03, 0.022, 0.03), (x + (k - (knobs - 1) / 2) * cell_w * 0.5, out, z), bevel=0.008)
            elif handle == "long":
                side = 1 if col % 2 == 0 else -1  # handles of neighbouring doors meet
                parts.box(handle_material, (0.014, 0.014, cell_h * 0.42), (x + side * (cell_w / 2 - 0.035), out, z))


def build_cabinet(item: dict, parts: Parts) -> None:
    """Cabinet, sideboard, dresser or wardrobe with door or drawer fronts.

    options: cols, rows (grid of fronts); handle ("bar", "knob", "long", "none"); handleMaterial;
    front (material of the fronts); legs (leg height in meters, 0 = plinth); legMaterial;
    top (material of a top slab that overhangs slightly); crown (true = a wider cornice on top);
    open / dark (lists of [col, row] cells: an open shelf, or a black front such as an oven).
    """
    width, depth, height = item["size"]
    options = item.get("options", {})
    legs = float(options.get("legs", 0.0))
    top = options.get("top")
    slab = 0.03 if top else 0.0
    body_top = height - slab
    base = legs if legs > 0 else 0.07
    thick = 0.02
    parts.box("main", (width, depth - thick, body_top - base), (0, thick / 2, (body_top + base) / 2), bevel=0.004)
    if legs > 0:
        leg_material = options.get("legMaterial", "metal_dark")
        for sx in (-1, 1):
            for sy in (-1, 1):
                parts.box(leg_material, (0.03, 0.03, legs), (sx * (width / 2 - 0.05), sy * (depth / 2 - 0.06), legs / 2))
    else:
        parts.box("#2b2b2c", (width - 0.02, depth - 0.07, base), (0, 0.03, base / 2))
    _fronts(parts, options, width, depth, base, body_top)
    if top:
        parts.box(top, (width + 0.02, depth + 0.02, slab), (0, -0.005, height - slab / 2), bevel=0.005)
    if options.get("crown"):
        parts.box("main", (width + 0.08, depth + 0.05, 0.06), (0, -0.015, height + 0.03), bevel=0.012)


def build_kitchen_counter(item: dict, parts: Parts) -> None:
    """Base units with a worktop. options as for a cabinet, plus worktop (material),
    hob and sink (x position of each along the counter, in meters from its center)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    slab, base = 0.04, 0.1
    thick = 0.02
    body_depth = depth - 0.02
    parts.box("main", (width, body_depth - thick, height - slab - base), (0, thick / 2 + 0.01, (height - slab + base) / 2))
    parts.box("#2b2b2c", (width, depth - 0.1, base), (0, 0.04, base / 2))
    # Fronts sit on the body, 1 cm behind the edge of the worktop.
    before = set(parts.bm.verts)
    _fronts(parts, options, width, body_depth, base, height - slab)
    for vert in parts.bm.verts:
        if vert not in before:
            vert.co.y += 0.01
    parts.box(options.get("worktop", "#b9b8b4"), (width, depth, slab), (0, 0, height - slab / 2), bevel=0.006)
    if "hob" in options:
        parts.box("#17171a", (0.58, depth * 0.78, 0.008), (float(options["hob"]), 0.01, height + 0.004))
    if "sink" in options:
        x = float(options["sink"])
        parts.box("#3a3b3d", (0.5, depth * 0.7, 0.01), (x, 0.0, height + 0.005), bevel=0.003)
        parts.box("#232426", (0.42, depth * 0.56, 0.012), (x, 0.0, height + 0.006))
        parts.cyl("metal_brushed", 0.012, 0.012, 0.2, (x + 0.16, depth * 0.3, height), segments=10)
        parts.box("metal_brushed", (0.02, 0.14, 0.02), (x + 0.16, depth * 0.3 - 0.07, height + 0.2))


def build_shelf_open(item: dict, parts: Parts) -> None:
    """Open shelving unit: slim posts and boards. options: shelves (number of boards)."""
    width, depth, height = item["size"]
    boards = int(item.get("options", {}).get("shelves", 4))
    post = 0.025
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.box("main", (post, post, height), (sx * (width - post) / 2, sy * (depth - post) / 2, height / 2))
    for index in range(boards):
        z = 0.06 + index * (height - 0.08) / max(1, boards - 1)
        parts.box("main", (width, depth, 0.02), (0, 0, z))


# --- bathroom and electronics -----------------------------------------------------

def build_bathtub(item: dict, parts: Parts) -> None:
    """Built-in bathtub: an apron with a hollow white tub. options: apron (material)."""
    width, depth, height = item["size"]
    apron = item.get("options", {}).get("apron", "main")
    rim, wall, sink = 0.05, 0.07, 0.22
    parts.box(apron, (width, depth, height - sink), (0, 0, (height - sink) / 2))
    parts.box("#e4eaec", (width - 2 * wall, depth - 2 * wall, 0.02), (0, 0, height - sink + 0.01))  # the tub floor
    for sy in (-1, 1):
        parts.box("main", (width, wall, sink), (0, sy * (depth / 2 - wall / 2), height - sink / 2), bevel=0.012)
    for sx in (-1, 1):
        parts.box("main", (wall, depth - 2 * wall, sink), (sx * (width / 2 - wall / 2), 0, height - sink / 2), bevel=0.012)
    parts.cyl("metal_brushed", 0.02, 0.02, rim, (-width / 2 + wall + 0.12, 0, height - sink + 0.02), segments=10)


def build_vanity(item: dict, parts: Parts) -> None:
    """Wall-hung washstand with a bowl on top. options: bowl, tap, handle (materials)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    parts.box("main", (width, depth, 0.05), (0, 0, height - 0.025), bevel=0.006)
    parts.box("main", (width, depth - 0.03, 0.24), (0, 0.015, height - 0.42), bevel=0.004)
    for sx in (-1, 1):
        parts.box("main", (0.03, depth - 0.03, 0.3), (sx * (width / 2 - 0.015), 0.015, height - 0.2))
    for k in (-1, 1):
        parts.box(options.get("handle", "brass"), (0.12, 0.012, 0.012), (k * width * 0.22, -depth / 2 + 0.01, height - 0.38))
    parts.cyl(options.get("bowl", "#6fb5aa"), 0.12, 0.2, 0.13, (width * 0.12, 0, height), segments=24)
    parts.cyl(options.get("tap", "brass"), 0.014, 0.014, 0.24, (width * 0.12 - 0.26, 0.06, height), segments=10)
    parts.box(options.get("tap", "brass"), (0.14, 0.022, 0.022), (width * 0.12 - 0.2, 0.06, height + 0.24))


def build_tv(item: dict, parts: Parts) -> None:
    """Flat screen on a foot. Size = screen width, thickness, total height. The front (-Y) is the screen."""
    width, depth, height = item["size"]
    screen_bottom = 0.06
    parts.box("#2b2b2e", (width * 0.35, max(depth, 0.2), 0.012), (0, 0, 0.006))
    parts.box("#2b2b2e", (0.06, 0.03, screen_bottom), (0, 0, screen_bottom / 2))
    parts.box("#141416", (width, depth, height - screen_bottom), (0, 0, screen_bottom + (height - screen_bottom) / 2), bevel=0.006)
    parts.box("#08080a", (width - 0.03, 0.004, height - screen_bottom - 0.03), (0, -depth / 2 - 0.002, screen_bottom + (height - screen_bottom) / 2))


def build_laptop(item: dict, parts: Parts) -> None:
    """Open laptop. Size = width, depth of the base, height of the open screen."""
    width, depth, height = item["size"]
    parts.box("main", (width, depth, 0.016), (0, 0, 0.008), bevel=0.004)
    parts.box("main", (width, 0.012, height), (0, depth / 2, height / 2), bevel=0.004)
    parts.box("#0a0a0c", (width - 0.02, 0.003, height - 0.03), (0, depth / 2 - 0.007, height / 2))
    parts.box("#1a1a1c", (width - 0.04, depth * 0.5, 0.003), (0, 0.02, 0.017))


def build_plant(item: dict, parts: Parts) -> None:
    """Potted plant. Size = overall width, depth and height including the pot.
    options: style ("bush", "monstera", "cactus", "fern"), pot (material), potHeight."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    style = options.get("style", "bush")
    pot_h = float(options.get("potHeight", min(0.32, height * 0.3)))
    pot_r = min(width, depth) * (0.2 if style in ("monstera", "fern") else 0.3)
    pot_r = max(0.06, min(pot_r, 0.22))
    parts.cyl(options.get("pot", "terracotta"), pot_r * 0.8, pot_r, pot_h, (0, 0, 0), segments=16)
    parts.cyl("#3a2e26", pot_r * 0.93, pot_r * 0.93, 0.01, (0, 0, pot_h - 0.006), segments=16)
    reach = min(width, depth) / 2
    crown = height - pot_h

    if style == "cactus":
        for index, (dx, dy, scale) in enumerate(((0.0, 0.0, 1.0), (0.55, 0.2, 0.72), (-0.45, -0.3, 0.55))):
            radius = max(0.035, pot_r * 0.3)
            column = crown * scale - radius
            x, y = dx * pot_r, dy * pot_r
            parts.cyl("main", radius, radius, column, (x, y, pot_h), segments=10)
            parts.blob("main", (radius, radius, radius), (x, y, pot_h + column))
        return

    if style == "bush":
        parts.blob("main", (reach * 0.75, reach * 0.75, crown * 0.42), (0, 0, pot_h + crown * 0.5))
        for index in range(6):
            angle = index * math.tau / 6 + 0.4
            r = reach * 0.5
            z = pot_h + crown * (0.35 + 0.4 * ((index * 37) % 10) / 10)
            parts.blob("main", (reach * 0.48, reach * 0.48, crown * 0.3), (r * math.cos(angle), r * math.sin(angle), z))
        return

    # monstera / fern: leaves on stems, fanning outwards
    leaves = 9 if style == "monstera" else 14
    for index in range(leaves):
        angle = index * 2.399963  # golden angle: an even spiral
        rise = 0.35 + 0.6 * ((index * 53) % 17) / 17
        out = reach * (0.45 + 0.5 * ((index * 29) % 11) / 11)
        x, y = out * math.cos(angle), out * math.sin(angle)
        z = pot_h + crown * rise
        if style == "monstera":
            leaf = (reach * 0.42, reach * 0.34, 0.012)
            tilt = math.radians(25 + 30 * (1 - rise))
        else:
            leaf = (reach * 0.16, reach * 0.55, 0.01)
            tilt = math.radians(20 + 45 * (1 - rise))
        parts.blob("main", leaf, (x, y, z), tilt_x=-tilt, turn_z=angle + math.pi / 2)
        if style == "monstera":
            parts.box("#3f6a3c", (0.012, 0.012, z - pot_h), (x * 0.5, y * 0.5, pot_h + (z - pot_h) / 2))


def build_rug(item: dict, parts: Parts) -> None:
    """Rug: a thin slab with a border. Size = width, depth, thickness. options: border (material)."""
    width, depth, thickness = item["size"]
    border = item.get("options", {}).get("border", "main")
    parts.box(border, (width, depth, thickness), (0, 0, thickness / 2 + 0.002))
    edge = min(0.12, width * 0.1, depth * 0.1)
    parts.box("main", (width - 2 * edge, depth - 2 * edge, thickness), (0, 0, thickness / 2 + 0.005))


def build_box(item: dict, parts: Parts) -> None:
    """Generic block: any furniture without a dedicated builder yet."""
    width, depth, height = item["size"]
    parts.box("main", (width, depth, height), (0, 0, height / 2), bevel=0.015)


BUILDERS = {
    "box": build_box,
    "sofa": build_sofa,
    "armchair": build_armchair,
    "bed": build_bed,
    "dining_table": build_dining_table,
    "coffee_table": build_coffee_table,
    "desk": build_desk,
    "cabinet": build_cabinet,
    "kitchen_counter": build_kitchen_counter,
    "shelf_open": build_shelf_open,
    "bathtub": build_bathtub,
    "vanity": build_vanity,
    "tv": build_tv,
    "laptop": build_laptop,
    "plant": build_plant,
    "rug": build_rug,
}


def build_furniture(item: dict) -> tuple[bpy.types.Mesh, list[str], str]:
    """Return (mesh, material spec per slot, default material name for "main").

    Unknown types fall back to a plain box.
    """
    builder = BUILDERS.get(item["type"], build_box)
    if item["type"] not in BUILDERS:
        print(f"[twinhaus] no builder for furniture type '{item['type']}', using a box")
    parts = Parts()
    builder(item, parts)
    mesh = finish_bmesh(parts.bm, f"furniture_{item['id']}")
    return mesh, parts.materials, item.get("material") or DEFAULT_MATERIAL.get(item["type"], "white_matte")
