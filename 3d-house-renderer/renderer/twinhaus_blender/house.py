"""Builds the static house scene (walls, floors, windows, furniture) from house.json."""

from __future__ import annotations

import math

import bpy

from houselib.geometry import floor_node, floor_thickness, furniture_node, house_bounds, polygon_area, room_node, wall_segments
from twinhaus_blender.decor import build_decor
from twinhaus_blender.furniture import build_furniture
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import add_uv_layers, assign_material, mesh_from_prisms, new_empty, new_object

GLASS_THICKNESS = 0.03
GROUND_MARGIN = 3.5  # meters of ground around the house; must exceed the longest shadow
GROUND_NODE = "ground"


class HouseScene:
    """The objects of a built house, grouped by what the later steps need."""

    def __init__(self) -> None:
        self.root: bpy.types.Object | None = None
        self.static: list[bpy.types.Object] = []  # baked: walls, floors, furniture
        self.glass: list[bpy.types.Object] = []  # not baked, does not cast shadows
        self.ground: bpy.types.Object | None = None  # catches the shadow of the house; baked


def _tag(obj: bpy.types.Object, kind: str, **extra: str) -> None:
    """Custom properties are exported as glTF node extras."""
    obj["twinhaus_kind"] = kind
    for key, value in extra.items():
        obj[key] = value


def build_house(house: dict) -> HouseScene:
    render = house.get("render", {})
    materials = MaterialLibrary(render.get("palette"), render.get("patternRotation"))
    scene = HouseScene()
    scene.root = new_empty("house")
    walls_root = new_empty("walls", scene.root)

    segments = wall_segments(house)
    for segment in segments:
        if not segment.pieces:
            continue
        # Slot 0 is the wall's own material (top, reveals); each side takes the finish of the room it faces.
        names = [segment.material]
        for piece in segment.pieces:
            for name in (piece.right, piece.left):
                if name and name not in names:
                    names.append(name)
        # Footprint edge order is: right side, far end, left side, near end.
        side_slots = [[names.index(piece.right or segment.material), 0, names.index(piece.left or segment.material), 0] for piece in segment.pieces]
        mesh = mesh_from_prisms(segment.node, [(piece.quad, piece.z0, piece.z1) for piece in segment.pieces], side_slots)
        obj = new_object(segment.node, mesh)
        obj.parent = walls_root
        add_uv_layers(mesh)
        for name in names:  # note: materials.clear() would reset the per-face slots

            obj.data.materials.append(materials.get(name))
        _tag(obj, "wall", wallId=segment.wall_id)
        scene.static.append(obj)

        for opening in segment.openings:
            is_window = opening.node.startswith("window_")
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
        mesh, specs, main_material = build_furniture(item)
        obj = new_object(furniture_node(item["id"]), mesh)
        obj.parent = room_roots[item["roomId"]]
        obj.location = tuple(item["position"])
        obj.rotation_euler = (0.0, 0.0, math.radians(item.get("rotation", 0.0)))
        add_uv_layers(mesh)
        for spec in specs:
            obj.data.materials.append(materials.resolve(spec, main_material, item.get("color")))
        _tag(obj, "furniture", roomId=item["roomId"], furnitureType=item["type"])
        scene.static.append(obj)

    rooms = {room["id"]: room for room in house["rooms"]}
    for item in house.get("decor", []):
        mesh = build_decor(item, segments, rooms)
        obj = new_object(f"decor_{item['id']}", mesh)
        obj.parent = room_roots[item["roomId"]]
        add_uv_layers(mesh)
        assign_material(obj, materials.get(item["material"]))
        # The viewer fades a painted shape together with the wall it is painted on.
        wall_node = next(s.node for s in segments if s.wall_id == item["wallId"] and s.index == item["segment"])
        _tag(obj, "decor", roomId=item["roomId"], wall=wall_node)
        scene.static.append(obj)

    # Ground: a plane that only exists to receive the soft shadow of the house.
    (x0, y0, z0), (x1, y1, _z1) = house_bounds(house, segments)
    outline = [(x0 - GROUND_MARGIN, y0 - GROUND_MARGIN), (x1 + GROUND_MARGIN, y0 - GROUND_MARGIN), (x1 + GROUND_MARGIN, y1 + GROUND_MARGIN), (x0 - GROUND_MARGIN, y1 + GROUND_MARGIN)]
    ground_mesh = bpy.data.meshes.new(GROUND_NODE)  # one flat face: side faces would show as a dark edge
    ground_mesh.from_pydata([(x, y, z0 - 0.004) for x, y in outline], [], [[0, 1, 2, 3]])
    ground_mesh.update()
    ground = new_object(GROUND_NODE, ground_mesh)
    ground.parent = scene.root
    add_uv_layers(ground_mesh)
    assign_material(ground, materials.get("ground"))
    _tag(ground, "ground")
    scene.static.append(ground)
    scene.ground = ground

    bpy.context.view_layer.update()
    return scene
