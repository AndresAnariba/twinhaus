"""Build manifest.json (the contract with the app) from house.json and the build report."""

from __future__ import annotations

import datetime
import math

import _paths  # noqa: F401  (sets up sys.path)

from houselib.geometry import floor_node, house_bounds, polygon_bounds, polygon_centroid, room_node, room_wall_nodes, to_gltf, wall_cut_height, wall_segments

SCHEMA_VERSION = "1.3"
GENERATOR = "twinhaus 3d-house-renderer"
DEFAULT_SUN = {"azimuth": 215.0, "elevation": 52.0, "softness": 12.0}  # as in renderer/twinhaus_blender/lighting.py
DEFAULT_AZIMUTH = 45.0
DEFAULT_ELEVATION = 35.0
ROOM_MARGIN = 0.6
HOME_MARGIN = 0.4
DEFAULT_EMITTER = {"range": 3.0, "intensity": 1.0, "defaultColor": "#ffd9a8", "castsLight": True}


def _bounds_gltf(minimum: list[float], maximum: list[float]) -> dict:
    """Convert house-space bounds to glTF space (y and z swap, z flips)."""
    (x0, y0, z0), (x1, y1, z1) = minimum, maximum
    return {"min": [round(x0, 4), round(z0, 4), round(-y1, 4)], "max": [round(x1, 4), round(z1, 4), round(-y0, 4)]}


def build_manifest(house: dict, report: dict) -> dict:
    segments = wall_segments(house)
    cut = wall_cut_height(house)
    bounds_min, bounds_max = house_bounds(house, segments)
    center = [(a + b) / 2 for a, b in zip(bounds_min, bounds_max)]
    home_radius = math.dist(bounds_min, bounds_max) / 2 + HOME_MARGIN

    rooms = []
    for room in house["rooms"]:
        polygon = [tuple(map(float, point)) for point in room["polygon"]]
        (x0, y0), (x1, y1) = polygon_bounds(polygon)
        cx, cy = polygon_centroid(polygon)
        entry = {
            "id": room["id"],
            "name": room["name"],
            "node": room_node(room["id"]),
            "floorNode": floor_node(room["id"]),
            "bounds": _bounds_gltf([x0, y0, 0.0], [x1, y1, cut]),
            "polygon": [[round(x, 4), round(-y, 4) + 0.0] for x, y in polygon],
            "camera": {"target": to_gltf(cx, cy, cut * 0.4), "radius": round(math.hypot(x1 - x0, y1 - y0) / 2 + ROOM_MARGIN, 4)},
            "walls": room_wall_nodes(room, segments),
        }
        if room.get("haArea"):
            entry["haArea"] = room["haArea"]
        rooms.append(entry)

    lamp_light = report.get("lampLight") or {}
    devices = []
    for device in house.get("devices", []):
        angle = math.radians(device.get("rotation", 0.0))
        scale = float(device.get("scale", 1.0))
        entry = {
            "id": device["id"],
            "entityId": device["entityId"],
            "type": device["type"],
            "roomId": device["roomId"],
            "model": f"models/devices/{device['model']}.glb",
            "transform": {
                "position": to_gltf(*device["position"]),
                "rotation": [0.0, round(math.sin(angle / 2), 6), 0.0, round(math.cos(angle / 2), 6)],
                "scale": [scale, scale, scale],
            },
        }
        if device.get("mount", "floor") != "floor":
            entry["mount"] = device["mount"]
        if device["type"] == "light":
            entry["emitter"] = {"node": "emitter", **DEFAULT_EMITTER, **device.get("emitter", {})}
            baked = lamp_light.get("lamps", {}).get(device["id"])
            if baked:
                entry["emitter"]["baked"] = baked
        devices.append(entry)

    house_entry = {"model": "models/house.glb", "bounds": _bounds_gltf(bounds_min, bounds_max), "wallCutHeight": cut}
    if report.get("lightmap"):
        lightmap = report["lightmap"]
        house_entry["lightmap"] = {"texture": f"models/{lightmap['file']}", "texCoord": lightmap["texCoord"], "intensity": lightmap["intensity"]}
        if lightmap.get("sun") == "live":
            # The lightmap holds the sky only; the viewer adds the sun. Until the app sends the
            # real one, it shows the house's own sun (render.sun, counter-clockwise from plan east).
            sun = house.get("render", {}).get("sun", {})
            house_entry["sun"] = {
                "planAzimuth": float(sun.get("azimuth", DEFAULT_SUN["azimuth"])),
                "elevation": float(sun.get("elevation", DEFAULT_SUN["elevation"])),
                "softness": float(sun.get("softness", DEFAULT_SUN["softness"])),
            }
    if report.get("ground"):
        house_entry["ground"] = report["ground"]
    if lamp_light.get("files"):
        house_entry["lampLight"] = {"maps": [f"models/{name}" for name in lamp_light["files"]], "texCoord": lamp_light["texCoord"], "max": lamp_light["max"], "encoding": "sqrt"}

    return {
        "schemaVersion": SCHEMA_VERSION,
        "units": "m",
        "coordinateSystem": "gltf-y-up",
        "generatedAt": datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat(),
        "generator": GENERATOR,
        "site": {"upBearing": float(house.get("site", {}).get("upBearing", 0.0))},
        "house": house_entry,
        "camera": {
            "projection": "orthographic",
            "azimuth": float(house.get("render", {}).get("camera", {}).get("azimuth", DEFAULT_AZIMUTH)),
            "elevation": float(house.get("render", {}).get("camera", {}).get("elevation", DEFAULT_ELEVATION)),
            "home": {"target": to_gltf(center[0], center[1], center[2]), "radius": round(home_radius, 4)},
        },
        "rooms": rooms,
        "devices": devices,
    }
