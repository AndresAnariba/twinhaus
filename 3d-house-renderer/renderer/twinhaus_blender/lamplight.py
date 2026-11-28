"""Bakes the light of every lamp into the house: one lightmap channel per lamp.

Like the daylight, lamp light is computed once by Cycles: soft shadows, light bouncing off
walls, ceiling and furniture. The viewer adds each lamp's channel in the lamp's color and
brightness, which costs a texture lookup instead of a light with shadow maps.

The dollhouse has no ceiling and its walls are cut low, so a lamp would light the
neighbouring rooms over the walls. For the lamp bakes only, the missing upper walls and a
ceiling are put back ("blockers"). They are never exported.
"""

from __future__ import annotations

import math

import bpy
import numpy
from mathutils import Vector

from houselib.geometry import WallSegment, house_bounds
from twinhaus_blender.devices import BUILDERS
from twinhaus_blender.lighting import bake_values
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import assign_material, mesh_from_prisms, new_object

# A point light of this power gives a baked value of 0.764 / d^2 on a surface facing it at
# distance d: the light of a lamp with emitter intensity 1 in the viewer.
LAMP_POWER = 30.0
LAMP_MAX = 2.0  # brighter values are clipped: with the surface color they are over white on screen anyway
LAMPS_PER_MAP = 3  # one lamp per color channel
BLOCKER_COLOR = "#e6e3dd"  # upper walls and ceiling: what the lamp light bounces off
CEILING_THICKNESS = 0.05
SOFTNESS_RANGE = (0.03, 0.16)  # radius of the light source in meters; larger is softer shadows
MAP_FILE = "house_lamps_{index}.png"
LAMP_SAMPLES = 160  # a small lamp in a large room needs more samples than daylight from the whole sky
INDIRECT_CLAMP = 1.2  # caps single bright light paths: the denoiser would turn them into blotches on the walls


def build_blockers(house: dict, segments: list[WallSegment]) -> list[bpy.types.Object]:
    """The upper walls and the ceiling, hidden until the lamp bakes."""
    material = MaterialLibrary().get("white_matte", BLOCKER_COLOR)
    blockers = []
    prisms = [(piece.quad, piece.z0, piece.z1) for segment in segments for piece in segment.upper]
    height = max((piece.z1 for segment in segments for piece in segment.upper), default=0.0)
    if prisms:
        walls = new_object("bake_upper_walls", mesh_from_prisms("bake_upper_walls", prisms))
        assign_material(walls, material)
        blockers.append(walls)
    (x0, y0, _z0), (x1, y1, z1) = house_bounds(house, segments)
    top = max(height, z1)
    outline = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    ceiling = new_object("bake_ceiling", mesh_from_prisms("bake_ceiling", [(outline, top, top + CEILING_THICKNESS)]))
    assign_material(ceiling, material)
    blockers.append(ceiling)
    for obj in blockers:
        obj.hide_render = True
    return blockers


def place_devices(house: dict) -> tuple[list[bpy.types.Object], list[dict]]:
    """Build the device models where they stand.

    Returns the objects that cast shadows in the bakes (the bodies of the devices that are
    always visible) and the lamps as {"id", "position", "softness"}: where their light comes
    from. Everything else of the models is removed again.
    """
    casters: list[bpy.types.Object] = []
    lamps: list[dict] = []
    for device in house.get("devices", []):
        builder = BUILDERS.get(device["model"])
        if builder is None:
            raise ValueError(f"device '{device['id']}': unknown model '{device['model']}'")
        before = set(bpy.data.objects)
        builder(MaterialLibrary())
        created = [obj for obj in bpy.data.objects if obj not in before]
        root = next(obj for obj in created if obj.parent is None)
        scale = float(device.get("scale", 1.0))
        root.location = tuple(device["position"])
        root.rotation_euler = (0.0, 0.0, math.radians(device.get("rotation", 0.0)))
        root.scale = (scale, scale, scale)
        bpy.context.view_layer.update()

        emitter = next((obj for obj in created if obj.name.split(".")[0] == "emitter"), None)
        emitter_settings = device.get("emitter", {})
        if device["type"] == "light" and emitter is not None and emitter_settings.get("castsLight", True):
            corners = [emitter.matrix_world @ Vector(corner) for corner in emitter.bound_box]
            low = Vector((min(c.x for c in corners), min(c.y for c in corners), min(c.z for c in corners)))
            high = Vector((max(c.x for c in corners), max(c.y for c in corners), max(c.z for c in corners)))
            size = high - low
            softness = min(SOFTNESS_RANGE[1], max(SOFTNESS_RANGE[0], min(size.x, size.y, size.z) / 2))
            lamps.append({"id": device["id"], "position": tuple((low + high) / 2), "softness": softness})

        # A ceiling device is hidden most of the time, so it throws no shadows. The glowing
        # part of a lamp does not block its own light.
        hidden = device.get("mount") == "ceiling"
        for obj in created:
            if obj.type == "MESH" and not hidden and obj is not emitter:
                world = obj.matrix_world.copy()
                obj.parent = None
                obj.matrix_world = world
                obj.name = f"bake_device_{device['id']}_{obj.name}"
                casters.append(obj)
        for obj in created:
            if obj not in casters:
                bpy.data.objects.remove(obj, do_unlink=True)
    bpy.context.view_layer.update()
    return casters, lamps


def bake_lamps(static: list[bpy.types.Object], lamps: list[dict], blockers: list[bpy.types.Object], size: int) -> list[numpy.ndarray]:
    """Bake each lamp alone, in the dark. Returns one array of baked values (size x size) per lamp."""
    scene = bpy.context.scene
    world = scene.world
    background = next(node for node in world.node_tree.nodes if node.bl_idname == "ShaderNodeBackground")
    daylight = background.inputs["Strength"].default_value
    suns = [obj for obj in scene.objects if obj.type == "LIGHT"]
    background.inputs["Strength"].default_value = 0.0
    for obj in [*suns]:
        obj.hide_render = True
    # Light that reaches a wall by way of a shiny surface (a screen, chrome, a glossy lamp
    # reflector) is rare and very bright per path. Leave it out and clamp the rest.
    cycles = scene.cycles
    previous = (cycles.samples, cycles.caustics_reflective, cycles.caustics_refractive, cycles.sample_clamp_indirect, cycles.blur_glossy)
    cycles.samples = max(cycles.samples, LAMP_SAMPLES)
    cycles.caustics_reflective = False
    cycles.caustics_refractive = False
    cycles.sample_clamp_indirect = INDIRECT_CLAMP
    cycles.blur_glossy = 1.0
    for obj in blockers:
        obj.hide_render = False

    results = []
    for lamp in lamps:
        data = bpy.data.lights.new(f"bake_lamp_{lamp['id']}", "POINT")
        data.energy = LAMP_POWER
        data.color = (1.0, 1.0, 1.0)
        data.shadow_soft_size = lamp["softness"]
        light = bpy.data.objects.new(data.name, data)
        light.location = lamp["position"]
        scene.collection.objects.link(light)
        rgb, covered = bake_values(static, size, f"lamp_{lamp['id']}", margin=max(2, size // 340))
        values = rgb @ numpy.array([0.2126, 0.7152, 0.0722], dtype=numpy.float32)
        values[~covered] = 0.0
        results.append(values)
        bpy.data.objects.remove(light, do_unlink=True)
        bpy.data.lights.remove(data)

    cycles.samples, cycles.caustics_reflective, cycles.caustics_refractive, cycles.sample_clamp_indirect, cycles.blur_glossy = previous
    background.inputs["Strength"].default_value = daylight
    for obj in suns:
        obj.hide_render = False
    for obj in blockers:
        obj.hide_render = True
    return results


def save_lamp_maps(lamps: list[dict], values: list[numpy.ndarray], out_dir: str, size: int) -> dict:
    """Pack the lamps into RGB PNGs, one lamp per channel, stored as the square root of value / LAMP_MAX.

    Returns the report for the manifest: the files and, per lamp, its map and channel.
    """
    report = {"files": [], "max": LAMP_MAX, "texCoord": 1, "lamps": {}}
    for start in range(0, len(lamps), LAMPS_PER_MAP):
        index = start // LAMPS_PER_MAP
        pixels = numpy.zeros((size * size, 4), dtype=numpy.float32)
        pixels[:, 3] = 1.0
        for channel, (lamp, baked) in enumerate(zip(lamps[start : start + LAMPS_PER_MAP], values[start : start + LAMPS_PER_MAP])):
            pixels[:, channel] = numpy.sqrt(numpy.clip(baked / LAMP_MAX, 0.0, 1.0))
            report["lamps"][lamp["id"]] = {"map": index, "channel": channel}
        image = bpy.data.images.new("lamp_png", size, size, alpha=False, float_buffer=False)
        image.colorspace_settings.name = "Non-Color"  # data, not color: store the numbers as they are
        image.pixels.foreach_set(pixels.ravel())
        image.filepath_raw = f"{out_dir}/{MAP_FILE.format(index=index)}"
        image.file_format = "PNG"
        image.save()
        bpy.data.images.remove(image)
        report["files"].append(MAP_FILE.format(index=index))
    return report


def remove_objects(objects: list[bpy.types.Object]) -> None:
    """Delete bake-only objects before the export."""
    for obj in objects:
        bpy.data.objects.remove(obj, do_unlink=True)
