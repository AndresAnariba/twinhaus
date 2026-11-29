# device-linking: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/device-linking/spec.md`). Visual spec:
`04-device-linking-spec.md`.

## What the feature is for

It tells the app which thing in the 3D model is which device in Home Assistant, once per
phone, and keeps that true when devices are added, renamed or removed and when the model is
rebuilt. It also holds the page "Devices and model" in Settings.

## Decisions from the spec

- The setup runs straight after the Home Assistant setup, can be skipped and finished later
  in Settings; left halfway it starts over and offers confirmed links again (R-1).
- Four kinds are linked: lamps, radiators, speakers, the robot vacuum (R-2).
- Spec update 2026-11-29: the links and the placed markers are kept in Home Assistant, so
  every phone of the home has them; a second phone does not link again, and the last saved
  change counts (R-23, R-24, R-27; this replaces "the links live on the phone").
- The setup starts after the login only when that Home Assistant has no links yet; Settings
  always offers it (R-25).
- A user who is not an administrator uses the shared links; the setup, relinking, unlinking
  and placing markers are disabled with a short note (R-26). While Home Assistant is not
  reachable the same things wait; the phone's copy keeps the house working (R-28).
- Rooms first, each matched to an area by name; a room without a match takes any area or
  none; two rooms may share an area (R-6).
- Then devices room by room. First guess: the house file's entity, otherwise the best name
  match in the room's area (R-5, R-7).
- Nothing matches: a list, the room's area first, then the rest of the home; pick or skip.
  Nothing of the kind at all: "Nothing of this kind in Home Assistant", skipped (R-8).
- Confirming is visual: the view zooms to the device; a lamp flashes (or blinks on and off
  twice), a speaker plays a short sound, the robot plays its locate sound, a radiator is
  confirmed by name and room (R-9, R-10).
- A lamp can take several entities and is then one device; nothing else can, and an entity
  goes with one model device only (R-11).
- Leftovers on both sides are shown at the end of the setup and on Devices and model (R-12).
- A device added in Home Assistant appears at once as "not in the model yet"; without a
  room it is under "Other devices" (R-13). A removed one leaves its model device "not
  linked" (R-15). A rename keeps the link (R-14).
- After a rebuild the app asks about new model devices only, with a banner at the next
  start (R-16).
- A device the model lacks can get a plain marker: "Place in the house", open the room, tap
  the spot; it can be moved and removed, and opens the device (R-17).
- Devices and model: the setup, all devices and links, relink, unlink, renaming (R-18).
- Renaming changes the name in Home Assistant and needs an administrator; a lamp with
  several bulbs has the app's own group name; a room without an area cannot be renamed; a
  failed rename keeps the old name with a short message (R-19).
- Home Assistant unreadable: "Couldn't read your devices from Home Assistant", Try again,
  Skip for now (R-20).
- The app shows Home Assistant's names (R-21). A tap on a not-linked model device offers
  "Link this device" (R-22).

## Design decisions added here

- The whole setup happens over the house, in the sheet (phone) or the panel (tablet) of the
  Home Assistant setup. The question is always asked with the thing in view.
- One device per step, one candidate, one main action. The kind's own confirm stands beside
  "Link", never in its place: the user may link without flashing.
- The device in question carries a ring on the model, the same on every step.
- Every candidate says why it is offered: "Set when the model was built", "Best match in
  Home Assistant", "Linked before".
- In lists, a link is said in the user's words ("In the model: Floor lamp"); the entity id
  stands on the device's own page only.
- A name that can't be changed has no field: the name is the headline and the reason
  stands under it. A page with a name field has no headline, so the name stands large once.
- The new-devices banner is quiet, like "Not connected": it is not urgent.
- Two different skips with two different names: "Skip for now" (the setup), "Skip this
  device".
- The rooms are one list confirmed with one button; most homes match by name.
- No colour: linking knows no states, so no light dots. Red is only in "Remove the link"
  and in a failed rename.
- A failed rename is a notice under the field, not an error on it: the name is not wrong.
- The marker is a plain ink disc that follows the house, no colour, no icon.
- The words: "link", "room", "area", "the model", "Home Assistant"; "entity" only where
  the exact link is shown; never "registry", "manifest", "mapping".

## Not drawn

- The room panel and Menu > Rooms with a "Not in the model yet" row (house-view, rooms,
  device-control draw them; the words are in the visual spec, section 10).
- "Linked before" on a restarted setup, the confirm action in progress, saving a name, one
  bulb of a lamp, the entity page with a marker placed, the keyboard.
- Devices and model on a tablet: the page frame of the foundation, one column.
