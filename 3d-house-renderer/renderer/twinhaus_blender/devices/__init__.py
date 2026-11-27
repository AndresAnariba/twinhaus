"""Device model builders: one per real-life device model.

Conventions for every device model (the viewer and manifest rely on them):

- Built around the origin, standing on z = 0, front facing -Y, real-world size in meters.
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

BUILDERS = {
    "lamp_floor": build_lamp_floor,
}
