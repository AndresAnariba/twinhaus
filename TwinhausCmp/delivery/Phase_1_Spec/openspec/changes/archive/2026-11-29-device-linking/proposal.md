# Proposal

## Why

The 3D model knows its rooms and devices, Home Assistant knows its areas and entities.
The app needs a link table "model device -> Home Assistant entity", kept in the app, so
that a tap in the model controls the right real device.

## What Changes

- A linking setup "Right after login", straight after the Home Assistant setup; it can be
  skipped (home level opens) and finished later in Settings; left halfway, it starts over;
  a "Message + retry" when Home Assistant cannot be read.
- Rooms first (each room matched to an area by name, confirmed or corrected; no match:
  pick any area or skip), then devices room by room (the house file's entity first, then
  the best name match in the matched area; when nothing matches well, "Pick from list":
  area, then all, or skip).
- Visual confirmation per kind: the 3D view zooms to the device; a lamp flashes (or blinks
  on and off), a speaker plays a short sound, the robot plays its locate sound, a radiator
  by name and room.
- Four linkable kinds: lamps, radiators, speakers, robot vacuum. Several entities can be
  linked to a lamp ("App links many"), shown on if any is on.
- Leftovers on both sides; devices added, renamed or removed in Home Assistant; a rebuilt
  model ("Keep + ask new", with a banner).
- A plain marker placed from a "not in the model yet" device by tapping the spot.
- Settings > Devices and model: setup flow, all devices, relink or unlink, renaming devices
  and rooms "In Home Assistant" (needs an administrator); a not-linked model device offers
  "Link this device".

## Capabilities

### New Capabilities
- `device-linking`: the links between the 3D model and Home Assistant, and the
  "Devices and model" page.

### Modified Capabilities
- None.

## Impact

- Out of scope: the Home Assistant setup and the administrator check (feature
  `ha-connection`), the Settings list that hosts the page (feature `settings`), device
  controls by kind (feature `device-control`), the 3D view's levels (feature `house-view`).
- The device zoom needs viewer work in `../3d-house-renderer/` (feature map: "needs a new
  bridge call").
