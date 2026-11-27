"""Procedural surface patterns: parquet, planks, tiles, wood panelling, cork, wainscot panels.

A pattern is a small tiling image generated with numpy and tinted with the material's
palette color, so the same pattern serves any house. A material gets a pattern by its
name prefix (see PATTERNS). Images are embedded in house.glb as base-color textures and
mapped through the `UVMap` layer, which is in meters.
"""

from __future__ import annotations

import math
import zlib

import bpy
import numpy

GAP = 0.80  # brightness of a joint line relative to the surface


def _rng(name: str) -> numpy.random.Generator:
    return numpy.random.default_rng(zlib.crc32(name.encode()))  # same pattern on every build


def _noise(height: int, width: int, cells_y: int, cells_x: int, rng: numpy.random.Generator) -> numpy.ndarray:
    """Smooth tiling value noise in 0..1."""
    grid = rng.random((cells_y, cells_x))
    grid = numpy.concatenate([grid, grid[:1]], axis=0)
    grid = numpy.concatenate([grid, grid[:, :1]], axis=1)
    ys = numpy.linspace(0, cells_y, height, endpoint=False)
    xs = numpy.linspace(0, cells_x, width, endpoint=False)
    y0, x0 = ys.astype(int), xs.astype(int)
    fy = (ys - y0)[:, None]
    fx = (xs - x0)[None, :]
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a = grid[y0][:, x0]
    b = grid[y0][:, x0 + 1]
    c = grid[y0 + 1][:, x0]
    d = grid[y0 + 1][:, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def _grain(height: int, width: int, along_x: bool, rng: numpy.random.Generator, strength: float = 0.05) -> numpy.ndarray:
    """Wood grain: fine streaks running along one axis."""
    streaks = _noise(height, width, 4, 96, rng) if not along_x else _noise(height, width, 96, 4, rng)
    return 1.0 + (streaks - 0.5) * 2 * strength


def mosaic_parquet(rng):
    """Squares of five strips, alternating direction. Covers 0.48 x 0.48 m."""
    size, squares, strips = 512, 4, 5
    cell = size // squares
    strip = cell / strips
    out = numpy.ones((size, size))
    for i in range(squares):
        for j in range(squares):
            block = numpy.ones((cell, cell))
            for k in range(strips):
                a, b = round(k * strip), round((k + 1) * strip)
                block[a:b, :] *= 1.0 + rng.uniform(-0.035, 0.035)
                block[a, :] *= 0.95
            block[0, :] *= 0.92
            block[:, 0] *= 0.92
            block *= _grain(cell, cell, True, rng, 0.02)
            out[i * cell:(i + 1) * cell, j * cell:(j + 1) * cell] = block if (i + j) % 2 == 0 else block.T
    return out, (0.48, 0.48)


def planks(rng):
    """Floor boards running along v, staggered. Covers 0.76 x 2.6 m."""
    height, width, rows = 1024, 256, 4
    board = width // rows
    out = numpy.ones((height, width))
    for r in range(rows):
        offset = int(rng.integers(0, height))
        cuts = sorted({(offset + k * height // 2) % height for k in range(2)})
        column = numpy.ones((height, board))
        edges = [0, *cuts, height]
        for a, b in zip(edges, edges[1:]):
            column[a:b, :] *= 1.0 + rng.uniform(-0.08, 0.08)
        for cut in cuts:
            column[cut:cut + 2, :] *= GAP
        column[:, 0] *= GAP
        out[:, r * board:(r + 1) * board] = column
    return out * _grain(height, width, False, rng, 0.05), (0.76, 2.6)


def running_tiles(rng):
    """Rectangular tiles 0.6 x 0.3 m in running bond. Covers 0.6 x 0.6 m."""
    size = 512
    half = size // 2
    out = numpy.ones((size, size))
    out[:half, :] *= 1.0 + rng.uniform(-0.03, 0.03)
    left = 1.0 + rng.uniform(-0.03, 0.03)
    out[half:, :half] *= left
    out[half:, half:] *= 1.0 + rng.uniform(-0.03, 0.03)
    out *= 1.0 + (_noise(size, size, 6, 6, rng) - 0.5) * 0.06
    for line in (0, half):
        out[line:line + 3, :] *= GAP
    out[:half, 0:3] *= GAP
    out[half:, half:half + 3] *= GAP
    return out, (0.6, 0.6)


def square_tiles(rng):
    """Square tiles of 0.3 m. Covers 0.3 x 0.3 m; lay diagonally with a UV rotation."""
    size = 256
    out = 1.0 + (_noise(size, size, 4, 4, rng) - 0.5) * 0.10
    out[0:3, :] *= 1.9
    out[:, 0:3] *= 1.9  # light grout on a dark tile
    return out, (0.3, 0.3)


def stone_tiles(rng):
    """Large stone-look tiles 0.6 x 1.2 m with soft clouding. Covers 1.2 x 1.2 m."""
    size = 512
    out = 1.0 + (_noise(size, size, 5, 5, rng) - 0.5) * 0.10 + (_noise(size, size, 17, 17, rng) - 0.5) * 0.04
    half = size // 2
    out[0:2, :] *= GAP + 0.08
    out[:, 0:2] *= GAP + 0.08
    out[:, half:half + 2] *= GAP + 0.08
    return out, (1.2, 1.2)


def wood_panels(rng):
    """Veneer wall panels 0.75 x 0.25 m in running bond. Covers 1.5 x 0.5 m."""
    height, width = 256, 768
    row = height // 2
    out = numpy.ones((height, width))
    for r in range(2):
        shift = 0 if r == 0 else width // 4
        for k in range(2):
            a = (shift + k * width // 2) % width
            columns = numpy.arange(a, a + width // 2) % width
            out[r * row:(r + 1) * row, columns] *= 1.0 + rng.uniform(-0.09, 0.09)
            out[r * row:(r + 1) * row, a:a + 2] *= GAP + 0.05
        out[r * row:r * row + 2, :] *= GAP + 0.05
    return out * _grain(height, width, True, rng, 0.05), (1.5, 0.5)


def cork(rng):
    """Cork: blotchy with fine speckle. Covers 1 x 1 m."""
    size = 512
    out = 1.0 + (_noise(size, size, 9, 9, rng) - 0.5) * 0.22 + (_noise(size, size, 40, 40, rng) - 0.5) * 0.20
    out += (rng.random((size, size)) - 0.5) * 0.10
    return out, (1.0, 1.0)


def wainscot(rng):
    """One framed panel of a wainscot. Covers 0.62 m in width and the band height in v."""
    height, width = 384, 256
    out = numpy.ones((height, width))
    inset_x, inset_y = int(width * 0.11), int(height * 0.09)
    for depth, factor in ((0, 0.84), (3, 1.10)):
        x0, x1, y0, y1 = inset_x + depth, width - inset_x - depth, inset_y + depth, height - inset_y - depth
        out[y0:y0 + 3, x0:x1] *= factor
        out[y1 - 3:y1, x0:x1] *= factor
        out[y0:y1, x0:x0 + 3] *= factor
        out[y0:y1, x1 - 3:x1] *= factor
    return out, (0.62, 0.93)


def wood_grain(rng):
    """Veneer: continuous grain running along u. Covers 0.9 x 0.45 m."""
    height, width = 256, 512
    streaks = _noise(height, width, 64, 3, rng)
    broad = _noise(height, width, 5, 2, rng)
    return 1.0 + (streaks - 0.5) * 0.13 + (broad - 0.5) * 0.08, (0.9, 0.45)


def chevron(rng):
    """Chevron veneer: diagonal bands that meet in a V. Covers 0.3 x 0.3 m."""
    size, bands = 256, 6
    ys, xs = numpy.mgrid[0:size, 0:size]
    slope = ys + numpy.abs(xs - size / 2)
    step = size / bands
    tones = 1.0 + (rng.random(bands) - 0.5) * 0.30
    out = tones[(slope // step).astype(int) % bands]
    out = out * (1.0 + (_noise(size, size, 48, 48, rng) - 0.5) * 0.06)
    out[(slope % step) < 1.5] *= 0.86
    out[:, size // 2 - 1:size // 2 + 1] *= 0.9
    return out, (0.3, 0.3)


def fabric(rng):
    """Woven fabric or velvet: fine speckle with soft mottling. Covers 0.35 x 0.35 m."""
    size = 256
    return 1.0 + (rng.random((size, size)) - 0.5) * 0.07 + (_noise(size, size, 12, 12, rng) - 0.5) * 0.08, (0.35, 0.35)


def marble(rng):
    """Light stone with soft clouding and a few darker veins. Covers 1.4 x 1.4 m."""
    size = 512
    clouds = _noise(size, size, 4, 4, rng)
    veins = numpy.abs(_noise(size, size, 6, 6, rng) - 0.5)
    return 1.0 + (clouds - 0.5) * 0.06 - numpy.clip(0.02 - veins, 0.0, None) * 2.0, (1.8, 1.8)


def rug_pattern(rng):
    """Tone-on-tone diamond motif of a knotted rug. Covers 0.42 x 0.42 m."""
    size = 256
    ys, xs = numpy.mgrid[0:size, 0:size] / size
    rings = numpy.sin((numpy.abs(xs - 0.5) + numpy.abs(ys - 0.5)) * math.pi * 8)
    out = 1.0 + numpy.sign(rings) * 0.055 * (numpy.abs(rings) > 0.25)
    out[(numpy.abs(xs - 0.5) < 0.05) & (numpy.abs(ys - 0.5) < 0.05)] *= 1.1
    return out * (1.0 + (rng.random((size, size)) - 0.5) * 0.08), (0.3, 0.3)


# material-name prefix -> (pattern function, UV rotation in degrees)
PATTERNS = {
    "floor_parquet": (mosaic_parquet, 0.0),
    "floor_laminate": (planks, 0.0),
    "floor_oak": (planks, 0.0),
    "floor_walnut": (planks, 0.0),
    "floor_tilesq": (square_tiles, 45.0),
    "floor_tile": (running_tiles, 0.0),
    "floor_stone": (stone_tiles, 0.0),
    "wall_wood_panel": (wood_panels, 0.0),
    "wall_cork": (cork, 0.0),
    "wainscot": (wainscot, 0.0),
    "wood_chevron": (chevron, 0.0),
    "wood_": (wood_grain, 0.0),
    "fabric_": (fabric, 0.0),
    "stone_": (marble, 0.0),
    "rug_": (rug_pattern, 0.0),
}


def pattern_for(material_name: str):
    for prefix in sorted(PATTERNS, key=len, reverse=True):
        if material_name.startswith(prefix):
            return PATTERNS[prefix]
    return None


def apply_pattern(material: bpy.types.Material, material_name: str, srgb: tuple[float, float, float], rotation_override: float | None = None) -> bool:
    """Give `material` a tinted pattern texture if its name asks for one. Returns True if applied."""
    found = pattern_for(material_name)
    if found is None:
        return False
    function, rotation = found
    if rotation_override is not None:
        rotation = rotation_override
    multiplier, (tile_u, tile_v) = function(_rng(material_name))
    height, width = multiplier.shape
    rgb = numpy.clip(multiplier[:, :, None] * numpy.array(srgb)[None, None, :], 0.0, 1.0)
    pixels = numpy.concatenate([rgb, numpy.ones((height, width, 1))], axis=2).astype(numpy.float32)

    image = bpy.data.images.new(f"tex_{material_name}", width, height, alpha=False)
    image.colorspace_settings.name = "sRGB"
    image.pixels.foreach_set(pixels.ravel())
    image.pack()

    nodes, links = material.node_tree.nodes, material.node_tree.links
    bsdf = next(node for node in nodes if node.bl_idname == "ShaderNodeBsdfPrincipled")
    uv = nodes.new("ShaderNodeUVMap")
    uv.uv_map = "UVMap"
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.0 / tile_u, 1.0 / tile_v, 1.0)
    mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(rotation))
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    links.new(uv.outputs["UV"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], texture.inputs["Vector"])
    links.new(texture.outputs["Color"], bsdf.inputs["Base Color"])
    return True
