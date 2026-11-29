# App: twinhaus
Feature map from notes/_app.md (2026-11-28, answers and menu answers folded in; later answers win). No requirements here. Phone and tablet, Android first; iOS skipped.

## Features and build order
| # | slug | purpose (one line) | depends on | notes file |
|---|---|---|---|---|
| 1 | ha-connection | Setup at first start (enter the URL, log in on Home Assistant's own page; the app gets and refreshes its token; one address that works at home and away) and the connection entry in Settings | - | notes/ha-connection.md |
| 2 | house-view | Menu > Home: "where the user starts, where the 3d model with control panels are"; home, room and device levels, gestures, drag to rotate the house plus a reset-camera button, back one level at a time | - | notes/house-view.md |
| 3 | settings | Menu > Settings: light and dark mode; the user's own Claude API key and the default assistant provider; hosts the connection entry and the "Devices and model" page | ha-connection | notes/settings.md |
| 4 | device-linking | Settings > Devices and model: setup flow, all devices, links to the 3D model, placing a marker for a device the model does not have yet, renaming devices and rooms | ha-connection, house-view, settings | notes/device-linking.md |
| 5 | device-control | Room panel with device summaries and device-level controls by kind, shown live in the model; robot vacuum: clean selected rooms (picked in the 3D house), vacuum/mop mode, suction level, water level | device-linking, house-view | notes/device-control.md |
| 6 | rooms | Menu > Rooms: all rooms, their devices with current states (controllable there), and their scenes; renaming a room is also possible here | device-control | notes/rooms.md |
| 7 | heating | Menu > Heating: all radiators with measured and target temperature, a dial and Boost per room, like the radiator app; schedules stay in Automations | device-control | notes/heating.md |
| 8 | speakers | Menu > Speakers: "see their state, group, start stop etc."; the user can change speaker grouping in the app | device-control | notes/speakers.md |
| 9 | vacuum | Menu > Vacuum: the device-level controls (rooms, mode, suction, water) plus start, stop and dock; a cleaning schedule (pick rooms, days and a time), created here or with the "cleaning schedule" template in Automations | device-control | notes/vacuum.md |
| 10 | quick-actions | Whole-house and room one-tap actions, worded after what happens (radiators: off mode or lowest temperature; speakers: pause; vacuum to dock); switching back restores each device as before | device-control | notes/quick-actions.md |
| 11 | weather | Outside temperature, current conditions and next 24 hours at home level, as text only (not in the 3D house); fake weather in the mock build | ha-connection | notes/weather.md |
| 12 | daylight | "Day/night only": the model always shows the real time of day with day and night lighting (night darkness "as it is now"); the sun is not drawn at its real position; no Day/Night button; "Gradual": the house slowly gets darker towards sunset and lighter after sunrise, with a short twilight; no grass and no weather in the 3D house | ha-connection, house-view | notes/daylight.md |
| 13 | zones | Menu > Zones: group rooms ("like a room but more than one room"); create by tapping rooms in the 3D house and naming the zone; a room can belong to more than one zone; built-in "Whole home" zone: always there, contains every room, cannot be deleted | house-view, device-linking, rooms | notes/zones.md |
| 14 | scenes | Create (custom, save current, gallery, assistant); apply in panels; each room or zone manages its own scenes in Rooms and Zones, no separate Scenes entry | device-control, rooms, zones | notes/scenes.md |
| 15 | automations | Menu > Automations: templates and a blank "when... then..."; defined in the app, run by Home Assistant; presence simulation started and stopped by the user (or with an end date); heating schedule: a line in a chart (y temperature, x the 24 hours), set for selected days, one schedule per radiator covering all 7 days, one schedule usable by many radiators; holiday "Pause schedule" here ("I feel this is an automation so maybe there?"): a holiday switch with a return date, schedules pause, radiators stay at one holiday temperature for all radiators, set with the switch (default offered: 16 °C), then the schedules resume; a "cleaning schedule" template | device-control, zones | notes/automations.md |
| 16 | assistant | Menu > Chat and the microphone button: chat and voice with full app control through Firebase and/or the Claude API, "The user decides"; with both set up, a default provider picked in Settings; live voice at every level (home, room, device), knowing which room or device the user is looking at; with only the Claude API, speech becomes text on the phone, Claude answers, the phone reads the answer aloud; in the chat both modes, two buttons shown while the input field is empty; off until the user switches it on; asks first before actions that are hard to undo; every action listed in the chat with an undo button; the 3D view moves to the room or device it changes | all features above | notes/assistant.md |

Build order: _foundation, then the slugs above in this order.

## Shared entities (used by two or more features)
| entity | used by | notes |
|---|---|---|
| Room | house-view, device-linking, device-control, rooms, heating, vacuum, quick-actions, zones, scenes, automations, assistant | model room, linked to a Home Assistant area |
| Device (kinds: lamp, radiator, speaker, robot vacuum) | device-linking, device-control, rooms, heating, speakers, vacuum, quick-actions, scenes, automations, assistant | model device and its Home Assistant entity |
| Device state | house-view, device-control, rooms, heating, speakers, vacuum, quick-actions, scenes, assistant | optimistic in the model, then confirmed by Home Assistant; last known states kept for when the connection is lost |
| Device link | device-linking, device-control, zones, scenes | per phone, in the phone's private storage |
| Zone | zones, scenes, automations, house-view | several rooms; behaves like a room; a room can be in several zones; built-in "Whole home" zone |
| Scene | rooms, zones, scenes, assistant | stored in the app; lamp colour and brightness, radiator temperature when wanted; belongs to one room or zone |
| Automation | automations, heating, vacuum, assistant | owned by the app, published to Home Assistant; heating schedules, holiday pause and cleaning schedules live here |
| Connection | ha-connection, settings, every feature that talks to Home Assistant | URL is user configuration; token obtained and refreshed by the app |

## Navigation overview
- First start: Home Assistant setup (ha-connection); no demo mode. After that the app opens at home level (house-view).
- Levels: home -> room (tap a room) -> device (tap in the model or the room panel); back goes device -> room -> home.
- Panel: phone = bottom sheet that can be pulled up; tablet = beside the model at all levels; at home level it shows weather and whole-house actions (tablet); on a phone the designer decides where they appear at home level.
- Classic dashboard: the room and home panels and the device list; no separate dashboard screen.
- Microphone button (assistant) at home, room and device level.
- Menu: a burger menu ("because we have many features"); the designer may propose another navigation. Entries: Home (house-view), Rooms (rooms), Zones (zones), Vacuum (vacuum), Speakers (speakers), Automations (automations), Chat (assistant), Settings (settings), plus Heating (heating; its place in the list is not stated). The menu is reachable at every level. No Scenes entry and no Devices and rooms entry.
- Settings > Devices and model (device-linking); Settings > connection (ha-connection).
- Scenes are applied in room panels (scene tiles) and at home level (whole-home and zone scenes), and managed inside Rooms and Zones.

## Cross-cutting concerns
- Auth: Home Assistant token and the user's Claude API key in the platform keystore, never in code, logs or the repo (CLAUDE.md privacy rules).
- Errors: a failed command reverts the model and shows a short message.
- Offline: Home Assistant unreachable = last known states, greyed, with a "not connected" banner; controls disabled until it reconnects.
- Localization: "Actually, only do English" (2026-11-29): English only in the first version.
- Live feedback: every change shows at once in the model, then is confirmed by Home Assistant.
- Privacy: the assistant sends words, names and states to the chosen provider (Google for Firebase), only after the user switches it on.
- Builds: everyone builds with their own home's files and brings their own Firebase project; house package loader later. Variants mock (example home, fake Home Assistant) and real.
- 3D viewer: device zoom needs viewer work in ../3d-house-renderer/ (notes: "needs a new bridge call"); in the first version the 3D house shows day/night lighting only, no real sun position, no grass and no weather.

## Open questions
- None.
