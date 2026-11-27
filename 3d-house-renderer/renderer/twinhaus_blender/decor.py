"""Wall decor: painted shapes that make a room recognizable (for example a scalloped band).

Decor is a thin relief panel placed a few millimeters in front of a wall face, so it never
shares a plane with the wall. Entries come from `decor` in house.json:

    {"id": "x", "type": "scallop_band", "roomId": "room_a", "wallId": "outer", "segment": 2,
     "from": 0.2, "to": 3.8, "height": 0.9, "width": 0.42, "material": "paint_rose", ...}

`from` and `to` are meters along the wall segment, measured from the segment's start point.
"""

from __future__ import annotations

import math

import bmesh
import bpy

from houselib.geometry import WallSegment, polygon_centroid

OFFSET = 0.003
THICKNESS = 0.006
ARC_STEPS = 10


def _scallop_profile(length: float, height: float, width: float) -> list[tuple[float, float]]:
    """Outline (u along the wall, z up) of a band whose top edge is a row of half circles."""
    count = max(1, round(length / width))
    step = length / count
    radius = step / 2
    shoulder = max(0.02, height - radius)
    points = [(0.0, 0.0), (length, 0.0)]
    for index in reversed(range(count)):
        center = (index + 0.5) * step
        for k in range(ARC_STEPS + 1):
            angle = math.pi * k / ARC_STEPS
            points.append((center + radius * math.cos(angle), shoulder + radius * math.sin(angle)))
    cleaned = [points[0]]
    for point in points[1:]:
        if math.dist(point, cleaned[-1]) > 1e-5:
            cleaned.append(point)
    return cleaned


def build_decor(item: dict, segments: list[WallSegment], rooms: dict[str, dict]) -> bpy.types.Mesh:
    if item["type"] != "scallop_band":
        raise ValueError(f"unknown decor type '{item['type']}'")
    segment = next((s for s in segments if s.wall_id == item["wallId"] and s.index == item["segment"]), None)
    if segment is None:
        raise ValueError(f"decor '{item['id']}': wall '{item['wallId']}' has no segment {item['segment']}")

    room = rooms[item["roomId"]]
    cx, cy = polygon_centroid([tuple(map(float, point)) for point in room["polygon"]])
    mx, my = segment.center
    nx, ny = segment.normal
    side = 1.0 if (cx - mx) * nx + (cy - my) * ny > 0 else -1.0
    nx, ny = nx * side, ny * side
    dx, dy = segment.direction
    start = float(item.get("from", 0.0))
    end = float(item.get("to", segment.length))
    face = segment.thickness / 2
    origin = (segment.start[0] + dx * start + nx * face, segment.start[1] + dy * start + ny * face)

    profile = _scallop_profile(end - start, float(item.get("height", 0.9)), float(item.get("width", 0.42)))
    bm = bmesh.new()
    layers = []
    for depth in (OFFSET, OFFSET + THICKNESS):
        layers.append([bm.verts.new((origin[0] + dx * u + nx * depth, origin[1] + dy * u + ny * depth, z)) for u, z in profile])
    bm.faces.new(layers[1])
    bm.faces.new(list(reversed(layers[0])))
    count = len(profile)
    for i in range(count):
        j = (i + 1) % count
        bm.faces.new([layers[0][i], layers[0][j], layers[1][j], layers[1][i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(f"decor_{item['id']}")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    return mesh
