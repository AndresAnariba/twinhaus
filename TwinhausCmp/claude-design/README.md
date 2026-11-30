# twinhaus design
The design of the app as text: tokens, shared components and one board per screen and state. Agents read this index, then the head of one file, then the section they need.
## Design direction
- **Product:** a smart-home app whose main screen is an interactive 3D model of the home.
- **Character:** an architect's model on a studio table. Calm, exact, a little warm; an object you own, not a dashboard and not a game.
- **World:** paper and slate. The ground under the model is paper by day and slate at
  night; panels are card lying on it, and each material is the other's ink.
- **The one rich element:** the house. Everything else is flat, matt and quiet, except a lamp's light.
- **Signature detail:** the light. The only colour on a screen is the state of the home: a lamp's own
  light, rich and soft (a deeper shade of its hue, glossy discs), heat, sound, cleaning. No brand colour.
- **Type:** Jost, one family; large light figures for the one value that matters. Full rules: `design/00-foundation-spec.md`.
## What is here
| Path | What |
|---|---|
| `design/tokens.css` | every colour, size, font and duration (theme light and dark, house day and night) |
| `design/th-core.js`, `design/light.js` | board registry and gallery; the tones of a lamp's light (plain JS, no boards) |
| `design/icons.jsx`, `design/shared-ui.jsx`, `design/shared-house.jsx`, `design/shared-pickers.jsx` | shared components on `window.TH`; used, never copied |
| `design/index.html` | the gallery: one section per topic, sticky light/dark, phone/tablet, zoom and jump links; script order is load-bearing |
| `design/NN-<feature>-spec.md`, `design/<feature>-brief.md` | visual spec and product decisions per feature |
| `preview/shot.py`, `preview/check.py`, `preview/fetch_vendor.py`, `preview/requirements.txt` | render tool, folder check, download of Babel; renders and the downloaded Babel go to the git-ignored `preview/out/` |
| `vendor/` | React 18.3.1, ReactDOM 18.3.1, Jost 5.3.0 (Fontsource build), with licences; the licence of Babel standalone 7.29.16 |
## Gallery sections
| Section | Prefix | Board file | Spec | Brief | Requirement ids |
|---|---|---|---|---|---|
| foundations | fd | `design/foundations.jsx` | `design/00-foundation-spec.md` | none | shared |
| components | cp | `design/components.jsx` | `design/00-foundation-spec.md` | none | shared |
| layouts | ly | `design/layouts.jsx` | `design/00-foundation-spec.md` | none | shared |
| ha-connection | hc | `design/ha-connection.jsx` | `design/01-ha-connection-spec.md` | `design/ha-connection-brief.md` | R-1 to R-20 of ha-connection |
| house-view | hv | `design/house-view.jsx` | `design/02-house-view-spec.md` | `design/house-view-brief.md` | R-1 to R-21 of house-view |
| settings | set | `design/settings.jsx` | `design/03-settings-spec.md` | `design/settings-brief.md` | R-1 to R-20 of settings |
| device-linking | dl | `design/device-linking.jsx` | `design/04-device-linking-spec.md` | `design/device-linking-brief.md` | R-1 to R-28 of device-linking |
| device-control | dc | `design/device-control.jsx` | `design/05-device-control-spec.md` | `design/device-control-brief.md` | R-1 to R-25 of device-control |
| rooms | rm | `design/rooms.jsx` | `design/06-rooms-spec.md` | `design/rooms-brief.md` | R-1 to R-26 of rooms |
| heating | ht | `design/heating.jsx` | `design/07-heating-spec.md` | `design/heating-brief.md` | R-1 to R-17 of heating |
| speakers | sp | `design/speakers.jsx` | `design/08-speakers-spec.md` | `design/speakers-brief.md` | R-1 to R-17 of speakers |
| quick-actions | qa | `design/quick-actions.jsx` | `design/10-quick-actions-spec.md` | `design/quick-actions-brief.md` | R-1 to R-27 of quick-actions |
| vacuum | vc | `design/vacuum.jsx` | `design/09-vacuum-spec.md` | `design/vacuum-brief.md` | R-1 to R-20 of vacuum |
| weather | wt | `design/weather.jsx` | `design/11-weather-spec.md` | `design/weather-brief.md` | R-1 to R-19 of weather |
| daylight | dy | `design/daylight.jsx` | `design/12-daylight-spec.md` | `design/daylight-brief.md` | R-1 to R-15 of daylight |
| automations | au | `design/automations.jsx` | `design/15-automations-spec.md` | `design/automations-brief.md` | R-1 to R-20 of automations |
| zones | zn | `design/zones.jsx` | `design/13-zones-spec.md` | `design/zones-brief.md` | R-1 to R-19 of zones |
| assistant | as | `design/assistant.jsx` | `design/16-assistant-spec.md` | `design/assistant-brief.md` | R-1 to R-30 of assistant |
| scenes | sc | `design/scenes.jsx` | `design/14-scenes-spec.md` | `design/scenes-brief.md` | R-1 to R-37 of scenes |

Board id: `<prefix>-<screen>-<state>[-dark][-night][-tablet]` (`-a`, `-b` only while the owner chooses). A board ref is `<section>/<board id>`. Approved ids are never renamed. The house on a board is the committed render of the invented example home (`/docs/images/test-house-home.png`, `test-house-night.png`), by path. No image is stored here.
## Commands (from `TwinhausCmp/`)
```
pip install -r claude-design/preview/requirements.txt && python -m playwright install chromium
python claude-design/preview/fetch_vendor.py      # once: Babel 7.29.16, SHA-256 pinned (shot.py does it when missing)
python claude-design/preview/shot.py --list
python claude-design/preview/shot.py --board layouts/ly-home-rest-night --theme dark --scale 2
python claude-design/preview/shot.py --serve      # then open http://127.0.0.1:8765/TwinhausCmp/claude-design/design/index.html
python claude-design/preview/check.py             # before every report
```
## Adding a feature
1. `design/<feature>.jsx` with a head that lists its boards and requirement ids, sample data in constants at the top, `TH.board('<section>', '<id>', {...})` per screen and state.
2. `design/NN-<feature>-spec.md` and `design/<feature>-brief.md`. One script line in `design/index.html` after the existing features, one row in the table above, one changelog line below. Run `check.py`.
## Changelog
- 2026-11-30 house-view, weather, quick-actions, layouts, shared: spec update (owner): the home panel lists rooms, then zones at the bottom; on a tablet the weather text stands top left over the house as on a phone, out of the panel's head (`hv-home-*-tablet`, `wt-home-*-tablet`, then `qa-home-rest-tablet`, `qa-home-switched-night-tablet`, `ly-home-rest-tablet`, `-night-tablet` redrawn the same way, rooms as `Place`); `NowHead` removed from `shared-house.jsx` (no user left); hidden with a zone open (`hv-zone-*`); forecast boards unchanged, no id changed (`design/02-house-view-spec.md`, 16; `design/11-weather-spec.md`, 11.13; `design/10-quick-actions-spec.md`, 10.9; `design/00-foundation-spec.md`, 9)
- 2026-11-30 shared, vacuum, automations, assistant: `TimePicker`, `DatePicker` in a sheet (new `shared-pickers.jsx`, board `cp-pickers-states`), used on `vc-schedule-time`, `au-light-time`, `au-holiday-date`; assistant dates "Today", "Yesterday", then written out (OQ-24), the chat under the whole AppBar, the compact AppBar's hairline on `-scrolled`, `-asks` (`design/00-foundation-spec.md`, 8 "Pickers"; `design/16-assistant-spec.md`, 1)
- 2026-11-30 shared, layouts, device-control, daylight: variants chosen (orchestrator, owner delegated): `ly-home-mixed-night-a` (panels follow the theme), `dc-room-colour-night-b` (a lit head has its lights in the top zone only, the words on the card; `PanelHead band` and `dc-room-colour-night` gone), `dy-home-turn-a`, `dy-home-turned-night-a`; the other variants deleted, ids kept; no `Stepper` (`design/00-foundation-spec.md`, 11.5, 11.6, 11.12)
- 2026-11-29 assistant: over the house the user's words in the chat's bubble, on their own above the card (outline with `surface` while said, filled once said), new board `as-mic-saying`, 38 boards (orchestrator, owner delegated) (`design/16-assistant-spec.md`, 6); before it, the date in the middle, every time under its message, the bubble's small corner at the bottom right (owner) (`design/16-assistant-spec.md`, 2)
- 2026-11-29 gallery: a new page (`design/index.html`): one numbered section per topic, a sticky bar with light/dark, phone/tablet and zoom for every board, jump links; `?board=<ref>` shows one board for `shot.py`
- 2026-11-29 shared: `Place` (a room or a zone in the home panel on its lamps' light) to `shared-ui.jsx`, used by house-view and weather; `TH.Mark` (the assistant's house mark) to `icons.jsx`, drawn by `Mic thinking` and the assistant; `Now`/`NowHead` and the condition icons to the shared files, used by weather, house-view (now with the icon), layouts, daylight, quick-actions (`qa-home-*-tablet`: the weather in the panel head); `Mic listening` ring inside `size-mic`; `HouseScreen beside` (`design/11-weather-spec.md`, 9; `design/16-assistant-spec.md`, 9)
- 2026-11-29 system: richer lamp colours (owner): `TH.light` works each light out in OKLCH from new `light-*` tokens (`design/light.js`), rich top to deeper shade, close hues blend, distant hues meet through the colourless axis, no hard bands; `TH.swatch` glossy discs for scenes and dots; tinted heads rounded; `on-light` lowest 4.79:1 (`design/00-foundation-spec.md`, section 8)
- 2026-11-29 assistant: the chat redrawn (Menu > Chat: words on the page, a card of actions with "Undo", the bar with record and live) and live mode as one card beside the microphone button, on a tablet too; review round 1 and the spec update worked in: one conversation (Conversations and "New conversation" gone), a date above each day, a time on every message, the waiting state as the house mark being drawn, the conversation at the foot, 37 boards (`design/16-assistant-spec.md`, 5)
- 2026-11-29 weather, house-view: spec update (R-1.4, R-19; R-11.5, R-21): the hourly forecast now sits behind the weather text: the hours left the home sheet, the text carries a quiet chevron and opens them in a sheet (phone) or a panel in the home panel's place (tablet), on a tablet the weather in the home panel's head; `wt-forecast-*` 11 boards with `-loading-tablet`, `-nohourly-tablet`, `-offline-night-tablet`; `wt-pulled-*`, `wt-home-nohourly-tablet`, `wt-hours-content-tablet` removed (`design/11-weather-spec.md`, 11.10, 11.11; `design/02-house-view-spec.md`, 2b)
- 2026-11-29 scenes: swatch tiles in the room's panel and at home level (applied, failed, not connected), the list behind "Edit", "New scene" with the gallery, the editor as a house screen (lamps as tiles in their light, scene brightness, heating, try, one lamp with a pin per other lamp on the colour field), the name step, leave and delete, 40 boards; review round 1 worked in (one height for the pulled-up sheet, one pin per spot: `sc-editor-pins-night`) (`design/14-scenes-spec.md`)
- 2026-11-29 spec update (home panel, shared data in Home Assistant), shared and six features: light as a surface (`LampTile`, tinted heads, `SceneTile` as a swatch, tokens `on-light`, `on-light-fill`, board `cp-light-states`); house-view: zones and rooms in the home panel, a zone open in the panel, 8 boards; device-control: lamp tiles and the tinted head, `dc-room-colour-night`; rooms redrawn in place; device-linking: not an administrator and not connected, 3 boards; settings: privacy words; ha-connection: switch home without the question, `hc-switch-delete` removed; design review round 3 worked in (words stand on one light, `hv-home-offline-night`, variant `dc-room-colour-night-b` for the owner's choice) (`design/00-foundation-spec.md`, 8 "Light as a surface")
- 2026-11-29 zones: Menu > Zones with a plan per zone, a zone as a house screen (its rooms marked in ink, its scenes at rest, its rooms' devices by room, edit and delete), making one by tapping rooms with the name form and the rooms as choice rows, name used, shared area, no area, not connected, not an administrator, 31 boards (`design/13-zones-spec.md`)
- 2026-11-29 automations: Menu > Automations with the holiday switch and a switch per automation, the heating schedule as a line of levels in a chart (a thumb on the picked change, lines by days, the radiators that share it), holiday, presence simulation, lighting schedule, timer, the blank "when... then..." and the pages their rows open, failed, changed in Home Assistant, not connected, 36 boards (`design/15-automations-spec.md`)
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
- 2026-11-29 foundations, components, layouts: first version of tokens, shared components and the frame of a screen; then design review round 1 and variants `ly-home-mixed-night-a`/`-b` (`design/00-foundation-spec.md`, 11.6)
