"""Named materials and the default palette (warm, light, calm; see the product vision)."""

from __future__ import annotations

import bpy

from twinhaus_blender.textures import apply_pattern

# sRGB hex colors. house.json render.palette can override any entry.
DEFAULT_PALETTE = {
    "wall_white": "#f3f0ea",
    "wall_warm": "#ece4d8",
    "wall_exterior": "#efede8",
    "floor_oak": "#c9a274",
    "floor_oak_light": "#dcbf98",
    "floor_walnut": "#8f6a4a",
    "floor_tile_light": "#dedad2",
    "floor_tile_grey": "#b9b7b2",
    "floor_concrete": "#c4c1bb",
    "threshold": "#b79168",
    "wood_oak": "#c39a6b",
    "wood_dark": "#6f5340",
    "fabric_beige": "#cdbca6",
    "fabric_grey": "#a9a8a4",
    "white_matte": "#f4f2ee",
    "lacquer": "#f4f2ee",
    "metal_dark": "#2e2d2c",
    "metal_brushed": "#b8b6b1",
    "brass": "#b8975a",
    "chrome": "#d9dadb",
    "gloss": "#ffffff",
    "ceramic": "#f5f4f1",
    "leather": "#2a2826",
    "screen": "#0b0b0d",
    "wood_teak": "#a9673c",
    "wood_chevron": "#9a6a45",
    "stone_marble": "#d6d4cf",
    "rug_wool": "#b9a084",
    "glass": "#cfe3ea",
    "ground": "#f4f1ec",
    "plant_green": "#4f7a4a",
    "terracotta": "#b6714d",
    "shade_fabric": "#f1ebe0",
}

ROUGHNESS = {
    "lacquer": 0.42,
    "metal_dark": 0.45,
    "metal_brushed": 0.35,
    "brass": 0.35,
    "chrome": 0.12,
    "gloss": 0.2,
    "ceramic": 0.18,
    "leather": 0.55,
    "screen": 0.08,
    "wood_teak": 0.58,
    "wood_oak": 0.62,
    "wood_dark": 0.58,
    "wood_chevron": 0.58,
    "stone_marble": 0.25,
    "rug_wool": 0.95,
    "glass": 0.05,
    "floor_tile_light": 0.5,
    "floor_tile_grey": 0.5,
}
METALLIC = {"metal_dark": 0.6, "metal_brushed": 0.9, "brass": 0.9, "chrome": 1.0}
DEFAULT_ROUGHNESS = 0.82


def srgb_to_linear(channel: float) -> float:
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def hex_to_linear(color: str) -> tuple[float, float, float]:
    value = color.lstrip("#")
    return tuple(srgb_to_linear(int(value[i : i + 2], 16) / 255.0) for i in (0, 2, 4))


class MaterialLibrary:
    """Creates each named material once and hands it out."""

    def __init__(self, overrides: dict[str, str] | None = None, pattern_rotation: dict[str, float] | None = None) -> None:
        self.palette = {**DEFAULT_PALETTE, **(overrides or {})}
        self.pattern_rotation = pattern_rotation or {}
        self._cache: dict[str, bpy.types.Material] = {}

    def get(self, name: str, color: str | None = None) -> bpy.types.Material:
        """Return the material `name`, or a variant of it in `color` (sRGB hex)."""
        hex_color = color or self.palette.get(name)
        if hex_color is None:
            raise KeyError(f"unknown material '{name}'. Known: {sorted(self.palette)}")
        key = name if color is None else f"{name}_{color.lstrip('#').lower()}"
        if key not in self._cache:
            self._cache[key] = self._create(key, name, hex_color)
        return self._cache[key]

    def resolve(self, spec: str, main_material: str, main_color: str | None) -> bpy.types.Material:
        """Material for a furniture part: "main", a palette name, "#rrggbb", or "name:#rrggbb"."""
        if spec == "main":
            return self.get(main_material, main_color)
        if spec.startswith("#"):
            return self.get("white_matte", spec)
        if ":" in spec:
            name, color = spec.split(":", 1)
            return self.get(name, color)
        return self.get(spec)

    def _create(self, key: str, base_name: str, hex_color: str) -> bpy.types.Material:
        material = bpy.data.materials.new(key)
        material.use_nodes = True
        bsdf = next(node for node in material.node_tree.nodes if node.bl_idname == "ShaderNodeBsdfPrincipled")
        red, green, blue = hex_to_linear(hex_color)
        bsdf.inputs["Base Color"].default_value = (red, green, blue, 1.0)
        bsdf.inputs["Roughness"].default_value = ROUGHNESS.get(base_name, DEFAULT_ROUGHNESS)
        bsdf.inputs["Metallic"].default_value = METALLIC.get(base_name, 0.0)
        value = hex_color.lstrip("#")
        apply_pattern(material, base_name, tuple(int(value[i : i + 2], 16) / 255.0 for i in (0, 2, 4)), self.pattern_rotation.get(base_name))
        if base_name == "glass":
            bsdf.inputs["Alpha"].default_value = 0.28
            material.surface_render_method = "BLENDED"
        return material

    def emitter(self, name: str = "emitter", color: str = "#f1ebe0", roughness: float | None = None) -> bpy.types.Material:
        """Material for the glowing part of a light. The viewer drives its emission at runtime.

        `color` is what the part looks like while the lamp is off; `roughness` below the default makes it glossy (glass).
        """
        if name not in self._cache:
            material = self._create(name, "shade_fabric", color)
            bsdf = next(node for node in material.node_tree.nodes if node.bl_idname == "ShaderNodeBsdfPrincipled")
            if roughness is not None:
                bsdf.inputs["Roughness"].default_value = roughness
            bsdf.inputs["Emission Color"].default_value = (1.0, 1.0, 1.0, 1.0)
            bsdf.inputs["Emission Strength"].default_value = 0.0
            self._cache[name] = material
        return self._cache[name]
