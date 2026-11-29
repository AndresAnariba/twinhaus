# Spec notes: quick-actions
OpenSpec-Change: quick-actions
Spec (draft): openspec/changes/quick-actions/specs/quick-actions/spec.md
Spec (after approval): openspec/specs/quick-actions/spec.md

## Summary
One-tap actions for the whole house (home level) and for one room (room panel): all lights
off, all radiators off (off mode if the device has it, else its lowest temperature), all
speakers off (pause), robot vacuum back to its dock. They act at once and work like a
switch: tapping again brings back each device as before (only the devices that were on,
each with its previous colour, brightness, temperature or playback). Buttons are worded
after what happens. For everyone who uses the app.
Requirements: 27   Scenarios: 52   openspec validate: PASS

## Notes
- notes/quick-actions.md (handed over from notes/_app.md and ../wiki/concepts/app-design.md)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Home level (whole-house actions) | Four whole-house actions (R-1); on a tablet in the panel beside the model (R-15); on a phone the designer decides where (app notes OQ-14) | not named | content / switched / disabled (not connected) / failed command message |
| Room panel (room actions) | The same four for this room only (R-2) | not named | content / switched / disabled (not connected) / failed command message |

## Data and integrations mentioned in the notes
- Device kinds: lamp, radiator, speaker, robot vacuum (shared entity "Device").
- Saved before acting, per device: on/off, colour, brightness, temperature, playback (R-10, R-11).
- Home Assistant: one call with an area as target or all entities of a domain; radiator off
  mode or lowest temperature; speaker pause; `vacuum.return_to_base`. The wiki notes that
  `scene.create` with `snapshot_entities` does not capture lights that are off, so the app
  keeps the saved states itself.
- Device state: optimistic in the model, then confirmed by Home Assistant (shared entity).

## Out of scope
- Quick actions for zones (R-26; zones have scenes only in the first version).
- Where the whole-house actions appear on a phone at home level: left to the designer (app notes OQ-14).
- Scenes, automations, presence simulation, away mode ("What else the app could do" was not chosen).
- How the assistant triggers these actions (feature `assistant`).
- Device controls themselves (feature `device-control`).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: What does switching the robot vacuum action back do? Decided (owner delegated, 2026-11-29): if the vacuum was cleaning before, it starts cleaning again; if it was docked or idle, nothing happens (R-16).
- OQ-2 [resolved]: Which robot vacuum does a room action send to the dock? Decided (owner delegated, 2026-11-29): the room's vacuum action is shown only in a room where the robot vacuum is placed in the model or is cleaning at that moment (R-17).
- OQ-3 [resolved]: Is an action shown when its scope has no device of that kind (for example no speaker in Room A)? Decided (owner delegated, 2026-11-29): no, it is hidden (R-18).
- OQ-4 [resolved]: What happens when the user taps an action and nothing in its scope is on? Decided (owner delegated, 2026-11-29): the action is shown as switched anyway and switching back changes nothing (R-19).
- OQ-5 [resolved]: A device changed after the action (in the app, by an automation or elsewhere) and then the action is switched back: restore it or leave it? Decided (owner delegated, 2026-11-29): leave it as it is now and restore only the devices that are still in the state the action set (R-20).
- OQ-6 [resolved]: How long does an action stay switched? Decided (owner delegated, 2026-11-29): until the user switches it back or every device in its scope has been changed by other means; kept across app restarts (R-21).
- OQ-7 [resolved]: A room action and a whole-house action of the same kind both switched: what does switching one back restore? Decided (owner delegated, 2026-11-29): each restores only the devices it changed itself, from its own saved states; a device already off when the second one acted stays with the first (R-22).
- OQ-8 [resolved]: Some radiators in a scope have an off mode and some do not: how is the button worded? Decided (owner delegated, 2026-11-29): "All radiators off" when all have off mode, "All radiators to lowest" when none has, "Turn radiators down" when mixed; room actions drop "All" (R-23).
- OQ-9 [resolved]: When some commands of an action fail: is the action still shown as switched? Decided (owner delegated, 2026-11-29): yes, the failed devices revert in the model, one short message says how many devices could not be changed, and switching back restores the devices that did change (R-24).
- OQ-10 [resolved]: Do devices "not in the model yet" (no room) take part in whole-house actions? Decided (owner delegated, 2026-11-29): yes, whole-house actions cover every linked device of the kind; room actions only the devices of that room (R-25).
- OQ-11 [resolved]: Do zones get the four actions like a room? Decided (owner delegated, 2026-11-29): no, in the first version zones have scenes only; "Whole home" uses the whole-house actions (R-26).
- OQ-12 [resolved]: Does switching back restore a radiator's previous mode as well as its temperature (for example a heating schedule or preset)? Decided (owner delegated, 2026-11-29): yes, the previous mode and temperature, so a schedule that was running runs again (R-27).
