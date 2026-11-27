"""Mesh construction helpers: prisms, polygons, bevelled boxes, cylinders, lathed shapes, rods, spheres."""

from __future__ import annotations

import math

import bmesh
import bpy
from mathutils import Matrix, Vector

UV_BASE = "UVMap"
UV_LIGHTMAP = "Lightmap"
SMOOTH_ANGLE = math.radians(40)


def new_object(name: str, mesh: bpy.types.Mesh | None, collection: bpy.types.Collection | None = None) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, mesh)
    (collection or bpy.context.scene.collection).objects.link(obj)
    return obj


def new_empty(name: str, parent: bpy.types.Object | None = None) -> bpy.types.Object:
    empty = new_object(name, None)
    empty.empty_display_size = 0.1
    if parent is not None:
        empty.parent = parent
    return empty


def mesh_from_prisms(
    name: str,
    prisms: list[tuple[list[tuple[float, float]], float, float]],
    side_slots: list[list[int]] | None = None,
) -> bpy.types.Mesh:
    """Build one mesh from vertical prisms given as (counter-clockwise footprint, z0, z1).

    `side_slots` optionally gives, per prism, the material slot of each side face (in footprint
    edge order). Top and bottom faces use slot 0.
    """
    vertices: list[tuple[float, float, float]] = []
    faces: list[list[int]] = []
    slots: list[int] = []
    for index, (footprint, z0, z1) in enumerate(prisms):
        slots.extend([0, 0, *(side_slots[index] if side_slots else [0] * len(footprint))])
        count = len(footprint)
        base = len(vertices)
        vertices.extend((x, y, z0) for x, y in footprint)
        vertices.extend((x, y, z1) for x, y in footprint)
        faces.append([base + count + i for i in range(count)])
        faces.append([base + i for i in reversed(range(count))])
        for i in range(count):
            j = (i + 1) % count
            faces.append([base + i, base + j, base + count + j, base + count + i])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    if side_slots:
        mesh.polygons.foreach_set("material_index", slots)
    mesh.validate()
    mesh.update()
    return mesh


def bevelled_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    bevel: float = 0.0,
    rotation_z: float = 0.0,
    tilt_x: float = 0.0,
    tilt_y: float = 0.0,
) -> None:
    """Add a box to `bm`. `center` is the center of the box; angles are radians (tilt first, then turn around Z)."""
    rotation = Matrix.Rotation(rotation_z, 4, "Z") @ Matrix.Rotation(tilt_y, 4, "Y") @ Matrix.Rotation(tilt_x, 4, "X")
    matrix = Matrix.Translation(Vector(center)) @ rotation @ Matrix.Diagonal(Vector((*size, 1.0)))
    created = bmesh.ops.create_cube(bm, size=1.0, matrix=matrix)
    if bevel > 0:
        limit = min(size) * 0.45
        edges = list({edge for vert in created["verts"] for edge in vert.link_edges})
        bmesh.ops.bevel(bm, geom=edges, offset=min(bevel, limit), segments=2, profile=0.5, affect="EDGES")


def cylinder(bm: bmesh.types.BMesh, radius_bottom: float, radius_top: float, height: float, base_center: tuple[float, float, float], segments: int = 24) -> None:
    """Add a capped cylinder or cone frustum standing on `base_center`."""
    x, y, z = base_center
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius_bottom,
        radius2=radius_top,
        depth=height,
        matrix=Matrix.Translation(Vector((x, y, z + height / 2))),
    )


def lathe(
    bm: bmesh.types.BMesh,
    profile: list[tuple[float, float]],
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 24,
    ripple: float = 0.0,
) -> None:
    """Add a surface of revolution around the vertical axis through `center`.

    `profile` lists (radius, z) from one end to the other. A radius of 0 closes that end in a
    point; a profile that returns to its first point makes a ring. `ripple` moves every second
    segment in and out by that amount: the strands of a woven shade.
    """
    cx, cy, cz = center
    rings = []
    for radius, z in profile:
        if radius <= 1e-6:
            rings.append([bm.verts.new((cx, cy, cz + z))])
            continue
        ring = []
        for index in range(segments):
            angle = 2 * math.pi * index / segments
            reach = radius + (ripple if index % 2 else -ripple)
            ring.append(bm.verts.new((cx + reach * math.cos(angle), cy + reach * math.sin(angle), cz + z)))
        rings.append(ring)
    for lower, upper in zip(rings, rings[1:]):
        if len(lower) == 1 and len(upper) == 1:
            continue
        for index in range(segments):
            following = (index + 1) % segments
            if len(lower) == 1:
                bm.faces.new((lower[0], upper[index], upper[following]))
            elif len(upper) == 1:
                bm.faces.new((lower[index], lower[following], upper[0]))
            else:
                bm.faces.new((lower[index], lower[following], upper[following], upper[index]))


def tube(
    bm: bmesh.types.BMesh,
    start: tuple[float, float, float],
    end: tuple[float, float, float],
    radius: float,
    radius_end: float | None = None,
    segments: int = 8,
) -> None:
    """Add a capped rod between two points, in any direction (a leg, a cord, a tilted arm)."""
    a, b = Vector(start), Vector(end)
    axis = b - a
    rotation = Vector((0.0, 0.0, 1.0)).rotation_difference(axis).to_matrix().to_4x4()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius if radius_end is None else radius_end,
        depth=axis.length,
        matrix=Matrix.Translation((a + b) / 2) @ rotation,
    )


def sphere(
    bm: bmesh.types.BMesh,
    radius: float,
    center: tuple[float, float, float],
    segments: int = 16,
    rings: int = 10,
    scale: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> None:
    """Add a sphere, or with `scale` an ellipsoid (a bulb, a knob)."""
    matrix = Matrix.Translation(Vector(center)) @ Matrix.Diagonal(Vector((*scale, 1.0)))
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=rings, radius=radius, matrix=matrix)


def finish_bmesh(bm: bmesh.types.BMesh, name: str) -> bpy.types.Mesh:
    """Convert to a mesh with smooth shading on soft edges and sharp shading on hard ones."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for face in bm.faces:
        face.smooth = True
    for edge in bm.edges:
        angle = edge.calc_face_angle(math.pi)
        edge.smooth = angle < SMOOTH_ANGLE
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    return mesh


def add_uv_layers(mesh: bpy.types.Mesh) -> None:
    """Create TEXCOORD_0 (box projection in meters, for tiling textures) and the lightmap layer."""
    base = mesh.uv_layers.get(UV_BASE) or mesh.uv_layers.new(name=UV_BASE)
    for polygon in mesh.polygons:
        normal = polygon.normal
        axis = max(range(3), key=lambda i: abs(normal[i]))
        for loop_index in polygon.loop_indices:
            co = mesh.vertices[mesh.loops[loop_index].vertex_index].co
            if axis == 2:
                uv = (co.x, co.y)
            elif axis == 0:
                uv = (co.y, co.z)
            else:
                uv = (co.x, co.z)
            base.data[loop_index].uv = uv
    if mesh.uv_layers.get(UV_LIGHTMAP) is None:
        mesh.uv_layers.new(name=UV_LIGHTMAP)


def assign_material(obj: bpy.types.Object, material: bpy.types.Material) -> None:
    obj.data.materials.clear()
    obj.data.materials.append(material)
