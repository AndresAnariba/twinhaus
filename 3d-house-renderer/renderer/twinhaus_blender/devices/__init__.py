"""Device model builders: one per real-life device model.

Conventions for every device model (the viewer and manifest rely on them):

- Built around the origin, standing on z = 0, front facing -Y, real-world size in meters.
- A ceiling device hangs from the origin instead: the origin is the point on the ceiling and
  the model extends below z = 0. It is placed with z = ceiling height. Say so in the docstring.
- The root is an empty named after the model. Parts are child meshes.
- A light has one mesh named `emitter`: the part that glows. Its material is
  created with MaterialLibrary.emitter(); the viewer drives its emission.
- Simple, low-poly, but recognizable: model the silhouette and proportions of
  the real device from the owner's photos. No text, no logos.

Add a model: create `<model>.py` with `build(materials) -> None`, register it
in BUILDERS below, and use the name as `model` in house.json.
"""

from __future__ import annotations

from twinhaus_blender.devices.lamp_floor import build as build_lamp_floor
from twinhaus_blender.devices.lamp_floor_glass import build as build_lamp_floor_glass
from twinhaus_blender.devices.lamp_pendant_disc import build as build_lamp_pendant_disc
from twinhaus_blender.devices.lamp_pendant_tiered import build as build_lamp_pendant_tiered
from twinhaus_blender.devices.lamp_pendant_woven import build as build_lamp_pendant_woven
from twinhaus_blender.devices.lamp_spot_bar import build as build_lamp_spot_bar
from twinhaus_blender.devices.lamp_spot_cone import build as build_lamp_spot_cone
from twinhaus_blender.devices.lamp_tripod import build as build_lamp_tripod
from twinhaus_blender.devices.radiator_panel import build as build_radiator_panel
from twinhaus_blender.devices.speaker_compact import build as build_speaker_compact

BUILDERS = {
    "lamp_floor": build_lamp_floor,
    "lamp_floor_glass": build_lamp_floor_glass,
    "lamp_pendant_disc": build_lamp_pendant_disc,
    "lamp_pendant_tiered": build_lamp_pendant_tiered,
    "lamp_pendant_woven": build_lamp_pendant_woven,
    "lamp_spot_bar": build_lamp_spot_bar,
    "lamp_spot_cone": build_lamp_spot_cone,
    "lamp_tripod": build_lamp_tripod,
    "radiator_panel": build_radiator_panel,
    "speaker_compact": build_speaker_compact,
}
