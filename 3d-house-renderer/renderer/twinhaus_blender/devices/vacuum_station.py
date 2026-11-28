"""Robot vacuum on its self-emptying station.

The station is a white tower with rounded edges and a low ramp in front of it. The round
white robot with its small sensor turret is parked on the ramp, its back in the tower.
Origin: on the floor, at the wall face behind the station. The robot looks towards -Y.

The robot's parts hang on the node `robot`, which sits on the floor at the robot's center.
The viewer moves that node while the robot is cleaning.
"""

from __future__ import annotations

import bmesh

from twinhaus_blender.devices._parts import add_part
from twinhaus_blender.materials import MaterialLibrary
from twinhaus_blender.meshes import bevelled_box, cylinder, lathe, new_empty

MODEL = "vacuum_station"
DARK = "#2a2c30"
TOWER = (0.3, 0.2, 0.39)  # width, depth, height
RAMP_DEPTH = 0.26
ROBOT_RADIUS = 0.175
ROBOT_HEIGHT = 0.08
WALL_GAP = 0.02


def build(materials: MaterialLibrary) -> None:
    root = new_empty(MODEL)
    white = materials.get("lacquer")
    width, depth, height = TOWER
    tower_y = -(WALL_GAP + depth / 2)
    robot_y = -(WALL_GAP + depth * 0.55 + ROBOT_RADIUS)

    station = bmesh.new()
    bevelled_box(station, (width, depth, height), (0, tower_y, height / 2), bevel=0.035)
    bevelled_box(station, (width, RAMP_DEPTH, 0.018), (0, -(WALL_GAP + depth + RAMP_DEPTH / 2) + 0.01, 0.009), bevel=0.006)
    add_part(root, MODEL, "station", station, white)

    lid = bmesh.new()  # the lid of the dust container on top
    bevelled_box(lid, (width * 0.8, depth * 0.72, 0.008), (0, tower_y, height + 0.002), bevel=0.003)
    add_part(root, MODEL, "lid", lid, materials.get("lacquer", "#d9d8d4"))

    robot = bmesh.new()
    base = 0.02  # the robot rides a little above the floor on its wheels
    lathe(
        robot,
        [(0.0, base), (ROBOT_RADIUS * 0.94, base), (ROBOT_RADIUS, base + 0.012), (ROBOT_RADIUS, base + ROBOT_HEIGHT - 0.012), (ROBOT_RADIUS * 0.95, base + ROBOT_HEIGHT), (0.0, base + ROBOT_HEIGHT)],
        segments=32,
    )
    robot_root = new_empty("robot", root)
    robot_root.location = (0, robot_y, 0)
    add_part(robot_root, MODEL, "robot_body", robot, white)

    details = bmesh.new()  # the sensor turret and the dark bumper band at the front
    cylinder(details, 0.045, 0.043, 0.022, (0, 0.03, base + ROBOT_HEIGHT), segments=20)
    lathe(
        details,
        [(ROBOT_RADIUS + 0.001, base + 0.022), (ROBOT_RADIUS + 0.003, base + 0.03), (ROBOT_RADIUS + 0.003, base + 0.05), (ROBOT_RADIUS + 0.001, base + 0.058)],
        segments=32,
    )
    add_part(robot_root, MODEL, "robot_details", details, materials.get("lacquer", DARK))
