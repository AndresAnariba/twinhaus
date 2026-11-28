"""Furniture builders: essentials only, modelled closely enough to be recognized from photos.

Each builder receives the furniture entry from house.json and a `Parts` collector, and adds
shapes around the origin: footprint centered on (0, 0), standing on z = 0, front facing -Y.
The caller places and rotates the result.

Every shape names its material:
    "main"            the entry's own `material` / `color`
    "wood_oak"        a palette material (its name also selects a surface pattern)
    "#2a2826"         a plain color
    "gloss:#5d6064"   a palette material (for its pattern, roughness and metalness) in another color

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
    "armchair": "leather",
    "bed": "fabric_beige",
    "dining_table": "wood_oak",
    "coffee_table": "stone_marble",
    "desk": "wood_oak",
    "cabinet": "white_matte",
    "kitchen_counter": "gloss",
    "shelf_open": "metal_dark",
    "bathtub": "ceramic",
    "vanity": "wood_dark",
    "toilet": "ceramic",
    "tv": "metal_dark",
    "laptop": "metal_brushed",
    "plant": "plant_green",
    "rug": "rug_wool",
    "box": "white_matte",
}


def deg(angle: float) -> float:
    return math.radians(angle)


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

    def box(self, material: str, size, center, bevel: float = 0.0, rotation_z: float = 0.0, tilt_x: float = 0.0, tilt_y: float = 0.0) -> None:
        """A box. Angles in radians: tilt_x leans it (negative = the top leans towards +Y)."""
        before = set(self.bm.faces)
        bevelled_box(self.bm, size, center, bevel=bevel, rotation_z=rotation_z, tilt_x=tilt_x, tilt_y=tilt_y)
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


def _tapered_leg(parts: Parts, x: float, y: float, height: float, material: str = "metal_dark", tip: str | None = "brass") -> None:
    """A slim leg that narrows towards the floor, optionally with a metal tip."""
    tip_height = 0.025 if tip else 0.0
    if tip:
        parts.cyl(tip, 0.011, 0.013, tip_height, (x, y, 0), segments=10)
    parts.cyl(material, 0.013, 0.022, height - tip_height, (x, y, tip_height), segments=10)


# --- seating --------------------------------------------------------------------

def build_sofa(item: dict, parts: Parts) -> None:
    """Low sofa with loose, button-tufted cushions on slim legs.

    options: cushions (count); chaise ("left" = towards -X, "right" = towards +X) adds a lounge
    part that extends forwards by chaiseDepth meters; pillows (list of materials for scatter
    cushions); legs, tips (materials).
    """
    width, depth, height = item["size"]
    options = item.get("options", {})
    arm = 0.13
    leg = 0.14
    frame_top = leg + 0.12
    seat_top = frame_top + 0.17
    arm_top = height * 0.74
    back_top = height * 0.80
    inner = width - 2 * arm
    cushions = int(options.get("cushions", max(1, round(inner / 0.85))))
    gap = 0.015
    legs, tips = options.get("legs", "metal_dark"), options.get("tips", "brass")

    parts.box("main", (width - 0.04, depth - 0.04, frame_top - leg), (0, 0, (frame_top + leg) / 2), bevel=0.025)
    for side in (-1, 1):  # arms flare slightly outwards
        parts.box("main", (arm, depth - 0.02, arm_top - leg), (side * (width - arm) / 2, 0, (arm_top + leg) / 2), bevel=0.045, tilt_y=side * deg(5))
    parts.box("main", (inner + 0.02, 0.13, back_top - leg), (0, depth / 2 - 0.075, (back_top + leg) / 2), bevel=0.04, tilt_x=deg(-4))

    cushion_width = (inner - gap * (cushions - 1)) / cushions
    seat_depth = depth - 0.16
    for index in range(cushions):
        x = -inner / 2 + cushion_width / 2 + index * (cushion_width + gap)
        parts.box("main", (cushion_width, seat_depth, seat_top - frame_top), (x, -0.07, (seat_top + frame_top) / 2), bevel=0.055)
        parts.blob("main", (0.022, 0.022, 0.008), (x, -0.07, seat_top + 0.001))
        # plump back cushion leaning against the back
        parts.box("main", (cushion_width - 0.02, 0.2, 0.36), (x, depth / 2 - 0.25, seat_top + 0.165), bevel=0.07, tilt_x=deg(-14))
        parts.blob("main", (0.022, 0.008, 0.022), (x, depth / 2 - 0.355, seat_top + 0.18))

    leg_points = [(sx * (width / 2 - 0.1), sy * (depth / 2 - 0.1)) for sx in (-1, 1) for sy in (-1, 1)]
    chaise = options.get("chaise")
    if chaise in ("left", "right"):
        extra = float(options.get("chaiseDepth", 0.75))
        side = -1 if chaise == "left" else 1
        x = side * (inner / 2 - cushion_width / 2)
        y = -depth / 2 - extra / 2
        parts.box("main", (cushion_width + arm - 0.02, extra + 0.04, frame_top - leg), (x + side * arm / 2, y + 0.02, (frame_top + leg) / 2), bevel=0.025)
        parts.box("main", (cushion_width, extra + 0.1, seat_top - frame_top), (x, y + 0.05, (seat_top + frame_top) / 2), bevel=0.055)
        for k in (-1, 1):
            parts.blob("main", (0.022, 0.022, 0.008), (x, y + k * extra * 0.22, seat_top + 0.001))
        leg_points += [(x + side * arm / 2 + sx * (cushion_width + arm) / 2.4, -depth / 2 - extra + 0.1) for sx in (-1, 1)]
    for x, y in leg_points:
        _tapered_leg(parts, x, y, leg + 0.02, legs, tips)

    for index, material in enumerate(options.get("pillows", [])):
        side = -1 if index % 2 == 0 else 1
        offset = 0.3 + 0.36 * (index // 2)
        parts.box(material, (0.44, 0.15, 0.44), (side * (inner / 2 - offset), depth / 2 - 0.4, seat_top + 0.2), bevel=0.07, tilt_x=deg(-22), rotation_z=side * deg(-12))


def build_armchair(item: dict, parts: Parts) -> None:
    """Lounge chair. options.style:

    "sled"  leather cushions on a chrome cantilever frame with padded arm wings
    "shell" plump cushions in a wooden shell on a star base (options: shell, base, pillow materials)
    "club"  (default) a simple upholstered chair on a round swivel base
    """
    width, depth, height = item["size"]
    options = item.get("options", {})
    style = options.get("style", "club")

    if style == "sled":
        chrome = options.get("base", "chrome")
        seat_z = 0.3
        inner = width - 0.18
        for side in (-1, 1):
            x = side * (width / 2 - 0.07)
            parts.box(chrome, (0.04, depth * 0.92, 0.012), (x, 0.02, 0.006))  # runner on the floor
            parts.box(chrome, (0.04, 0.012, seat_z), (x, -depth * 0.44, seat_z / 2), tilt_x=deg(8))  # front upright
            parts.box(chrome, (0.04, depth * 0.78, 0.012), (x, -0.03, seat_z + 0.006), tilt_x=deg(-5))  # seat rail
            # padded arm wing on a leather side panel
            parts.box("main", (0.035, depth * 0.5, 0.2), (side * (width / 2 - 0.035), 0.0, seat_z + 0.17), bevel=0.012, tilt_y=side * deg(10))
            parts.box("main", (0.09, depth * 0.52, 0.045), (side * (width / 2 - 0.02), 0.0, seat_z + 0.29), bevel=0.02, tilt_x=deg(-4))
        parts.box("main", (inner, depth * 0.66, 0.13), (0, -depth * 0.1, seat_z + 0.085), bevel=0.05, tilt_x=deg(-6))
        parts.box("main", (inner, 0.13, 0.31), (0, depth * 0.27, seat_z + 0.27), bevel=0.05, tilt_x=deg(-16))
        parts.box("main", (inner, 0.13, height - seat_z - 0.36), (0, depth * 0.36, (height + seat_z + 0.38) / 2), bevel=0.05, tilt_x=deg(-16))
        return

    if style == "shell":
        shell = options.get("shell", "wood_dark")
        base = options.get("base", "metal_dark")
        seat_z = 0.3
        inner = width - 0.2
        for angle in (45, 135):  # star base
            parts.box(base, (width * 0.72, 0.05, 0.03), (0, 0, 0.02), bevel=0.008, rotation_z=deg(angle))
        parts.cyl(base, 0.03, 0.03, seat_z - 0.07, (0, 0, 0.03), segments=12)
        parts.box(shell, (inner + 0.08, depth * 0.72, 0.03), (0, -0.04, seat_z), bevel=0.01, tilt_x=deg(-9))
        parts.box(shell, (inner + 0.08, 0.03, 0.4), (0, depth * 0.34, seat_z + 0.24), bevel=0.01, tilt_x=deg(-20))
        parts.box(shell, (inner - 0.02, 0.03, 0.22), (0, depth * 0.47, height - 0.14), bevel=0.01, tilt_x=deg(-20))
        parts.box("main", (inner, depth * 0.64, 0.14), (0, -0.07, seat_z + 0.09), bevel=0.06, tilt_x=deg(-9))
        parts.box("main", (inner, 0.14, 0.36), (0, depth * 0.25, seat_z + 0.27), bevel=0.06, tilt_x=deg(-20))
        parts.box("main", (inner - 0.08, 0.13, 0.2), (0, depth * 0.39, height - 0.13), bevel=0.055, tilt_x=deg(-20))
        for side in (-1, 1):
            x = side * (width / 2 - 0.055)
            parts.box(shell, (0.03, depth * 0.5, 0.16), (x + side * 0.03, -0.02, seat_z + 0.12), bevel=0.01, tilt_x=deg(-9))
            parts.box("main", (0.1, depth * 0.48, 0.06), (x, -0.02, seat_z + 0.23), bevel=0.028, tilt_x=deg(-9))
        if options.get("pillow"):
            parts.blob(options["pillow"], (0.17, 0.08, 0.17), (0.02, depth * 0.13, seat_z + 0.3), tilt_x=deg(-20))
        return

    base = options.get("base", "metal_brushed")
    arm = min(0.1, width * 0.14)
    seat_top = min(0.42, height * 0.5)
    parts.cyl(base, width * 0.3, width * 0.3, 0.02, (0, 0, 0), segments=24)
    parts.cyl(base, 0.03, 0.03, seat_top - 0.2, (0, 0, 0.02), segments=12)
    parts.box("main", (width - 2 * arm, depth * 0.8, 0.16), (0, -depth * 0.08, seat_top - 0.08), bevel=0.04)
    parts.box("main", (width - 2 * arm, 0.16, height - seat_top + 0.1), (0, depth / 2 - 0.1, (height + seat_top - 0.1) / 2), bevel=0.04)
    for side in (-1, 1):
        parts.box("main", (arm, depth * 0.78, 0.26), (side * (width - arm) / 2, -depth * 0.05, seat_top + 0.03), bevel=0.03)


def build_bed(item: dict, parts: Parts) -> None:
    """Upholstered bed with the headboard at the back (+Y). Size = footprint and headboard height.
    options: blanket, pillows, mattress, legs (materials)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    blanket = options.get("blanket", "main")
    leg = 0.16
    frame_top = leg + 0.2
    mattress_top = frame_top + 0.2
    head = 0.09
    for sx in (-1, 1):
        for sy in (-1, 1):
            _tapered_leg(parts, sx * (width / 2 - 0.1), sy * (depth / 2 - 0.12), leg + 0.02, options.get("legs", "wood_oak"), tip=None)
    parts.box("main", (width, depth - 0.06, frame_top - leg), (0, -0.03, (frame_top + leg) / 2), bevel=0.04)
    parts.box("main", (width + 0.04, head, height - leg), (0, depth / 2 - head / 2, (height + leg) / 2), bevel=0.04)
    mattress_depth = depth - head - 0.05
    mattress_y = -head / 2 - 0.005
    parts.box(options.get("mattress", "#f4f2ec"), (width - 0.05, mattress_depth, mattress_top - frame_top), (0, mattress_y, (mattress_top + frame_top) / 2), bevel=0.06)
    # blanket: lies on top and hangs over both sides and the foot end
    cover = mattress_depth - 0.5
    foot_y = mattress_y - mattress_depth / 2
    parts.box(blanket, (width + 0.02, cover, 0.045), (0, foot_y + cover / 2, mattress_top + 0.012), bevel=0.02)
    for side in (-1, 1):
        parts.box(blanket, (0.03, cover - 0.02, 0.2), (side * (width / 2 + 0.002), foot_y + cover / 2, mattress_top - 0.08), bevel=0.012)
    parts.box(blanket, (width + 0.02, 0.03, 0.2), (0, foot_y - 0.002, mattress_top - 0.08), bevel=0.012)
    parts.box(blanket, (width + 0.02, 0.2, 0.07), (0, foot_y + cover + 0.05, mattress_top + 0.03), bevel=0.03)  # folded-back edge
    count = 2 if width > 1.2 else 1
    pillow_width = (width - 0.14) / count - 0.06
    for index in range(count):
        x = -width / 2 + 0.07 + pillow_width / 2 + 0.03 + index * (pillow_width + 0.06)
        parts.box(options.get("pillows", "#efe9df"), (pillow_width, 0.4, 0.14), (x, depth / 2 - head - 0.26, mattress_top + 0.07), bevel=0.06, tilt_x=deg(-8))


# --- tables ---------------------------------------------------------------------

def build_dining_table(item: dict, parts: Parts) -> None:
    """Four-legged table. options: legs (material, default same as the top), legSize (meters)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    legs = options.get("legs", "main")
    leg = float(options.get("legSize", 0.06))
    top, inset = 0.035, 0.06
    parts.box("main", (width, depth, top), (0, 0, height - top / 2), bevel=0.008)
    for sy in (-1, 1):
        parts.box(legs, (width - 2 * inset - leg, 0.02, 0.06), (0, sy * (depth / 2 - inset), height - top - 0.03))
    for sx in (-1, 1):
        parts.box(legs, (0.02, depth - 2 * inset - leg, 0.06), (sx * (width / 2 - inset), 0, height - top - 0.03))
        for sy in (-1, 1):
            parts.box(legs, (leg, leg, height - top), (sx * (width / 2 - inset), sy * (depth / 2 - inset), (height - top) / 2), bevel=0.004)


def build_coffee_table(item: dict, parts: Parts) -> None:
    """Low table: a stone slab held by metal corner legs. options: frame (material)."""
    width, depth, height = item["size"]
    frame = item.get("options", {}).get("frame", "chrome")
    top, bar = 0.03, 0.035
    parts.box("main", (width, depth, top), (0, 0, height - top / 2), bevel=0.004)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (width / 2 - bar / 2 + 0.004), sy * (depth / 2 - bar / 2 + 0.004)
            parts.box(frame, (bar, bar, height + 0.004), (x, y, (height + 0.004) / 2), bevel=0.004)  # leg that clasps the corner
        parts.box(frame, (0.018, depth - bar, 0.018), (sx * (width / 2 - bar / 2), 0, height - top - 0.009))
    for sy in (-1, 1):
        parts.box(frame, (width - bar, 0.018, 0.018), (0, sy * (depth / 2 - bar / 2), height - top - 0.009))


def build_desk(item: dict, parts: Parts) -> None:
    """Desk on two T-shaped legs (the look of a height-adjustable desk).
    options: frame (material); drawers ("left" / "right": a drawer unit under that side)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    frame = options.get("frame", "white_matte")
    top = 0.03
    parts.box("main", (width, depth, top), (0, 0, height - top / 2), bevel=0.008)
    parts.box(frame, (width - 0.3, 0.06, 0.04), (0, 0.05, height - top - 0.02))
    for sx in (-1, 1):
        x = sx * (width / 2 - 0.15)
        parts.box(frame, (0.08, 0.06, height - top - 0.03), (x, 0.05, (height - top + 0.03) / 2))
        parts.box(frame, (0.08, depth * 0.85, 0.03), (x, 0, 0.015), bevel=0.006)
    side = {"left": -1, "right": 1}.get(options.get("drawers"))
    if side:
        unit_w, unit_d, unit_h = 0.36, depth - 0.14, height - 0.1
        x = side * (width / 2 - 0.36 - unit_w / 2)
        parts.box(frame, (unit_w, unit_d, unit_h), (x, 0.03, unit_h / 2), bevel=0.004)
        rows = 5
        row_h = (unit_h - 0.03) / rows
        for row in range(rows):
            z = 0.02 + row_h / 2 + row * row_h
            parts.box(frame, (unit_w - 0.016, 0.014, row_h - 0.008), (x, 0.03 - unit_d / 2 - 0.005, z), bevel=0.002)


# --- storage --------------------------------------------------------------------

def _fronts(parts: Parts, options: dict, width: float, depth: float, z0: float, z1: float) -> None:
    """Door and drawer fronts with handles on the -Y face of a cabinet body between z0 and z1.

    options: cols, rows; colRows (rows per column); colFractions (relative column widths);
    rowFractions (relative row heights, bottom first); handle ("bar", "barV", "long", "knob",
    "pull", "none"); handleMaterial; front (material); colFronts (material per column);
    open / dark (lists of [col, row]: an open shelf, a black front such as an oven);
    panels ({"rows", "material", "motif"}: raised panels on every front).
    """
    cols = int(options.get("cols", max(1, round(width / 0.55))))
    default_rows = int(options.get("rows", 1))
    col_rows = options.get("colRows") or [default_rows] * cols
    col_fractions = options.get("colFractions") or [1.0] * cols
    handle = options.get("handle", "bar")
    handle_material = options.get("handleMaterial", "metal_brushed")
    col_fronts = options.get("colFronts") or [None] * cols
    skip = {tuple(cell) for cell in options.get("open", [])}
    dark = {tuple(cell) for cell in options.get("dark", [])}
    panels = options.get("panels")
    margin, gap, thick = 0.012, 0.007, 0.02
    usable = width - 2 * margin - gap * (cols - 1)
    y = -depth / 2 + thick / 2
    out = -depth / 2 - 0.013
    x_cursor = -width / 2 + margin
    for col in range(cols):
        cell_w = usable * col_fractions[col] / sum(col_fractions)
        x = x_cursor + cell_w / 2
        x_cursor += cell_w + gap
        rows = int(col_rows[col])
        fractions = options.get("rowFractions") if options.get("rowFractions") and len(options["rowFractions"]) == rows else [1.0] * rows
        usable_h = z1 - z0 - 2 * margin - gap * (rows - 1)
        z_cursor = z0 + margin
        for row in range(rows):
            cell_h = usable_h * fractions[row] / sum(fractions)
            z = z_cursor + cell_h / 2
            z_cursor += cell_h + gap
            if (col, row) in skip:  # open compartment: dark recess with the cabinet's own floor showing
                parts.box("#231f1c", (cell_w, 0.006, cell_h), (x, depth / 2 - 0.03, z))
                parts.box("main", (cell_w, depth - 0.05, 0.016), (x, 0.015, z - cell_h / 2 + 0.008))
                continue
            material = "screen" if (col, row) in dark else (col_fronts[col] or options.get("front", "main"))
            parts.box(material, (cell_w, thick, cell_h), (x, y, z), bevel=0.003)
            if panels:
                panel_rows = int(panels.get("rows", 2))
                panel_h = (cell_h - 0.08 - 0.05 * (panel_rows - 1)) / panel_rows
                for index in range(panel_rows):
                    pz = z - cell_h / 2 + 0.04 + panel_h / 2 + index * (panel_h + 0.05)
                    parts.box(panels.get("material", "main"), (cell_w - 0.1, 0.012, panel_h), (x, -depth / 2 - 0.004, pz), bevel=0.006)
                    if panels.get("motif"):  # a painted flower, reduced to a few dabs of color
                        for dx, dz, color, size in ((0, 0.0, "#b2545a", 0.03), (-0.05, 0.05, "#7c8c9a", 0.022), (0.05, 0.05, "#d9cfc0", 0.022), (0, -0.07, "#5f7450", 0.026), (0, 0.11, "#c98f7a", 0.02)):
                            if abs(dz) < panel_h / 2 - 0.02:
                                parts.blob(color, (size, 0.004, size), (x + dx, -depth / 2 - 0.011, pz + dz))
            if (col, row) in dark or handle == "none":
                continue
            if handle == "bar":
                parts.box(handle_material, (min(cell_w * 0.7, max(0.12, cell_w - 0.12)), 0.012, 0.014), (x, out, z + cell_h / 2 - min(0.05, cell_h * 0.22)))
            elif handle == "barV":
                side = 1 if col < cols / 2 else -1
                parts.box(handle_material, (0.014, 0.012, min(0.4, cell_h * 0.5)), (x + side * (cell_w / 2 - 0.04), out, z))
            elif handle == "knob":
                knobs = 2 if cell_w > 0.7 else 1
                for k in range(knobs):
                    parts.blob(handle_material, (0.016, 0.014, 0.016), (x + (k - (knobs - 1) / 2) * cell_w * 0.5, out + 0.004, z))
            elif handle == "long":
                side = 1 if col % 2 == 0 else -1  # handles of neighbouring doors meet
                parts.box(handle_material, (0.014, 0.014, cell_h * 0.42), (x + side * (cell_w / 2 - 0.035), out, z))
            elif handle == "pull":
                side = 1 if col % 2 == 0 else -1
                parts.cyl("#3a2a20", 0.018, 0.018, 0.004, (x + side * (cell_w / 2 - 0.05), -depth / 2 - 0.002, z), segments=12)


def build_cabinet(item: dict, parts: Parts) -> None:
    """Cabinet, sideboard, dresser or wardrobe with door or drawer fronts.

    options: everything `_fronts` accepts, plus: legs (leg height in meters, 0 = plinth);
    legMaterial; legStyle ("square", "tapered"); top (material of an overhanging top slab);
    body (material of the carcass, default "main"); crown ("flat" or "arch": a cornice);
    feet ("bun": round feet instead of legs); rim (true: a raised rim around the top).
    """
    width, depth, height = item["size"]
    options = item.get("options", {})
    legs = float(options.get("legs", 0.0))
    top = options.get("top")
    body = options.get("body", "main")
    slab = 0.03 if top else 0.0
    body_top = height - slab
    base = legs if legs > 0 else 0.07
    thick = 0.02
    parts.box(body, (width, depth - thick, body_top - base), (0, thick / 2, (body_top + base) / 2), bevel=0.004)
    if options.get("feet") == "bun":
        for sx in (-1, 1):
            for sy in (-1, 1):
                parts.blob(options.get("legMaterial", body), (0.05, 0.05, base * 0.62), (sx * (width / 2 - 0.07), sy * (depth / 2 - 0.08), base * 0.5))
    elif legs > 0:
        leg_material = options.get("legMaterial", "metal_dark")
        for sx in (-1, 1):
            for sy in (-1, 1):
                x, y = sx * (width / 2 - 0.05), sy * (depth / 2 - 0.06)
                if options.get("legStyle") == "tapered":
                    _tapered_leg(parts, x, y, legs + 0.01, leg_material, tip=None)
                else:
                    parts.box(leg_material, (0.028, 0.028, legs), (x, y, legs / 2))
        if options.get("legStyle") != "tapered":  # a slim frame under the body
            for sy in (-1, 1):
                parts.box(leg_material, (width - 0.1, 0.02, 0.02), (0, sy * (depth / 2 - 0.06), legs - 0.01))
    else:
        parts.box("#2b2b2c", (width - 0.02, depth - 0.07, base), (0, 0.03, base / 2))
    _fronts(parts, options, width, depth, base, body_top)
    if top:
        parts.box(top, (width + 0.02, depth + 0.02, slab), (0, -0.005, height - slab / 2), bevel=0.005)
    if options.get("rim"):
        for sx in (-1, 1):
            parts.box(body, (0.02, depth, 0.06), (sx * (width / 2 - 0.01), 0, height + 0.03))
        parts.box(body, (width, 0.02, 0.09), (0, depth / 2 - 0.01, height + 0.045))
    crown = options.get("crown")
    if crown:
        parts.box(body, (width + 0.08, depth + 0.05, 0.05), (0, -0.015, height + 0.025), bevel=0.012)
        if crown == "arch":  # a stepped, curved pediment
            for step, (share, rise) in enumerate(((0.86, 0.045), (0.62, 0.04), (0.34, 0.035))):
                parts.box(body, (width * share, 0.05, rise), (0, -depth / 2 + 0.02, height + 0.05 + 0.04 * step + rise / 2), bevel=0.012)


def build_kitchen_counter(item: dict, parts: Parts) -> None:
    """Base units with a worktop; optionally the wall units above.

    options: everything `_fronts` accepts, plus: worktop (material); hob, sink (x position along
    the counter, meters from its center); backsplash (material of the wall panel behind);
    wallCabinets ({"from", "to": x range, "cols", "front"}); hood (x position of an extractor).
    """
    width, depth, height = item["size"]
    options = item.get("options", {})
    slab, base = 0.04, 0.1
    thick = 0.02
    body_depth = depth - 0.02
    parts.box("main", (width, body_depth - thick, height - slab - base), (0, thick / 2 + 0.01, (height - slab + base) / 2))
    parts.box("#2b2b2c", (width, depth - 0.1, base), (0, 0.04, base / 2))
    before = set(parts.bm.verts)
    _fronts(parts, options, width, body_depth, base, height - slab)
    for vert in parts.bm.verts:  # fronts sit 1 cm behind the edge of the worktop
        if vert not in before:
            vert.co.y += 0.01
    parts.box(options.get("worktop", "stone_marble:#b9b8b4"), (width, depth, slab), (0, 0, height - slab / 2), bevel=0.006)
    if "hob" in options:
        parts.box("screen", (0.58, depth * 0.78, 0.008), (float(options["hob"]), 0.01, height + 0.004))
    if "sink" in options:
        x = float(options["sink"])
        parts.box("#3a3b3d", (0.52, depth * 0.72, 0.012), (x, 0.0, height + 0.006), bevel=0.004)
        parts.box("#1f2022", (0.4, depth * 0.56, 0.014), (x, 0.0, height + 0.007))
        parts.cyl("chrome", 0.012, 0.012, 0.22, (x + 0.02, depth * 0.34, height), segments=10)
        parts.box("chrome", (0.02, 0.15, 0.02), (x + 0.02, depth * 0.34 - 0.075, height + 0.22))
    wall_y = depth / 2
    if options.get("backsplash"):
        parts.box(options["backsplash"], (width, 0.008, 0.55), (0, wall_y - 0.004, height + 0.275))
    cabinets = options.get("wallCabinets")
    if cabinets:
        x0, x1 = float(cabinets["from"]), float(cabinets["to"])
        cab_w, cab_d, cab_h, bottom = x1 - x0, 0.34, 0.62, height + 0.55
        cx = (x0 + x1) / 2
        parts.box(cabinets.get("front", "#f4f2ee"), (cab_w, cab_d - 0.02, cab_h), (cx, wall_y - (cab_d - 0.02) / 2, bottom + cab_h / 2), bevel=0.003)
        doors = int(cabinets.get("cols", 2))
        door_w = (cab_w - 0.006 * (doors + 1)) / doors
        for index in range(doors):
            dx = x0 + 0.006 + door_w / 2 + index * (door_w + 0.006)
            parts.box(cabinets.get("front", "#f4f2ee"), (door_w, 0.018, cab_h - 0.012), (dx, wall_y - cab_d + 0.011, bottom + cab_h / 2), bevel=0.003)
            side = 1 if index % 2 == 0 else -1
            parts.box("metal_brushed", (0.012, 0.012, 0.16), (dx + side * (door_w / 2 - 0.04), wall_y - cab_d - 0.006, bottom + 0.14))
    if "hood" in options:
        x = float(options["hood"])
        parts.box("metal_brushed", (0.6, 0.48, 0.05), (x, wall_y - 0.24, height + 0.62), bevel=0.004)
        parts.box("metal_brushed", (0.26, 0.24, 0.62), (x, wall_y - 0.12, height + 0.62 + 0.335))


def build_shelf_open(item: dict, parts: Parts) -> None:
    """Open metal shelving unit: slim posts, boards and top rails. options: shelves (number of boards)."""
    width, depth, height = item["size"]
    boards = int(item.get("options", {}).get("shelves", 4))
    post = 0.025
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.box("main", (post, post, height), (sx * (width - post) / 2, sy * (depth - post) / 2, height / 2))
        parts.box("main", (post, depth, post), (sx * (width - post) / 2, 0, height - post / 2))
    for index in range(boards):
        z = 0.06 + index * (height - 0.14) / max(1, boards - 1)
        parts.box("main", (width, depth, 0.018), (0, 0, z))


# --- bathroom and electronics -----------------------------------------------------

def build_bathtub(item: dict, parts: Parts) -> None:
    """Built-in bathtub: an apron with a hollow tub.
    options: apron (material); screen ("left" / "right": a glass shower screen and a shower riser at that end); fittings (material)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    apron = options.get("apron", "main")
    rim, wall, sink = 0.05, 0.07, 0.22
    parts.box(apron, (width, depth, height - sink), (0, 0, (height - sink) / 2))
    parts.box("#e4eaec", (width - 2 * wall, depth - 2 * wall, 0.02), (0, 0, height - sink + 0.01))  # the tub floor
    for sy in (-1, 1):
        parts.box("main", (width, wall, sink), (0, sy * (depth / 2 - wall / 2), height - sink / 2), bevel=0.012)
    for sx in (-1, 1):
        parts.box("main", (wall, depth - 2 * wall, sink), (sx * (width / 2 - wall / 2), 0, height - sink / 2), bevel=0.012)
    side = {"left": -1, "right": 1}.get(options.get("screen"))
    fittings = options.get("fittings", "brass")
    if side:
        parts.box("glass", (0.8, 0.01, 1.35), (side * (width / 2 - 0.4), -depth / 2 + wall / 2, height + 0.675))
        x = side * (width / 2 - 0.3)
        parts.cyl(fittings, 0.011, 0.011, 1.15, (x, depth / 2 - 0.035, height + 0.15), segments=10)
        parts.box(fittings, (0.2, 0.2, 0.012), (x, depth / 2 - 0.16, height + 1.3))
        parts.box(fittings, (0.016, 0.14, 0.016), (x, depth / 2 - 0.09, height + 1.29))
        parts.box(fittings, (0.14, 0.05, 0.05), (x, depth / 2 - 0.045, height + 0.2), bevel=0.01)
    else:
        parts.cyl("chrome", 0.02, 0.02, rim, (-width / 2 + wall + 0.12, 0, height - sink + 0.02), segments=10)


def build_vanity(item: dict, parts: Parts) -> None:
    """Wall-hung wooden washstand with a bowl on top. options: bowl, tap, handle (materials)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    tap = options.get("tap", "brass")
    parts.box("main", (width, depth, 0.045), (0, 0, height - 0.0225), bevel=0.006)
    for sx in (-1, 1):
        parts.box("main", (0.03, depth - 0.02, 0.36), (sx * (width / 2 - 0.015), 0.01, height - 0.225))
    parts.box("main", (width, depth - 0.03, 0.03), (0, 0.015, height - 0.2))  # open shelf
    parts.box("main", (width - 0.06, depth - 0.05, 0.19), (0, 0.02, height - 0.31))  # drawer box
    slats = max(6, round((width - 0.06) / 0.035))
    slat_w = (width - 0.06) / slats
    for index in range(slats):  # fluted drawer front
        x = -(width - 0.06) / 2 + slat_w / 2 + index * slat_w
        parts.box("main", (slat_w - 0.008, 0.014, 0.18), (x, -depth / 2 + 0.03, height - 0.31), bevel=0.004)
    parts.box(options.get("handle", "brass"), (0.16, 0.012, 0.012), (0, -depth / 2 + 0.016, height - 0.25))
    bowl = options.get("bowl", "ceramic:#6fb5aa")
    parts.cyl(bowl, 0.11, 0.2, 0.12, (width * 0.12, 0, height), segments=28)
    parts.cyl("ceramic:#f1efe8", 0.185, 0.185, 0.006, (width * 0.12, 0, height + 0.117), segments=28)  # the inside of the bowl
    parts.cyl(tap, 0.014, 0.014, 0.26, (width * 0.12 - 0.27, 0.07, height), segments=10)
    parts.box(tap, (0.15, 0.022, 0.022), (width * 0.12 - 0.2, 0.07, height + 0.26))


def build_toilet(item: dict, parts: Parts) -> None:
    """Floor-standing WC with the cistern at the back (+Y): a pedestal, an oval bowl with the
    lid closed and a slim cistern with a flush button on top.
    Size = footprint and the height of the cistern. options: seat (material of seat and lid), button (material)."""
    width, depth, height = item["size"]
    options = item.get("options", {})
    seat_top = min(0.42, height * 0.55)
    tank = min(0.2, depth * 0.3)  # depth of the cistern
    radius = width * 0.46
    length = depth - tank + 0.03  # the bowl reaches a little under the cistern
    center_y = -depth / 2 + length / 2

    def oval(material: str, bottom: float, top: float, z0: float, z1: float) -> None:
        """A round frustum between z0 and z1, stretched along Y to the length of the bowl."""
        before = set(parts.bm.verts)
        parts.cyl(material, radius * bottom, radius * top, z1 - z0, (0, 0, z0), segments=28)
        for vert in parts.bm.verts:
            if vert not in before:
                vert.co.y = vert.co.y * length / (2 * radius) + center_y

    # The pedestal runs back to the wall; its top ends inside the bowl and the cistern.
    parts.box("main", (width * 0.52, depth * 0.72, seat_top - 0.06), (0, depth / 2 - depth * 0.36 - 0.004, (seat_top - 0.06) / 2), bevel=0.04)
    oval("main", 0.62, 0.95, seat_top - 0.22, seat_top - 0.035)  # the bowl
    oval(options.get("seat", "main"), 1.0, 0.97, seat_top - 0.04, seat_top)  # seat and lid
    parts.box("main", (width, tank, height - seat_top + 0.07), (0, depth / 2 - tank / 2, (height + seat_top - 0.07) / 2), bevel=0.02)
    parts.cyl(options.get("button", "chrome"), 0.028, 0.028, 0.008, (0, depth / 2 - tank / 2, height - 0.002), segments=16)


def build_tv(item: dict, parts: Parts) -> None:
    """Flat screen on two feet. Size = screen width, thickness, total height. The front (-Y) is the screen."""
    width, depth, height = item["size"]
    screen_bottom = 0.05
    for sx in (-1, 1):
        parts.box("#2b2b2e", (0.03, max(depth * 3, 0.22), 0.014), (sx * width * 0.36, 0, 0.007))
        parts.box("#2b2b2e", (0.03, 0.03, screen_bottom), (sx * width * 0.36, 0, screen_bottom / 2))
    parts.box("#141416", (width, depth, height - screen_bottom), (0, 0, screen_bottom + (height - screen_bottom) / 2), bevel=0.005)
    parts.box("screen", (width - 0.02, 0.004, height - screen_bottom - 0.02), (0, -depth / 2 - 0.002, screen_bottom + (height - screen_bottom) / 2))


def build_laptop(item: dict, parts: Parts) -> None:
    """Open laptop. Size = width, depth of the base, height of the open screen."""
    width, depth, height = item["size"]
    parts.box("main", (width, depth, 0.016), (0, 0, 0.008), bevel=0.004)
    parts.box("main", (width, 0.012, height), (0, depth / 2, height / 2), bevel=0.004)
    parts.box("screen", (width - 0.02, 0.003, height - 0.03), (0, depth / 2 - 0.007, height / 2))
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
        for dx, dy, scale in ((0.0, 0.0, 1.0), (0.55, 0.2, 0.72), (-0.45, -0.3, 0.55)):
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
    """Rug: a thin slab with a patterned field inside two borders.
    Size = width, depth, thickness. options: border, inner (materials)."""
    width, depth, thickness = item["size"]
    options = item.get("options", {})
    border = options.get("border", "main")
    edge = min(0.1, width * 0.08, depth * 0.08)
    parts.box(border, (width, depth, thickness), (0, 0, thickness / 2 + 0.002))
    parts.box(options.get("inner", border), (width - 2 * edge, depth - 2 * edge, thickness), (0, 0, thickness / 2 + 0.004))
    parts.box("main", (width - 3.2 * edge, depth - 3.2 * edge, thickness), (0, 0, thickness / 2 + 0.006))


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
    "toilet": build_toilet,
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
