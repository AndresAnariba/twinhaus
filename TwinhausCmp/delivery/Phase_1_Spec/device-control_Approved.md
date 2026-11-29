# Spec notes: device-control
OpenSpec-Change: update-device-control
Spec (draft): openspec/changes/update-device-control/specs/device-control/spec.md (delta on the archived spec)
Spec (after approval): openspec/specs/device-control/spec.md

## Summary
The room panel with a short summary per device (lamp, radiator, speaker, robot vacuum), the
full controls by kind at device level (lamp on/off, brightness, color, color temperature;
radiator target temperature; speaker playback and volume; robot vacuum: clean selected rooms
picked in the 3D house, vacuum/mop mode, suction level, water level), and device states shown
live in the 3D model, optimistic at once and then confirmed by Home Assistant. For everyone who
uses the app. The owner delegated the open decisions (notes/_app.md, "Delegation"); the orchestrator decided
every open question (notes/device-control.md, "Answers"); all are resolved.
Update 2026-11-29 (reopened, not a change request): in the room panel each lamp is shown in its
current colour, an off lamp grey, a white lamp in its white temperature or warm white (R-23);
the panel header is tinted with the lamps that are on (R-24); each lamp has its own switch (R-25).
Requirements: 25   Scenarios: 85   openspec validate --strict: PASS (change update-device-control)

## Notes
- notes/home-panel-update.md (2026-11-29: "how the lamps color are being displayed inside the room?"; the lamp app's recording)
- notes/device-control.md (it hands over notes/_app.md, the feature map row, app-design.md,
  product-vision.md and the notes of ha-connection, house-view, settings, device-linking)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Room panel | The room's devices with a short summary each (R-1 to R-5); each lamp in its current colour, off lamps grey (R-23), with its own switch (R-25); header tinted (R-24); placement from house-view R-11 | not named | - / "No devices in this room yet" (R-1.3) / not connected (ha-connection R-11) / device list |
| Device controls: lamp | On/off, brightness, color, color temperature (R-7) | not named | - / - / failed command (ha-connection R-13), "Unreachable" (R-20) / controls |
| Device controls: radiator | Target temperature, off where it has an off mode (R-9) | not named | same as lamp |
| Device controls: speaker | What is playing, play/pause, previous/next, volume, grouping shown (R-10) | not named | same as lamp |
| Device controls: robot vacuum | Clean selected rooms, mode, suction, water level, stop, dock (R-11, R-12, R-21) | not named | same as lamp; "Pick rooms" mode (R-11), single rooms unsupported (R-11.7) |

## Data and integrations mentioned in the notes
- Device kinds: lamp, radiator, speaker, robot vacuum; links from `device-linking` (a lamp may
  have several entities, "the app treats them as one"; "On if any on").
- From app-design.md, "Can Home Assistant do this?": lamp `light.turn_on` with `brightness_pct`,
  `rgb_color` or `color_temp_kelvin`, `supported_color_modes`; radiator `climate` state
  (`current_temperature`, `temperature`, `hvac_action`), `climate.set_temperature`; speaker
  `media_player` state, `media_player.volume_set`, `media_play_pause`; robot `vacuum` state,
  `vacuum.start`, `vacuum.return_to_base`; clean selected rooms with `vacuum.clean_area`
  (Home Assistant 2026.3) only where the integration supports it; suction usually `fan_speed`,
  mop mode and water level extra select entities with integration-specific names.
- Temperatures in the unit chosen in Settings (settings R-12).
- Offline and failed commands: ha-connection R-11 and R-13 apply to every control here.

## Out of scope
- Room one-tap actions and whole-house actions (`quick-actions`); scene tiles (`scenes`).
- Changing speaker grouping (`speakers`); start, stop, dock and cleaning schedules on the
  Vacuum page (`vacuum`); the dial and Boost in Menu > Heating (`heating`).
- Levels, taps, camera and panel placement (`house-view`); linking and "Link this device"
  (`device-linking`); banners and greyed states (`ha-connection`).
- A colour wheel with a pin per lamp of the room, as in the lamp app (OQ-23): not in the first
  version; device level keeps one lamp's controls (R-7).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
All decided by the orchestrator (owner delegated, 2026-11-29; notes/device-control.md, "Answers").
- OQ-1 [resolved]: A tap on a lamp opens device level; on/off is in the controls (R-19).
- OQ-2 [resolved]: The radiator summary shows measured and target temperature (R-3).
- OQ-3 [resolved]: A lamp shows only the controls its supported color modes allow (R-7.6, R-7.7).
- OQ-4 [resolved]: An unavailable device shows "Unreachable" and its controls are disabled (R-20).
- OQ-5 [resolved]: The model follows the finger; Home Assistant gets values while dragging at the rate set in the plan, and the final value on release (R-14.2, R-14.3).
- OQ-6 [resolved]: The radiator's own minimum, maximum and step (R-9.4, R-9.5).
- OQ-7 [resolved]: Radiator off only where it has an off mode; no Boost at device level (R-9.6 to R-9.8).
- OQ-8 [resolved]: Speaker previous/next where offered; grouping shown, changed only in Menu > Speakers (R-10.5 to R-10.8).
- OQ-9 [resolved]: A "Pick rooms" mode: the button starts it, a tap on a room selects or unselects it, "Done" ends it; outside it house-view R-14 applies unchanged, so no change to house-view (R-11).
- OQ-10 [resolved]: Modes vacuum, mop and both, each only where the robot has it (R-12.5).
- OQ-11 [resolved]: The levels the robot's integration lists, in its order (R-12.6).
- OQ-12 [resolved]: "Pick rooms" is not shown and a short note says the robot cannot clean single rooms (R-11.7).
- OQ-13 [resolved]: Stop and dock at device level too (R-21).
- OQ-14 [resolved]: The robot summary is its state in plain words and its battery level (R-5).
- OQ-15 [resolved]: A radiator counts as on while heating, a speaker while playing (R-15.2, R-18).
- OQ-16 [resolved]: An empty room shows "No devices in this room yet" with a way to Settings > Devices and model (R-1.3).
- OQ-17 [resolved]: A "not in the model yet" device opens its controls without a camera move (R-22).
- OQ-18 [resolved]: The designer decides the order of devices in the panel (no requirement).
- OQ-19 [resolved]: A change not confirmed within the time set in the plan counts as a failed command (R-13.3).

Update 2026-11-29 (notes/home-panel-update.md; the owner delegated open decisions to the orchestrator). All resolved 2026-11-29: the proposed answers were accepted (notes/shared-storage-update.md, Answers): OQ-20: R-23.4, R-23.5; OQ-21: R-24; OQ-22: R-25; OQ-23: no requirement, see Out of scope.
- OQ-20 [resolved]: How is a lamp that is on but has no colour shown (the recording shows white lamps warm white)? Proposed: in its current white temperature where the lamp reports one, otherwise warm white.
- OQ-21 [resolved]: Is the room panel's header tinted with the colours of the room's lamps that are on, as in the recording? Proposed: yes; with no lamp on it keeps its normal look.
- OQ-22 [resolved]: Does each lamp in the room panel get its own on/off switch, as the recording's lamp tiles have? Proposed: yes, the switch acts at once (with R-13), and a tap elsewhere on the lamp opens it at device level (house-view R-3.2).
- OQ-23 [resolved]: The recording's colour editor shows a colour wheel with a pin per lamp of the room. Is that wanted at device level? Proposed: no, not in the first version; device level keeps one lamp's controls (R-7).
