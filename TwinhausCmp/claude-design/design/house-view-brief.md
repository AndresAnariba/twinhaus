# house-view: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/house-view/spec.md`). Visual spec:
`02-house-view-spec.md`.

## What the feature is for

The screen the user starts on: the 3D house with its three levels (home, room, device), the
gestures on it, and what is shown while the house loads or when it can't be shown.

## Decisions from the spec

- The app opens at home level in the default isometric view, never the last view (R-1).
- Taps follow the viewer: a tap opens a room; in a room a tap on a device opens it, on
  another room moves there, on the open room goes home (R-2, R-3, R-14).
- Back goes one level at a time, also by tapping the ground around the house (R-4, R-5).
- The same gestures at every level; rotation is always on, with no setting (R-6).
- Reset camera always leads to home level and the default view (R-7).
- While the house loads, an animation that is "original and creative" (R-8).
- When the house can't be shown: one sentence and "Try again"; the rest of the app works (R-9).
- Phones and tablets turn freely and keep the level and the view (R-10).
- Phone: the panel is a sheet that can be pulled up. Tablet in landscape: beside the model (R-11).
- The mic is there at every level once the assistant is on, hidden while it is off (R-12).
- The menu is reachable at every level (R-13).
- Spec update 2026-11-29: at home level the panel also shows the zones the user made (never
  "Whole home") and lists every room; zones first in the order they were made, then the
  rooms A to Z (R-15, R-16, R-20; the order turned round 2026-11-30, below). On a phone the home panel is the bottom sheet (R-11.4).
- A tap on a room in the panel opens it like a tap in the model; a tap on a zone opens the
  zone in the panel (its scenes, the devices of its rooms), its rooms are set apart in the
  model, the camera stays; back or a tap on the ground returns (R-17, R-18).
- An entry shows its name, tinted with the light of its lamps that are on; a room has one
  switch for all its lamps; no icon and no brightness bar in the first version (R-19).
- Spec update 2026-11-29: the home bottom sheet keeps the rooms and zones and has no weather
  page (R-11.5); a tap on the weather text on the home view opens the next 24 hours (R-21).
- Spec update 2026-11-30 (owner): rooms first, the zones at the bottom of the panel (R-20).
  The weather text stands top left over the house on a tablet too, never in the control
  panel (R-11.6, R-21.3); it shows only while the whole house is shown, hidden with a room,
  a device or a zone open (R-21.4 to R-21.7); a tap shows the next 24 hours in the control
  panel (R-21.1).

## Design decisions added here

- Loading: the plan of the user's own home is drawn in ink where the model will stand, and
  the model then takes its place. No spinner, no logo, no words.
- While loading, menu, weather, panel and mic already work; there is no skeleton.
- The error keeps the plan on the ground and says its sentence in one snackbar with "Try again".
- Leaving a room or a device is a close button in the panel's head; the menu button stays put.
- The reset button shows, at every level, only while the user has moved the camera by hand.
- Tablet in portrait uses the sheet; a phone in landscape uses the panel beside the model.
- The owner likes how a lamp app shows rooms, lamps and scenes in their colours. The idea is
  taken, not the look: a place lies on the light of its lamps as flat bands, one per
  different light, with one ink on it; nothing is blended and nothing glows.
- The weather text says it opens with one quiet chevron after its words, as a row does.
- Zones are small tiles in two columns, rooms a list of wide tiles with their switch; the
  phone's sheet at rest stays as it was and shows them when pulled up.

## Not drawn

- Rotated and tilted views: the boards have one render of the example home. `hv-home-zoomed`
  stands for "the view differs from the default".
- The camera's moves between levels and the gestures: motion, described in the spec.
- The real content of the panels: `device-control`, `quick-actions`, `weather`.
- The next 24 hours of the weather: `weather` draws them (`wt-forecast-*`); here the weather
  text only opens them.
- What the mic does: `assistant`. The menu's screens: their own features.
