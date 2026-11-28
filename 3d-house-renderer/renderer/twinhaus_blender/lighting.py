"""Daylight setup, lightmap UVs, the lightmap bake, and an optional preview render.

Look (product vision): soft natural daylight, calm and airy. One warm sun with
a large angular size for soft shadows, plus an even, slightly cool sky.

The bake stores lighting only (direct + indirect diffuse, without surface
color). The viewer multiplies it with the material color and adds the dynamic
light of lamps on top. Light strengths are chosen so that a fully sunlit
surface is close to 1.0, which keeps the lightmap in an 8-bit PNG.

The lightmap holds the sky only: the sun is hidden during its bake. The viewer
adds the sun live, with shadows, from where the real sun stands (wiki:
concepts/day-night-lighting.md). The sun stays in the scene for the Cycles
preview, and SUN_STRENGTH and SUN_COLOR are the viewer's sun too
(preview/viewer/src/sky.js), so a sunlit floor keeps the brightness it had.
"""

from __future__ import annotations

import math

import bpy
import numpy
from mathutils import Vector

from twinhaus_blender.meshes import UV_LIGHTMAP

SUN_STRENGTH = 2.3
SUN_COLOR = (1.0, 0.93, 0.82)
SKY_COLOR = (0.86, 0.92, 1.0)
SKY_STRENGTH = 0.55
AO_DISTANCE = 0.7  # meters: how far a surface looks for nearby geometry
AO_STRENGTH = 0.68  # how much contact shadow is multiplied into the lightmap
BAKE_MARGIN_PX = 6
HIDDEN_THRESHOLD = 0.06  # below this a texel fades towards HIDDEN_FILL: faces buried inside the model get no light
HIDDEN_FILL = 0.5  # value given to such faces, so they look neutral when a wall in front of them fades out


def setup_daylight(house: dict) -> None:
    sun_settings = house.get("render", {}).get("sun", {})
    azimuth = math.radians(sun_settings.get("azimuth", 215.0))
    elevation = math.radians(sun_settings.get("elevation", 52.0))
    softness = math.radians(sun_settings.get("softness", 12.0))

    scene = bpy.context.scene
    world = bpy.data.worlds.new("daylight")
    world.use_nodes = True
    background = next(node for node in world.node_tree.nodes if node.bl_idname == "ShaderNodeBackground")
    background.inputs["Color"].default_value = (*SKY_COLOR, 1.0)
    background.inputs["Strength"].default_value = SKY_STRENGTH
    scene.world = world

    light = bpy.data.lights.new("sun", "SUN")
    light.energy = SUN_STRENGTH
    light.color = SUN_COLOR
    light.angle = softness
    sun = bpy.data.objects.new("sun", light)
    scene.collection.objects.link(sun)
    # The sun object shines along its local -Z. Point -Z from the sun position towards the origin.
    toward_sun = Vector((math.cos(azimuth) * math.cos(elevation), math.sin(azimuth) * math.cos(elevation), math.sin(elevation)))
    sun.rotation_euler = toward_sun.to_track_quat("Z", "Y").to_euler()


def set_sun_visible(visible: bool) -> None:
    """Show or hide the sun for the next render or bake (the sky stays)."""
    for obj in bpy.context.scene.objects:
        if obj.type == "LIGHT" and obj.data.type == "SUN":
            obj.hide_render = not visible


def setup_cycles(samples: int) -> None:
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    try:
        scene.cycles.use_denoising = True
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except (TypeError, AttributeError):
        scene.cycles.use_denoising = False
    scene.view_settings.view_transform = "Standard"


def _select_only(objects: list[bpy.types.Object]) -> None:
    for obj in bpy.context.view_layer.objects:
        obj.select_set(False)
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


GROUND_UV_SCALE = 0.3  # the ground is large and only needs a blurry shadow: give it less atlas space


def unwrap_lightmap(objects: list[bpy.types.Object], ground: bpy.types.Object | None = None) -> None:
    """Unwrap all static objects into one shared lightmap atlas (UV layer 'Lightmap')."""
    for obj in objects:
        layer = obj.data.uv_layers[UV_LIGHTMAP]
        obj.data.uv_layers.active = layer
    _select_only(objects)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    if ground is not None:
        bpy.ops.object.mode_set(mode="OBJECT")
        for loop in ground.data.uv_layers[UV_LIGHTMAP].data:
            loop.uv = loop.uv * GROUND_UV_SCALE
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(margin=0.004, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")


def ground_light(image: bpy.types.Image, ground: bpy.types.Object) -> list[float]:
    """Baked light on the ground far from the house (at a corner of the plane), as linear RGB.

    The viewer divides by it, so open ground takes exactly the background color and only the
    shadow of the house remains visible.
    """
    mesh = ground.data
    top = max(mesh.polygons, key=lambda polygon: polygon.normal.z)
    layer = mesh.uv_layers[UV_LIGHTMAP].data
    width, height = image.size
    pixels = numpy.empty(width * height * 4, dtype=numpy.float32)
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height, width, 4)
    us = [layer[index].uv.x for index in top.loop_indices]
    vs = [layer[index].uv.y for index in top.loop_indices]
    inset_u, inset_v = (max(us) - min(us)) * 0.04, (max(vs) - min(vs)) * 0.04
    x0, x1 = int((min(us) + inset_u) * width), int((max(us) - inset_u) * width)
    y0, y1 = int((min(vs) + inset_v) * height), int((max(vs) - inset_v) * height)
    region = pixels[y0:y1, x0:x1, :3].reshape(-1, 3)
    # Most of the plane is open ground; the house and its shadow only darken part of it.
    open_ground = numpy.percentile(region, 80, axis=0)
    return [round(float(value), 4) for value in open_ground]


def bake_lightmap(objects: list[bpy.types.Object], size: int) -> bpy.types.Image:
    """Bake diffuse lighting (no color) of all objects into one float image."""
    return _bake(objects, size, "lightmap_bake", "DIFFUSE")


def bake_ao(objects: list[bpy.types.Object], size: int) -> bpy.types.Image:
    """Bake ambient occlusion: the contact shadows in corners and under furniture."""
    bpy.context.scene.world.light_settings.distance = AO_DISTANCE
    return _bake(objects, size, "ao_bake", "AO")


def bake_values(objects: list[bpy.types.Object], size: int, name: str, margin: int = BAKE_MARGIN_PX) -> tuple[numpy.ndarray, numpy.ndarray]:
    """Bake diffuse lighting (no color). Returns the RGB value of every texel and which texels lie on a surface."""
    image = _bake(objects, size, name, "DIFFUSE", margin)
    pixels = numpy.empty(size * size * 4, dtype=numpy.float32)
    image.pixels.foreach_get(pixels)
    bpy.data.images.remove(image)
    pixels = pixels.reshape(-1, 4)
    return pixels[:, :3].copy(), pixels[:, 3] > 0.5


def _bake(objects: list[bpy.types.Object], size: int, name: str, bake_type: str, margin: int = BAKE_MARGIN_PX) -> bpy.types.Image:
    image = bpy.data.images.new(name, size, size, alpha=True, float_buffer=True)
    image.generated_color = (0.0, 0.0, 0.0, 0.0)
    nodes_to_remove = []
    for material in {slot.material for obj in objects for slot in obj.material_slots if slot.material}:
        node = material.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        for other in material.node_tree.nodes:
            other.select = False
        node.select = True
        material.node_tree.nodes.active = node
        nodes_to_remove.append((material, node))

    _select_only(objects)
    if bake_type == "DIFFUSE":
        bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, uv_layer=UV_LIGHTMAP, margin=margin, use_clear=True)
    else:
        bpy.ops.object.bake(type=bake_type, uv_layer=UV_LIGHTMAP, margin=margin, use_clear=True)

    for material, node in nodes_to_remove:
        material.node_tree.nodes.remove(node)
    return image


def save_lightmap(image: bpy.types.Image, path: str, ao: bpy.types.Image | None = None) -> float:
    """Write the float lightmap as an sRGB-encoded 8-bit PNG. Returns the intensity factor.

    decoded_linear_texel * intensity = baked value (radiance divided by surface color).
    """
    width, height = image.size
    pixels = numpy.empty(width * height * 4, dtype=numpy.float32)
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(-1, 4)
    rgb, alpha = pixels[:, :3], pixels[:, 3]
    covered = alpha > 0.5
    if not covered.any():
        raise RuntimeError("the lightmap bake produced no pixels")
    if ao is not None:
        occlusion = numpy.empty(width * height * 4, dtype=numpy.float32)
        ao.pixels.foreach_get(occlusion)
        open_share = numpy.clip(occlusion.reshape(-1, 4)[:, 0], 0.0, 1.0)
        rgb = rgb * (1.0 - AO_STRENGTH * (1.0 - open_share))[:, None]

    peak = float(numpy.percentile(rgb[covered].max(axis=1), 99.8))
    intensity = max(1.0, peak / 0.98)
    scaled = numpy.clip(rgb / intensity, 0.0, 1.0)
    # Blend smoothly towards the fill value as a texel approaches "no light at all". A hard
    # threshold would turn the noise of very dark faces (furniture close to a wall) into speckle.
    darkness = numpy.clip(1.0 - rgb.max(axis=1) / HIDDEN_THRESHOLD, 0.0, 1.0)[:, None] ** 2
    scaled = scaled + (HIDDEN_FILL - scaled) * darkness
    scaled[~covered] = HIDDEN_FILL
    encoded = numpy.where(scaled <= 0.0031308, scaled * 12.92, 1.055 * numpy.power(scaled, 1 / 2.4) - 0.055)

    out = bpy.data.images.new("lightmap_png", width, height, alpha=False, float_buffer=False)
    out.colorspace_settings.name = "sRGB"
    out.pixels.foreach_set(numpy.concatenate([encoded, numpy.ones((encoded.shape[0], 1), dtype=numpy.float32)], axis=1).astype(numpy.float32).ravel())
    out.filepath_raw = path
    out.file_format = "PNG"
    out.save()
    bpy.data.images.remove(out)
    return round(intensity, 4)


def render_preview(path: str, bounds_min: tuple[float, float, float], bounds_max: tuple[float, float, float], azimuth: float = 45.0, elevation: float = 35.0, resolution: tuple[int, int] = (1600, 1200)) -> None:
    """Render an isometric still with Cycles, using the same camera convention as the viewer."""
    scene = bpy.context.scene
    center = (Vector(bounds_min) + Vector(bounds_max)) / 2
    radius = (Vector(bounds_max) - Vector(bounds_min)).length / 2
    az, el = math.radians(azimuth), math.radians(elevation)
    # Viewer convention (glTF): offset = (sin az cos el, sin el, cos az cos el). In house coords: (x, -z, y).
    offset = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))

    camera_data = bpy.data.cameras.new("preview_camera")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = radius * 2.15
    camera_data.clip_end = radius * 10 + 100
    camera = bpy.data.objects.new("preview_camera", camera_data)
    scene.collection.objects.link(camera)
    camera.location = center + offset * (radius * 4 + 10)
    camera.rotation_euler = offset.to_track_quat("Z", "Y").to_euler()
    scene.camera = camera

    scene.render.resolution_x, scene.render.resolution_y = resolution
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(camera)
