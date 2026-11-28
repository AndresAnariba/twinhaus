# App: twinhaus
Feature map from notes/_app.md (2026-11-28, answers and menu answers folded in; later answers win). No requirements here. Phone and tablet, Android first; iOS skipped.

## Features and build order
| # | slug | purpose (one line) | depends on | notes file |
|---|---|---|---|---|
| 1 | ha-connection | Setup at first start (enter the URL, log in on Home Assistant's own page; the app gets and refreshes its token) and the connection entry in Settings | - | notes/ha-connection.md |
| 2 | house-view | Menu > Home: "where the user starts, where the 3d model with control panels are"; home, room and device levels, gestures, back one level at a time | - | notes/house-view.md |
| 3 | settings | Menu > Settings: light and dark mode; hosts the connection entry and the "Devices and model" page | ha-connection | notes/settings.md |
| 4 | device-linking | Settings > Devices and model: setup flow, all devices, links to the 3D model, renaming devices and rooms | ha-connection, house-view, settings | notes/device-linking.md |
| 5 | device-control | Room panel with device summaries and device-level controls by kind, shown live in the model; robot vacuum: clean selected rooms (picked in the 3D house), vacuum/mop mode, suction level, water level | device-linking, house-view | notes/device-control.md |
| 6 | rooms | Menu > Rooms: all rooms, their devices with current states, and their scenes; renaming a room is also possible here | device-control | notes/rooms.md |
| 7 | heating | Menu > Heating: all radiators with measured and target temperature, a dial and Boost per room, like the radiator app; schedules stay in Automations | device-control | notes/heating.md |
| 8 | speakers | Menu > Speakers: "see their state, group, start stop etc." | device-control | notes/speakers.md |
| 9 | vacuum | Menu > Vacuum: "Maybe like the vacuum app, pick rooms and start stop" (OQ-23) | device-control | notes/vacuum.md |
| 10 | quick-actions | Whole-house and room one-tap actions, worded after what happens (radiators: off mode or lowest temperature; speakers: pause; vacuum to dock); switching back restores each device as before | device-control | notes/quick-actions.md |
| 11 | weather | Outside temperature, current conditions and next 24 hours at home level, as text only (not in the 3D house); fake weather in the mock build | ha-connection | notes/weather.md |
| 12 | daylight | "Day/night only": the model always shows the real time of day with day and night lighting (night darkness "as it is now"); the sun is not drawn at its real position; no Day/Night button; "Gradual": the house slowly gets darker towards sunset and lighter after sunrise, with a short twilight; no grass and no weather in the 3D house | ha-connection, house-view | notes/daylight.md |
| 13 | zones | Menu > Zones: group rooms ("like a room but more than one room"); create by tapping rooms in the 3D house and naming the zone | house-view, device-linking, rooms | notes/zones.md |
| 14 | scenes | Create (custom, save current, gallery, assistant); apply in panels; each room or zone manages its own scenes in Rooms and Zones, no separate Scenes entry | device-control, rooms, zones | notes/scenes.md |
| 15 | automations | Menu > Automations: templates and a blank "when... then..."; defined in the app, run by Home Assistant; presence simulation started and stopped by the user (or with an end date) | device-control, zones | notes/automations.md |
| 16 | assistant | Menu > Chat and the microphone button: Firebase chat and voice with full app control; off until the user switches it on; asks first before actions that are hard to undo | all features above | notes/assistant.md |

Build order: _foundation, then the slugs above in this order.

## Shared entities (used by two or more features)
| entity | used by | notes |
|---|---|---|
| Room | house-view, device-linking, device-control, rooms, heating, vacuum, quick-actions, zones, scenes, automations, assistant | model room, linked to a Home Assistant area |
| Device (kinds: lamp, radiator, speaker, robot vacuum) | device-linking, device-control, rooms, heating, speakers, vacuum, quick-actions, scenes, automations, assistant | model device and its Home Assistant entity |
| Device state | house-view, device-control, rooms, heating, speakers, vacuum, quick-actions, scenes, assistant | optimistic in the model, then confirmed by Home Assistant; last known states kept for when the connection is lost |
| Device link | device-linking, device-control, zones, scenes | per phone, in the phone's private storage |
| Zone | zones, scenes, automations, house-view | several rooms; behaves like a room |
| Scene | rooms, zones, scenes, assistant | stored in the app; lamp colour and brightness, radiator temperature when wanted; belongs to one room or zone |
| Automation | automations, heating, assistant | owned by the app, published to Home Assistant; heating schedules live here |
| Connection | ha-connection, settings, every feature that talks to Home Assistant | URL is user configuration; token obtained and refreshed by the app |

## Navigation overview
- First start: Home Assistant setup (ha-connection); no demo mode. After that the app opens at home level (house-view).
- Levels: home -> room (tap a room) -> device (tap in the model or the room panel); back goes device -> room -> home.
- Panel: phone = bottom sheet that can be pulled up; tablet = beside the model at all levels; at home level it shows weather and whole-house actions (tablet).
- Classic dashboard: the room and home panels and the device list; no separate dashboard screen.
- Microphone button (assistant) at home, room and device level.
- Menu: a burger menu ("because we have many features"); the designer may propose another navigation. Entries: Home (house-view), Rooms (rooms), Zones (zones), Vacuum (vacuum), Speakers (speakers), Automations (automations), Chat (assistant), Settings (settings), plus Heating (heating; its place in the list is not stated). No Scenes entry and no Devices and rooms entry.
- Settings > Devices and model (device-linking); Settings > connection (ha-connection).
- Scenes are applied in room panels (scene tiles) and at home level (whole-home and zone scenes), and managed inside Rooms and Zones.

## Cross-cutting concerns
- Auth: Home Assistant token in the platform keystore, never in code, logs or the repo (CLAUDE.md privacy rules).
- Errors: a failed command reverts the model and shows a short message.
- Offline: Home Assistant unreachable = last known states, greyed, with a "not connected" banner; controls disabled until it reconnects.
- Localization: not stated in the notes (OQ-3).
- Live feedback: every change shows at once in the model, then is confirmed by Home Assistant.
- Privacy: assistant sends words, names and states to Google, only after the user switches it on.
- Builds: everyone builds with their own home's files; house package loader later. Variants mock (example home, fake Home Assistant) and real.
- 3D viewer: device zoom needs viewer work in ../3d-house-renderer/ (notes: "needs a new bridge call"); in the first version the 3D house shows day/night lighting only, no real sun position, no grass and no weather.

## Open questions
- OQ-3 [non-blocking] (app): Which languages must the app support in the first version?
- OQ-6 [non-blocking] (ha-connection): Besides one URL, does setup need a second address for remote access?
- OQ-7 [non-blocking] (house-view): Is the optional drag-to-rotate with a reset-camera button in the first version?
- OQ-8 [non-blocking] (device-linking): Does "Yes" to the proposal also cover the placed marker for new devices, or is that later?
- OQ-10 [non-blocking] (heating): Boost per room is now in (Heating); is holiday mode from the radiator recording in the first version?
- OQ-11 [non-blocking] (speakers): Speakers says "group": can the user change grouping in the app, like the speaker app's "All speakers" sheet?
- OQ-14 [non-blocking] (quick-actions, weather): On a phone, where do weather and whole-house actions appear at home level?
- OQ-16 [non-blocking] (zones): Can a room belong to more than one zone?
- OQ-17 [non-blocking] (scenes): Is "whole home" a built-in zone that always exists?
- OQ-20 [non-blocking] (assistant): Is every action the assistant takes listed in the chat with an undo?
- OQ-21 [non-blocking] (assistant): Does the 3D view follow what the assistant does (for example zoom to the room it changes)?
- OQ-22 [non-blocking] (assistant): Does each person who builds the app bring their own Firebase project?
- OQ-23 [non-blocking] (vacuum): Does the Vacuum page offer the same controls as the device level (rooms, mode, suction, water) plus start and stop, or something else?
- OQ-24 [non-blocking] (rooms): Can the devices listed in Rooms be controlled there, or are they only shown with their states?
- OQ-25 [non-blocking] (app): Is the menu reachable at room and device level too, or only at home level?
