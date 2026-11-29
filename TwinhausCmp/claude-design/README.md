# twinhaus design

The design of the app as text: tokens, shared components and one board per screen and state. Agents read this index, then the head of one file, then the section they need.

## Design direction

- **Product:** a smart-home app whose main screen is an interactive 3D model of the home.
- **Character:** an architect's model on a studio table. Calm, exact, a little warm; an
  object you own, not a dashboard and not a game.
- **World:** paper and slate. The ground under the model is paper by day and slate at
  night; panels are card lying on it, and each material is the other's ink.
- **The one rich element:** the house. Everything else is flat, matt and quiet.
- **Signature detail:** the light dot. The only colour on a screen is the state of the
  home: a lamp's own light in its row and in its slider thumb, heat, sound, cleaning.
  There is no brand colour.
- **Type:** Jost, one family; large light figures for the one value that matters.

Full rules: `design/00-foundation-spec.md`.

## What is here

| Path | What |
|---|---|
| `design/tokens.css` | every colour, size, font and duration (theme light and dark, house day and night) |
| `design/th-core.js` | board registry and gallery (plain JS, no boards) |
| `design/icons.jsx`, `design/shared-ui.jsx`, `design/shared-house.jsx` | shared components on `window.TH`; used, never copied |
| `design/index.html` | the gallery; the script order is load-bearing |
| `design/NN-<feature>-spec.md`, `design/<feature>-brief.md` | visual spec and product decisions per feature |
| `preview/shot.py`, `preview/check.py`, `preview/fetch_vendor.py`, `preview/requirements.txt` | render tool, folder check, download of Babel |
| `preview/out/` | renders and `vendor/` with the downloaded Babel, git-ignored |
| `vendor/` | React 18.3.1, ReactDOM 18.3.1, Jost 5.3.0 (Fontsource build), with licences; the licence of Babel standalone 7.29.16 |

## Gallery sections
| Section | Prefix | Board file | Spec | Brief | Requirement ids |
|---|---|---|---|---|---|
| foundations | fd | `design/foundations.jsx` | `design/00-foundation-spec.md` | none | shared |
| components | cp | `design/components.jsx` | `design/00-foundation-spec.md` | none | shared |
| layouts | ly | `design/layouts.jsx` | `design/00-foundation-spec.md` | none | shared |
| ha-connection | hc | `design/ha-connection.jsx` | `design/01-ha-connection-spec.md` | `design/ha-connection-brief.md` | R-1 to R-19 of ha-connection |
| house-view | hv | `design/house-view.jsx` | `design/02-house-view-spec.md` | `design/house-view-brief.md` | R-1 to R-14 of house-view |
| settings | set | `design/settings.jsx` | `design/03-settings-spec.md` | `design/settings-brief.md` | R-1 to R-20 of settings |
| device-linking | dl | `design/device-linking.jsx` | `design/04-device-linking-spec.md` | `design/device-linking-brief.md` | R-1 to R-22 of device-linking |
| device-control | dc | `design/device-control.jsx` | `design/05-device-control-spec.md` | `design/device-control-brief.md` | R-1 to R-22 of device-control |
| rooms | rm | `design/rooms.jsx` | `design/06-rooms-spec.md` | `design/rooms-brief.md` | R-1 to R-25 of rooms |
| heating | ht | `design/heating.jsx` | `design/07-heating-spec.md` | `design/heating-brief.md` | R-1 to R-17 of heating |
| speakers | sp | `design/speakers.jsx` | `design/08-speakers-spec.md` | `design/speakers-brief.md` | R-1 to R-17 of speakers |
| quick-actions | qa | `design/quick-actions.jsx` | `design/10-quick-actions-spec.md` | `design/quick-actions-brief.md` | R-1 to R-27 of quick-actions |
| vacuum | vc | `design/vacuum.jsx` | `design/09-vacuum-spec.md` | `design/vacuum-brief.md` | R-1 to R-20 of vacuum |
| weather | wt | `design/weather.jsx` | `design/11-weather-spec.md` | `design/weather-brief.md` | R-1 to R-18 of weather |
| daylight | dy | `design/daylight.jsx` | `design/12-daylight-spec.md` | `design/daylight-brief.md` | R-1 to R-15 of daylight |

Board id: `<prefix>-<screen>-<state>[-dark][-night][-tablet]` (`-a`, `-b` only while the owner chooses). A board ref is `<section>/<board id>`. Approved ids are never renamed.

## Commands (from `TwinhausCmp/`)
```
pip install -r claude-design/preview/requirements.txt && python -m playwright install chromium
python claude-design/preview/fetch_vendor.py      # once: Babel 7.29.16, SHA-256 pinned (shot.py does it when missing)
python claude-design/preview/shot.py --list
python claude-design/preview/shot.py --board layouts/ly-home-rest-night --theme dark --scale 2
python claude-design/preview/shot.py --serve      # the gallery in a browser
python claude-design/preview/check.py             # before every report
```

The house on a board is the committed render of the invented example home (`/docs/images/test-house-home.png`, `test-house-night.png`), by path. No image is stored here.

## Adding a feature
1. `design/<feature>.jsx` with a head that lists its boards and requirement ids, sample data in constants at the top, `TH.board('<section>', '<id>', {...})` per screen and state.
2. `design/NN-<feature>-spec.md` and `design/<feature>-brief.md`. One script line in `design/index.html` after the existing features, one row in the table above, one changelog line below. Run `check.py`.

## Changelog
- 2026-11-29 daylight: one evening at home level as six stills (day, four of the twilight, night), the ink on the ground turning once, variants `-a`/`-b` at the turn for the owner's choice, tablet, device level, the app's mode against the house, not connected, 14 boards; the twilight is a stand-in blend of the two renders; design review round 1 worked in (`design/12-daylight-spec.md`)
- 2026-11-29 weather: the weather now on the ground of a phone (figure, condition with its icon, wind) and in the tablet's panel, the next 24 hours as a table in the pulled-up sheet, 14 condition icons, placeholder, no weather entity, no hourly data, not connected, 21 boards; design review round 1 worked in (`design/11-weather-spec.md`)
- 2026-11-29 vacuum: Menu > Vacuum as a house screen (tap rooms, Start, Stop, Dock, mode, suction, water), the rooms as choice rows, cleaning schedules with a page for one (time, days, rooms), several robots, none, failed, not connected, 23 boards; design review round 1 worked in (`design/09-vacuum-spec.md`, 8.15)
- 2026-11-29 quick-actions: the whole-house actions in the home sheet and the room's actions above its devices, switched as a pressed-in tile with the undo arrow (new `ActionTile state="switched"`), the three radiator wordings, failed and not connected, 21 boards; design review round 1 worked in (`design/10-quick-actions-spec.md`)
- 2026-11-29 speakers: Menu > Speakers with one card per speaker and one for a group, the sheet "All speakers" with a check and a volume each, the now-playing view with shuffle and repeat in words, 15 boards (`design/08-speakers-spec.md`)
- 2026-11-29 heating: Menu > Heating with every radiator grouped by room, a room's dial with Boost in its centre, the mode above and the measured temperature below and as a mark on the ring, minus and plus, the list beside the dial on a tablet, 16 boards; design review round 1 worked in (`design/07-heating-spec.md`)
- 2026-11-29 shared pass (components, all six features): `HouseScreen`, `House view`, `Sheet` with mic, `DeviceList`, the four device panels, `SceneTile`, `Reason` moved to the shared files; flat off dot, flat disabled primary button, choice disc, `canvas-veil` behind the status bar; boards `cp-panels-states`, `cp-frame-zoomed`, `-night-tablet` (`design/00-foundation-spec.md`, 8 "Shared pass", 11.7 to 11.9)
- 2026-11-29 device-linking, shared: design review round 1 worked in (a ring for "this device", quiet banner, ink marker, compact name pages); three ids now end in `-night`; new optional `Banner text action` (`design/04-device-linking-spec.md`, 13.9)
- 2026-11-29 rooms: Menu > Rooms with a key plan per room, a room's scenes and devices, "Show in the house", renaming, the list beside the room on a tablet, 23 boards; design review round 1 worked in (`design/06-rooms-spec.md`)
- 2026-11-29 device-control: the room panel with a summary per device, the controls of lamp, radiator, speaker and robot vacuum, "Pick rooms" with its list of rooms, unreachable, failed and not connected, 41 boards; design review round 1 worked in (`design/05-device-control-spec.md`, 11)
- 2026-11-29 settings, shared: design review round 1 worked in; `Page`, `Masked`, `Note` moved to the shared files (ha-connection uses them too); new optional `Dialog actions`, `Button flat`/`tone`, `Row trailing="external"`, icon `external` (`design/03-settings-spec.md`, 9)
- 2026-11-29 device-linking: the linking setup over the house (rooms, devices by kind, pick from list, leftovers), Devices and model, renaming, the new-devices banner, placing a marker, 34 boards (`design/04-device-linking-spec.md`)
- 2026-11-29 settings: the entries, light and dark mode, units, assistant (key states, providers), about, licences, privacy and its deletes, 22 boards (`design/03-settings-spec.md`)
- 2026-11-29 ha-connection, shared: design review round 1 worked in, 37 boards; new optional props `Snackbar over`, `Row trailing="choice"`, `Sheet handle`/`nav`, `SidePanel fit` (`design/01-ha-connection-spec.md`, 10.8)
- 2026-11-29 house-view: home, room and device level, loading animation (the plan is drawn, the model takes its place), 3D error, tablet menu, 24 boards (`design/02-house-view-spec.md`)
- 2026-11-29 ha-connection: setup, token, Settings > Connection, change address, switch home, banners, 34 boards (`design/01-ha-connection-spec.md`)
- 2026-11-29 preview: Babel is downloaded by `preview/fetch_vendor.py` instead of committed (the repository's address check misreads its version strings)
- 2026-11-29 layouts: variants `ly-home-mixed-night-a` and `-b` for the owner's choice; design review round 1 worked in (`design/00-foundation-spec.md`, 11.6)
- 2026-11-29 foundations, components, layouts: first version of tokens, shared components and the frame of a screen (`design/00-foundation-spec.md`)
