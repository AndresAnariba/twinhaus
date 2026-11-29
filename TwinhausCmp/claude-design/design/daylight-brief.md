# daylight: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/daylight/spec.md`). Visual spec: `12-daylight-spec.md`.

## What the feature is for

The model looks like the home does right now: light by day, dark with its lamps glowing at
night, and slowly between the two around sunrise and sunset. Nobody sets it.

## Decisions from the spec

- Day lighting by day, night lighting by night, from the moment the app opens (R-1).
- Sunrise and sunset are the home's, from Home Assistant; they move with the seasons and are
  the home's time also when the phone is elsewhere (R-2, R-12).
- The change is gradual, with a twilight while the sun is between 4 and -7 degrees (R-3, R-9).
- Night is as dark as today's night, not darker (R-4).
- No Day/Night button and no control of sun or time anywhere (R-5).
- Only brightness follows the sun: no sun at its real place, no moving shadows (R-6). No
  weather and no grass in the model (R-7).
- The same lighting at home, room and device level (R-8).
- Not connected: the lighting goes on with the last times received (R-10). No sun data yet:
  07:00 and 19:00 on the phone's clock (R-11).
- The ground around the model fades with it (R-13).
- Light and dark mode change the native UI only, never the house (R-14).
- The mock build's fake Home Assistant reports an invented sunrise and sunset (R-15).

## Design decisions added here

- The feature has nothing of its own on the screen: no icon, no label, no "night" badge. The
  house is the display.
- The text and the mic on the ground change from the day ink to the night ink once per
  twilight, quickly, where the ground is half-way; during the twilight every line on the
  ground uses the first ink.
- Sheet, panel, menu button and banner are card and do not change with the time of day.
- The twilight is stepped at least once a minute, so no step can be seen.
- The app opens in the lighting of that moment without any fade from day.

## Not drawn

- A real picture of the twilight: the boards blend the day and the night render of the
  example home and say so (visual spec, section 3).
- The morning, room level, the loading plan in twilight.

## For the owner

- Small text on the ground is below the usual contrast for some minutes around the turn.
  Decided 2026-11-30 (owner delegated): the ground and the house stay one material; the
  boards `-a` keep their ids (visual spec 10.2).
- The mic flips from dark to light once each evening, with the ink (visual spec 10.3).
- The ground in the middle of the twilight is a plain grey (visual spec 10.8).
- What "not greyed" means for the model while not connected (visual spec 10.4).
