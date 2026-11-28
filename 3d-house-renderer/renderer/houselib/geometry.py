"""Geometry derived from house.json: wall pieces, openings, rooms, naming.

Coordinates here are house coordinates (meters, X east, Y north, Z up).
`to_gltf` converts to the glTF space used by manifest.json (+Y up).
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field

EPS = 1e-6
DEFAULT_WALL_HEIGHT = 2.5
DEFAULT_WALL_THICKNESS = 0.2
DEFAULT_FLOOR_THICKNESS = 0.08
DEFAULT_WALL_CUT_HEIGHT = 1.0
THRESHOLD_RISE = 0.006  # door thresholds sit slightly above the floor to avoid coplanar faces
ROOM_WALL_TOLERANCE = 0.15

Point = tuple[float, float]


# --- naming -------------------------------------------------------------------

def wall_node(wall_id: str, segment: int) -> str:
    return f"wall_{wall_id}_{segment}"


def window_node(opening_id: str) -> str:
    return f"window_{opening_id}"


def threshold_node(opening_id: str) -> str:
    return f"threshold_{opening_id}"


def room_node(room_id: str) -> str:
    return f"room_{room_id}"


def floor_node(room_id: str) -> str:
    return f"floor_{room_id}"


def furniture_node(furniture_id: str) -> str:
    return f"furniture_{furniture_id}"


# --- small vector helpers -----------------------------------------------------

def _sub(a: Point, b: Point) -> Point:
    return (a[0] - b[0], a[1] - b[1])


def _add(a: Point, b: Point) -> Point:
    return (a[0] + b[0], a[1] + b[1])


def _mul(a: Point, k: float) -> Point:
    return (a[0] * k, a[1] * k)


def _dot(a: Point, b: Point) -> float:
    return a[0] * b[0] + a[1] * b[1]


def _length(a: Point) -> float:
    return math.hypot(a[0], a[1])


def _unit(a: Point) -> Point:
    length = _length(a)
    if length < EPS:
        raise ValueError("zero-length wall segment")
    return (a[0] / length, a[1] / length)


def _left(d: Point) -> Point:
    return (-d[1], d[0])


def to_gltf(x: float, y: float, z: float = 0.0) -> list[float]:
    """house (x, y, z-up) -> glTF (x, y-up, z)."""
    return [round(x, 5), round(z, 5), round(-y, 5) + 0.0]


# --- data classes -------------------------------------------------------------

@dataclass
class Piece:
    """A vertical prism: quad footprint (counter-clockwise) between z0 and z1."""

    quad: list[Point]
    z0: float
    z1: float
    left: str = ""  # material of the face on the +normal side of the wall
    right: str = ""  # material of the face on the -normal side
    plain: bool = False  # True for window frames: keeps the wall's own material on all faces


@dataclass
class ResolvedOpening:
    id: str
    type: str
    node: str
    center: Point
    direction: Point
    width: float
    thickness: float
    z0: float
    z1: float


@dataclass
class WallSegment:
    node: str
    wall_id: str
    index: int
    start: Point
    end: Point
    direction: Point
    normal: Point
    thickness: float
    top: float
    material: str
    pieces: list[Piece] = field(default_factory=list)
    openings: list[ResolvedOpening] = field(default_factory=list)
    # The part of the wall that the cut removes, up to the real wall height, with the openings
    # left open. Never shown: it keeps baked lamp light inside the rooms.
    upper: list[Piece] = field(default_factory=list)

    @property
    def length(self) -> float:
        return _length(_sub(self.end, self.start))

    @property
    def center(self) -> Point:
        return _mul(_add(self.start, self.end), 0.5)


# --- settings -----------------------------------------------------------------

def wall_cut_height(house: dict) -> float:
    return float(house.get("render", {}).get("wallCutHeight", DEFAULT_WALL_CUT_HEIGHT))


def floor_thickness(house: dict) -> float:
    return float(house.get("defaults", {}).get("floorThickness", DEFAULT_FLOOR_THICKNESS))


def _wall_thickness(house: dict, wall: dict) -> float:
    return float(wall.get("thickness", house.get("defaults", {}).get("wallThickness", DEFAULT_WALL_THICKNESS)))


def _wall_height(house: dict, wall: dict) -> float:
    return float(wall.get("height", house.get("defaults", {}).get("wallHeight", DEFAULT_WALL_HEIGHT)))


# --- walls --------------------------------------------------------------------

BASEBOARD_HEIGHT = 0.07
BASEBOARD_PROUD = 0.012  # how far a skirting board stands out from the wall
CASING_WIDTH = 0.045  # door frame profile
CASING_PROUD = 0.016
FRAME_WIDTH = 0.05  # visible width of a window frame profile
FRAME_DEPTH = 0.45  # share of the wall thickness the frame occupies, centered


def _segment_cut(wall: dict, index: int, default: float) -> float:
    """Cut height of one wall segment: segmentCutHeights > wall cutHeight > render.wallCutHeight."""
    per_segment = wall.get("segmentCutHeights", {})
    if str(index) in per_segment:
        return float(per_segment[str(index)])
    return float(wall.get("cutHeight", default))


def _raw_segments(house: dict) -> list[tuple[dict, int, Point, Point]]:
    result = []
    for wall in house.get("walls", []):
        points = [tuple(map(float, point)) for point in wall["points"]]
        count = len(points) if wall.get("closed") else len(points) - 1
        for index in range(count):
            result.append((wall, index, points[index], points[(index + 1) % len(points)]))
    return result


def _trim_free_end(house: dict, wall: dict, end: Point, outward: Point, all_segments: list) -> float:
    """How far to pull a free wall end back so it stops at the face of the wall it meets."""
    best = 0.0
    for other_wall, _index, p, q in all_segments:
        if other_wall is wall:
            continue
        other_dir = _unit(_sub(q, p))
        other_normal = _left(other_dir)
        half = _wall_thickness(house, other_wall) / 2
        along = _dot(_sub(end, p), other_dir)
        if along < -EPS or along > _length(_sub(q, p)) + EPS:
            continue
        distance = _dot(_sub(end, p), other_normal)
        if abs(distance) > half + EPS:
            continue
        approach = _dot(outward, other_normal)
        if abs(approach) < 0.2:  # nearly parallel walls: leave as is
            continue
        trim = (distance + math.copysign(half, approach)) / approach
        if abs(trim) > abs(best):
            best = trim
    return best


def _miter(n1: Point, n2: Point, half: float) -> Point | None:
    denominator = 1.0 + _dot(n1, n2)
    if denominator < 0.05:  # near 180 degree fold: no usable miter
        return None
    return _mul(_add(n1, n2), half / denominator)


def wall_segments(house: dict) -> list[WallSegment]:
    """Resolve every wall segment into prisms, with corners mitred and openings cut out."""
    raw = _raw_segments(house)
    cut = wall_cut_height(house)
    base = -floor_thickness(house)
    openings_by_segment: dict[tuple[str, int], list[dict]] = {}
    for opening in house.get("openings", []):
        openings_by_segment.setdefault((opening["wallId"], opening["segment"]), []).append(opening)

    segments: list[WallSegment] = []
    for wall in house.get("walls", []):
        points = [tuple(map(float, point)) for point in wall["points"]]
        closed = bool(wall.get("closed"))
        count = len(points) if closed else len(points) - 1
        half = _wall_thickness(house, wall) / 2
        top = min(_wall_height(house, wall), cut)
        directions = [_unit(_sub(points[(i + 1) % len(points)], points[i])) for i in range(count)]
        normals = [_left(d) for d in directions]

        for index in range(count):
            top = min(_wall_height(house, wall), _segment_cut(wall, index, cut))
            a, b = points[index], points[(index + 1) % len(points)]
            direction, normal = directions[index], normals[index]
            trim_start = 0.0

            has_prev = closed or index > 0
            has_next = closed or index < count - 1
            miter_start = _miter(normals[index - 1], normal, half) if has_prev else None
            miter_end = _miter(normal, normals[(index + 1) % count], half) if has_next else None

            if not has_prev:
                trim_start = _trim_free_end(house, wall, a, _mul(direction, -1), raw)
                a = _add(a, _mul(direction, trim_start))
            if not has_next:
                trim_end = _trim_free_end(house, wall, b, direction, raw)
                b = _sub(b, _mul(direction, trim_end))

            offset = _mul(normal, half)
            start_edge = (_add(a, miter_start), _sub(a, miter_start)) if miter_start else (_add(a, offset), _sub(a, offset))
            end_edge = (_add(b, miter_end), _sub(b, miter_end)) if miter_end else (_add(b, offset), _sub(b, offset))

            segment = WallSegment(
                node=wall_node(wall["id"], index),
                wall_id=wall["id"],
                index=index,
                start=a,
                end=b,
                direction=direction,
                normal=normal,
                thickness=half * 2,
                top=top,
                material=wall.get("material", "wall_white"),
            )
            length = segment.length
            probe = segment.thickness / 2 + 0.08
            skirt_left = room_at(house, _add(segment.center, _mul(normal, probe))) is not None
            skirt_right = room_at(house, _sub(segment.center, _mul(normal, probe))) is not None

            def edge_at(s: float, a=a, direction=direction, offset=offset) -> tuple[Point, Point]:
                center = _add(a, _mul(direction, s))
                return (_add(center, offset), _sub(center, offset))

            full = _wall_height(house, wall)

            def add_upper(left_edge, right_edge, z0: float, z1: float, segment=segment) -> None:
                (l0, r0), (l1, r1) = left_edge, right_edge
                if z1 - z0 < EPS or (_length(_sub(l1, l0)) < EPS and _length(_sub(r1, r0)) < EPS):
                    return
                segment.upper.append(Piece([r0, r1, l1, l0], z0, z1, plain=True))

            def add_piece(left_edge, right_edge, z0: float, z1: float, segment=segment, skirt_left=skirt_left, skirt_right=skirt_right) -> None:
                if z1 - z0 < EPS:
                    return
                (l0, r0), (l1, r1) = left_edge, right_edge
                if _length(_sub(l1, l0)) < EPS and _length(_sub(r1, r0)) < EPS:
                    return
                segment.pieces.append(Piece([r0, r1, l1, l0], z0, z1))
                if z0 <= EPS and z1 >= BASEBOARD_HEIGHT * 2 and (skirt_left or skirt_right):
                    # a wall piece that stands on the floor: skirting on every side that faces a room
                    out_l = _mul(segment.normal, BASEBOARD_PROUD if skirt_left else -0.002)
                    out_r = _mul(segment.normal, BASEBOARD_PROUD if skirt_right else -0.002)
                    segment.pieces.append(Piece([_sub(r0, out_r), _sub(r1, out_r), _add(l1, out_l), _add(l0, out_l)], 0.0, BASEBOARD_HEIGHT, plain=True))

            cursor = start_edge
            spans = []
            for opening in openings_by_segment.get((wall["id"], index), []):
                center_s = float(opening["position"]) - trim_start
                s0, s1 = center_s - opening["width"] / 2, center_s + opening["width"] / 2
                if s0 < half - EPS or s1 > length - half + EPS:
                    raise ValueError(
                        f"opening '{opening['id']}' does not fit on wall '{wall['id']}' segment {index} "
                        f"(needs {s0:.3f}..{s1:.3f} m, usable {half:.3f}..{length - half:.3f} m)"
                    )
                spans.append((s0, s1, opening))
            spans.sort(key=lambda span: span[0])
            for (s0, s1, opening), following in zip(spans, [*spans[1:], None]):
                if following and following[0] < s1 - EPS:
                    raise ValueError(f"openings '{opening['id']}' and '{following[2]['id']}' overlap")
                e0, e1 = edge_at(s0), edge_at(s1)
                add_piece(cursor, e0, base, top)
                add_upper(cursor, e0, top, full)
                sill = float(opening["sillHeight"])
                head = sill + float(opening["height"])
                add_upper(e0, e1, top, min(sill, full))  # a sill above the cut
                add_upper(e0, e1, max(head, top), full)  # the wall over the opening
                if sill > EPS:  # a wall piece ending exactly at floor level would be coplanar with the floor
                    add_piece(e0, e1, base, min(sill, top))
                add_piece(e0, e1, head, top)
                kind = opening["type"]
                center = _add(a, _mul(direction, (s0 + s1) / 2))
                if kind in ("window", "glass_door"):
                    glass_bottom = sill if kind == "window" else THRESHOLD_RISE
                    glass_top = min(head, top)
                    recess = _mul(normal, half * FRAME_DEPTH)

                    def bar(sa: float, sb: float, z0: float, z1: float, a=a, direction=direction, recess=recess, segment=segment) -> None:
                        if z1 - z0 < EPS or sb - sa < EPS:
                            return
                        ca, cb = _add(a, _mul(direction, sa)), _add(a, _mul(direction, sb))
                        segment.pieces.append(Piece([_sub(ca, recess), _sub(cb, recess), _add(cb, recess), _add(ca, recess)], z0, z1, plain=True))

                    if glass_top - glass_bottom > FRAME_WIDTH * 2:
                        bar(s0, s0 + FRAME_WIDTH, glass_bottom, glass_top)
                        bar(s1 - FRAME_WIDTH, s1, glass_bottom, glass_top)
                        bar(s0 + FRAME_WIDTH, s1 - FRAME_WIDTH, glass_bottom, glass_bottom + FRAME_WIDTH)
                        if head <= top + EPS:
                            bar(s0 + FRAME_WIDTH, s1 - FRAME_WIDTH, glass_top - FRAME_WIDTH, glass_top)
                        if s1 - s0 > 1.3:
                            middle = (s0 + s1) / 2
                            bar(middle - FRAME_WIDTH / 2, middle + FRAME_WIDTH / 2, glass_bottom + FRAME_WIDTH, glass_top - (FRAME_WIDTH if head <= top + EPS else 0.0))

                def resolved(node: str, z0: float, z1: float, kind=kind, center=center, opening=opening) -> ResolvedOpening:
                    return ResolvedOpening(id=opening["id"], type=kind, node=node, center=center, direction=direction,
                                           width=float(opening["width"]), thickness=half * 2, z0=z0, z1=z1)

                if kind == "door":  # a door frame on both sides of the gap
                    casing = _mul(normal, half + CASING_PROUD)
                    for sa, sb in ((s0, s0 + CASING_WIDTH), (s1 - CASING_WIDTH, s1)):
                        ca, cb = _add(a, _mul(direction, sa)), _add(a, _mul(direction, sb))
                        segment.pieces.append(Piece([_sub(ca, casing), _sub(cb, casing), _add(cb, casing), _add(ca, casing)], base, top, plain=True))
                # Glass: windows from the sill up, glazed doors from the floor up (cut at the wall top).
                glass_from = sill if kind == "window" else THRESHOLD_RISE
                if kind in ("window", "glass_door") and min(head, top) - glass_from > EPS:
                    segment.openings.append(resolved(window_node(opening["id"]), glass_from, min(head, top)))
                # Threshold: closes the floor under the wall for everything one can walk through.
                if kind in ("door", "passage", "glass_door"):
                    segment.openings.append(resolved(threshold_node(opening["id"]), base, THRESHOLD_RISE))
                cursor = e1
            add_piece(cursor, end_edge, base, top)
            add_upper(cursor, end_edge, top, full)
            _apply_finishes(house, wall, segment)
            segments.append(segment)
    return segments


# --- wall finishes ------------------------------------------------------------
# Each side of a wall segment takes the finish of the room it faces. A finish is a material
# name, or bands from the floor up: [{"upTo": 0.95, "material": "a"}, {"material": "b"}].

DEFAULT_EXTERIOR_MATERIAL = "wall_exterior"


def point_in_polygon(point: Point, polygon: list[Point]) -> bool:
    x, y = point
    inside = False
    for i, (x0, y0) in enumerate(polygon):
        x1, y1 = polygon[(i + 1) % len(polygon)]
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            inside = not inside
    return inside


def room_at(house: dict, point: Point) -> dict | None:
    for room in house.get("rooms", []):
        if point_in_polygon(point, [tuple(map(float, p)) for p in room["polygon"]]):
            return room
    return None


def _bands(finish, fallback: str) -> list[tuple[float, str]]:
    """Normalize a finish to [(upTo, material), ...] sorted by height, last band open-ended."""
    if finish is None:
        return [(math.inf, fallback)]
    if isinstance(finish, str):
        return [(math.inf, finish)]
    bands = [(float(band.get("upTo", math.inf)), band["material"]) for band in finish]
    return sorted(bands, key=lambda band: band[0])


def side_finish(house: dict, wall: dict, segment: WallSegment, side: int) -> list[tuple[float, str]]:
    """Finish bands of one side of a wall segment (side = +1 for the normal side, -1 for the other)."""
    probe = _add(segment.center, _mul(segment.normal, side * (segment.thickness / 2 + 0.08)))
    room = room_at(house, probe)
    if room is None:
        return _bands(house.get("render", {}).get("exteriorWallMaterial"), DEFAULT_EXTERIOR_MATERIAL)
    for override in room.get("wallOverrides", []):
        if override["wallId"] == segment.wall_id and override["segment"] == segment.index:
            return _bands(override["finish"], segment.material)
    return _bands(room.get("wallFinish"), segment.material)


def _material_at(bands: list[tuple[float, str]], z: float) -> str:
    for up_to, material in bands:
        if z < up_to:
            return material
    return bands[-1][1]


def _apply_finishes(house: dict, wall: dict, segment: WallSegment) -> None:
    """Split the pieces of a segment at band heights and give each side its material."""
    left = side_finish(house, wall, segment, +1)
    right = side_finish(house, wall, segment, -1)
    cuts = sorted({up_to for up_to, _ in [*left, *right] if up_to != math.inf})
    result: list[Piece] = []
    for piece in segment.pieces:
        if piece.plain:
            result.append(piece)
            continue
        levels = [piece.z0, *[cut for cut in cuts if piece.z0 + EPS < cut < piece.z1 - EPS], piece.z1]
        for z0, z1 in zip(levels, levels[1:]):
            middle = (max(z0, 0.0) + z1) / 2
            result.append(Piece(piece.quad, z0, z1, _material_at(left, middle), _material_at(right, middle)))
    segment.pieces = result


# --- rooms --------------------------------------------------------------------

def polygon_area(polygon: list[Point]) -> float:
    """Signed area; positive when counter-clockwise."""
    total = 0.0
    for i, (x0, y0) in enumerate(polygon):
        x1, y1 = polygon[(i + 1) % len(polygon)]
        total += x0 * y1 - x1 * y0
    return total / 2


def polygon_centroid(polygon: list[Point]) -> Point:
    area = polygon_area(polygon)
    if abs(area) < EPS:
        xs, ys = zip(*polygon)
        return (sum(xs) / len(xs), sum(ys) / len(ys))
    cx = cy = 0.0
    for i, (x0, y0) in enumerate(polygon):
        x1, y1 = polygon[(i + 1) % len(polygon)]
        cross = x0 * y1 - x1 * y0
        cx += (x0 + x1) * cross
        cy += (y0 + y1) * cross
    return (cx / (6 * area), cy / (6 * area))


def polygon_bounds(polygon: list[Point]) -> tuple[Point, Point]:
    xs, ys = zip(*polygon)
    return (min(xs), min(ys)), (max(xs), max(ys))


def _distance_to_segment(point: Point, a: Point, b: Point) -> float:
    ab = _sub(b, a)
    denominator = _dot(ab, ab)
    t = 0.0 if denominator < EPS else max(0.0, min(1.0, _dot(_sub(point, a), ab) / denominator))
    return _length(_sub(point, _add(a, _mul(ab, t))))


def _distance_to_outline(point: Point, polygon: list[Point]) -> float:
    return min(_distance_to_segment(point, polygon[i], polygon[(i + 1) % len(polygon)]) for i in range(len(polygon)))


def room_wall_nodes(room: dict, segments: list[WallSegment]) -> list[str]:
    """Wall and window nodes that border a room (a wall segment running along the room outline)."""
    polygon = [tuple(map(float, point)) for point in room["polygon"]]
    nodes: list[str] = []
    for segment in segments:
        samples = [_add(segment.start, _mul(_sub(segment.end, segment.start), t)) for t in (0.2, 0.35, 0.5, 0.65, 0.8)]
        near = sum(1 for sample in samples if _distance_to_outline(sample, polygon) <= segment.thickness / 2 + ROOM_WALL_TOLERANCE)
        if near >= 2:
            nodes.append(segment.node)
            nodes.extend(
                opening.node
                for opening in segment.openings
                if _distance_to_outline(opening.center, polygon) <= segment.thickness / 2 + ROOM_WALL_TOLERANCE
            )
    return nodes


def house_bounds(house: dict, segments: list[WallSegment] | None = None) -> tuple[list[float], list[float]]:
    """Axis-aligned bounds of the built house in house coordinates: ([minx, miny, minz], [maxx, maxy, maxz])."""
    segments = segments if segments is not None else wall_segments(house)
    xs: list[float] = []
    ys: list[float] = []
    top = 0.0
    for segment in segments:
        top = max(top, segment.top)
        for piece in segment.pieces:
            for x, y in piece.quad:
                xs.append(x)
                ys.append(y)
    for room in house.get("rooms", []):
        for x, y in room["polygon"]:
            xs.append(float(x))
            ys.append(float(y))
    for item in house.get("furniture", []):
        top = max(top, item["position"][2] + item["size"][2])
    return [min(xs), min(ys), -floor_thickness(house)], [max(xs), max(ys), top]


# --- consistency checks beyond the JSON schema --------------------------------

def check_references(house: dict) -> list[str]:
    """Return human-readable problems: duplicate ids, dangling references, bad opening placement."""
    problems: list[str] = []
    for key in ("walls", "openings", "rooms", "furniture", "devices"):
        seen: set[str] = set()
        for item in house.get(key, []):
            if item["id"] in seen:
                problems.append(f"{key}: duplicate id '{item['id']}'")
            seen.add(item["id"])
    walls = {wall["id"]: wall for wall in house.get("walls", [])}
    rooms = {room["id"] for room in house.get("rooms", [])}
    for opening in house.get("openings", []):
        wall = walls.get(opening["wallId"])
        if wall is None:
            problems.append(f"opening '{opening['id']}': unknown wallId '{opening['wallId']}'")
            continue
        count = len(wall["points"]) if wall.get("closed") else len(wall["points"]) - 1
        if opening["segment"] >= count:
            problems.append(f"opening '{opening['id']}': wall '{wall['id']}' has no segment {opening['segment']}")
    for key in ("furniture", "devices"):
        for item in house.get(key, []):
            if item["roomId"] not in rooms:
                problems.append(f"{key} '{item['id']}': unknown roomId '{item['roomId']}'")
    for room in house.get("rooms", []):
        if abs(polygon_area([tuple(point) for point in room["polygon"]])) < 0.01:
            problems.append(f"room '{room['id']}': polygon has no area")
    if not problems:
        try:
            wall_segments(house)
        except ValueError as error:
            problems.append(str(error))
    return problems
