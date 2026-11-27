"""Builds the static house scene (walls, floors, windows, furniture) from house.json."""

from __future__ import annotations

import math

import bpy

from houselib.geometry import floor_node, floor_thickness, furniture_node, polygon_area, room_node, wall_segments
from twinhaus_blender.furniture import build_furniture
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import add_uv_layers, assign_material, mesh_from_prisms, new_empty, new_object

GLASS_THICKNESS = 0.03


class HouseScene:
    """The objects of a built house, grouped by what the later steps need."""

    def __init__(self) -> None:
        self.root: bpy.types.Object | None = None
        self.static: list[bpy.types.Object] = []  # baked: walls, floors, furniture
        self.glass: list[bpy.types.Object] = []  # not baked, does not cast shadows


def _tag(obj: bpy.types.Object, kind: str, **extra: str) -> None:
    """Custom properties are exported as glTF node extras."""
    obj["twinhaus_kind"] = kind
    for key, value in extra.items():
        obj[key] = value


def build_house(house: dict) -> HouseScene:
    materials = MaterialLibrary(house.get("render", {}).get("palette"))
    scene = HouseScene()
    scene.root = new_empty("house")
    walls_root = new_empty("walls", scene.root)

    for segment in wall_segments(house):
        if not segment.pieces:
            continue
        mesh = mesh_from_prisms(segment.node, [(piece.quad, piece.z0, piece.z1) for piece in segment.pieces])
        obj = new_object(segment.node, mesh)
        obj.parent = walls_root
        add_uv_layers(mesh)
        assign_material(obj, materials.get(segment.material))
        _tag(obj, "wall", wallId=segment.wall_id)
        scene.static.append(obj)

        for opening in segment.openings:
            is_window = opening.type == "window"
            dx, dy = opening.direction
            nx, ny = -dy, dx
            half_w = opening.width / 2
            half_t = GLASS_THICKNESS / 2 if is_window else opening.thickness / 2
            cx, cy = opening.center
            quad = [
                (cx - dx * half_w - nx * half_t, cy - dy * half_w - ny * half_t),
                (cx + dx * half_w - nx * half_t, cy + dy * half_w - ny * half_t),
                (cx + dx * half_w + nx * half_t, cy + dy * half_w + ny * half_t),
                (cx - dx * half_w + nx * half_t, cy - dy * half_w + ny * half_t),
            ]
            glass_mesh = mesh_from_prisms(opening.node, [(quad, opening.z0, opening.z1)])
            glass = new_object(opening.node, glass_mesh)
            glass.parent = walls_root
            add_uv_layers(glass_mesh)
            if not is_window:  # door or passage: a threshold strip that closes the floor under the wall
                assign_material(glass, materials.get("threshold"))
                _tag(glass, "threshold", openingId=opening.id)
                scene.static.append(glass)
                continue
            assign_material(glass, materials.get("glass"))
            glass.visible_shadow = False
            _tag(glass, "window", openingId=opening.id)
            scene.glass.append(glass)

    thickness = floor_thickness(house)
    room_roots: dict[str, bpy.types.Object] = {}
    for room in house["rooms"]:
        root = new_empty(room_node(room["id"]), scene.root)
        _tag(root, "room", roomId=room["id"])
        room_roots[room["id"]] = root
        polygon = [tuple(map(float, point)) for point in room["polygon"]]
        if polygon_area(polygon) < 0:
            polygon.reverse()
        mesh = mesh_from_prisms(floor_node(room["id"]), [(polygon, -thickness, 0.0)])
        floor = new_object(floor_node(room["id"]), mesh)
        floor.parent = root
        add_uv_layers(mesh)
        assign_material(floor, materials.get(room.get("floorMaterial", "floor_oak")))
        _tag(floor, "floor", roomId=room["id"])
        scene.static.append(floor)

    for item in house.get("furniture", []):
        mesh, material_name = build_furniture(item)
        obj = new_object(furniture_node(item["id"]), mesh)
        obj.parent = room_roots[item["roomId"]]
        obj.location = tuple(item["position"])
        obj.rotation_euler = (0.0, 0.0, math.radians(item.get("rotation", 0.0)))
        add_uv_layers(mesh)
        assign_material(obj, materials.get(material_name, item.get("color")))
        _tag(obj, "furniture", roomId=item["roomId"], furnitureType=item["type"])
        scene.static.append(obj)

    bpy.context.view_layer.update()
    return scene
