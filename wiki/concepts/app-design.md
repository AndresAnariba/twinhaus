---
type: concept
title: App design (draft)
description: What the twinhaus app should contain and how its screens fit together, from the owner's design brief of 2026-11-28, with a check of each feature against Home Assistant.
tags: [app, design, screens, navigation, home-assistant, weather, scenes, automations]
status: draft
sources:
  - resource: /sources/app-design-brief.md
  - resource: /concepts/product-vision.md
  - resource: https://www.home-assistant.io/actions/weather.get_forecasts/
  - resource: https://developers.home-assistant.io/docs/api/websocket
  - resource: https://developers.home-assistant.io/docs/api/rest
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-30T13:00:00Z'
---

# App design (draft)

This page collects what the app should have, before any screen is specified in detail. It is
the first step of the plan in the [roadmap](/concepts/roadmap.md): wiki first, then a
specification inside `TwinhausCmp/`, then a design with tokens, shared components and every
state of every screen, through the [app harness](/decisions/0008-app-delivery-harness.md).

The requirements are the owner's, from the [design brief](/sources/app-design-brief.md).
Lines marked **Suggestion** are Claude's and are not decided. The app's architecture is the
owner's to decide. The north star stays the [product vision](/concepts/product-vision.md).

## Principles

- Modern, minimalist, and it feels like a premium product.
- For phones and tablets.
- The app opens in the 3D home view. The 3D model is the main way in, lists are the second.
- All text and controls are native, drawn over the 3D view. Nothing textual is inside 3D.
- Every change shows at once in the model, then is confirmed by Home Assistant.

## Three levels: home, room, device

Going in zooms in, going back zooms out, always one level at a time.

| Level | 3D view | Controls |
|---|---|---|
| **Home** | The whole house | Weather, whole-house actions, the microphone button, the menu |
| **Room** | Zoomed into one room (as today) | A panel that lists the room's devices with their state, room actions |
| **Device** | Zoomed in until the device fills the screen | Full controls of that device |

- A room opens by tapping it in the model.
- A device opens by tapping it in the model or in the room's panel.
- Back goes from device to room, and from room to home.

### Home

- The 3D house.
- **Weather:** temperature outside, the current conditions, and the next 24 hours.
- **Whole-house actions, one tap each:** all lights off, all radiators off, all speakers off,
  robot vacuum back to its dock.
- A floating microphone button that talks to the [assistant](/concepts/assistant.md).
- A menu button.

### Room

- The room's panel shows a short summary per device:
  - lamp: on or off, color, brightness in percent;
  - radiator: temperature;
  - speaker: a small summary of what it does;
  - robot vacuum: what it is doing.
- **Room actions, one tap each:** the same four as for the whole house, for this room only.
- **Suggestion:** on a phone the panel is a sheet at the bottom that can be pulled up; on a
  tablet it stands beside the model.

### Device

- The camera zooms until the device is seen large.
- Full controls by kind: on and off, color, brightness, volume, target temperature, and what
  else the device offers.
- The viewer cannot zoom to a single device yet. It needs a new bridge call for this
  (`3d-house-renderer/preview/viewer/BRIDGE.md`).

## The weather shown in the house

The house looks like the weather outside. This extends the parked idea of
[day and night with the real sun](/concepts/day-night-lighting.md).

- Shadows fall from where the sun really stands.
- Daylight by day, getting darker as the sun goes down, night at night.
- Sunny looks sunny, cloudy looks cloudy. Rain, snow and wind are visible.

The owner wants to build this soon, with manual controls first (a round dial for the sun,
buttons for the weather), and Home Assistant driving the same controls later.

**First version (owner, 2026-11-28):** none of the weather is shown in the 3D house. No
grass, rain, snow, clouds or wind, and no sun drawn at its real position. The house keeps
day and night lighting only: it gets darker gradually towards sunset and lighter after
sunrise, with a short twilight. The weather is shown as text at home level. The dropped
effects are not planned for a later version of the app yet.

## Menu

| Entry | What it is for |
|---|---|
| **Scenes** | Create and apply scenes |
| **Automations** | Create and manage automations |
| **Devices and rooms** | All devices in a list; rename devices and rooms; link them to the model |
| **Assistant** | The chat (see [assistant](/concepts/assistant.md)) |
| **Settings** | Light and dark mode, the connection to Home Assistant, later backgrounds for the house (grass, a beach) |

### Scenes

- A scene sets color and brightness for each lamp, and a temperature when wanted.
- A scene belongs to one room or to a zone (several rooms).
- While editing, the 3D view shows how the scene will look.
- **Suggestion:** the preview can be shown in the model only, without switching the real
  lamps, because the viewer takes device states from the app. A second button tries it on the
  real lamps.
- **Agreed (2026-11-28):** scenes are stored in the app. Applying one sends the lamp colors,
  brightness and temperatures to Home Assistant at that moment.

### Automations

- Radiators and lights by schedule.
- Presence simulation with the lights while nobody is home.
- An automation is written once and used for several devices, for example one heating
  schedule for several radiators.
- **Agreed (2026-11-28):** the app owns the definition of each automation and keeps it;
  Home Assistant runs it. The app publishes it to Home Assistant as an automation. A phone is
  not a reliable place to run them: background work on Android is not punctual, iOS gives no
  guaranteed time, and the phone may be off or away when the automation is due.

### Devices and rooms

- A list of all devices, where names can be changed. The same for rooms.
- This is also where Home Assistant devices are linked to the devices of the 3D model:
  [device linking](/concepts/device-linking.md).

## Can Home Assistant do this?

Checked on 2026-11-28 against the Home Assistant documentation and community reports. The
app talks to Home Assistant as decided in [0003](/decisions/0003-app-home-assistant-api.md).
"Internal" means an interface the Home Assistant frontend uses that is not part of the
documented API: it works, but it can change with a release, so it needs a test per version.

| Feature | Possible | How |
|---|---|---|
| Lamp on, off, brightness, color | Yes | `light.turn_on` with `brightness_pct`, `rgb_color` or `color_temp_kelvin`; `supported_color_modes` says what a lamp can do |
| Radiator temperature | Yes | State of the `climate` entity (`current_temperature`, `temperature`, `hvac_action`); `climate.set_temperature` |
| Speaker summary and volume | Yes | State and attributes of the `media_player` entity; `media_player.volume_set`, `media_play_pause` |
| Robot vacuum | Yes | State of the `vacuum` entity; `vacuum.start`, `vacuum.return_to_base` |
| All lights off in a room or the house | Yes | One call with an area as target, or with all entities of the domain |
| Temperature outside, conditions | Yes | The `weather` entity. It is the weather service's value for the area, not a sensor at the house |
| Next 24 hours | Yes, if the weather integration offers hourly data | The action `weather.get_forecasts` with `type: hourly`, called with a response |
| Sun position, sunrise, sunset | Yes | The `sun.sun` entity: azimuth, elevation, next rising and setting |
| Wind, rain, snow | Yes | Condition of the `weather` entity (rainy, pouring, snowy, windy, fog and others) and its wind speed |
| Apply a scene made in the app | Yes | `scene.apply` with the states of the scene; or `scene.create`, which does not survive a restart |
| Store scenes in Home Assistant | Internal | The frontend's scene editor interface. **Suggestion:** keep scenes in the app and apply them with `scene.apply` |
| Create automations | Internal | `POST /api/config/automation/config/<id>`, as the frontend's editor does |
| Presence simulation | Yes, as automations | Home Assistant has no ready switch for it. The app writes automations with random times |
| Rename devices and rooms | Yes | WebSocket commands of the registries (`config/entity_registry/update`, `config/device_registry/update`, the area registry). Needs an administrator's token |
| List all devices, entities and areas | Yes | `config/entity_registry/list`, `config/device_registry/list`, `config/area_registry/list` |

Open points to test on the real system: whether the installed weather integration gives
hourly data; the two internal interfaces on the installed Home Assistant version; the exact
area registry update command.

### Second check, against the feature map (2026-11-28)

After phase 1 the feature map added devices pages, speaker grouping, robot vacuum
controls, a browser login and quick actions that switch back. Checked again:

| Feature | Possible | How, and the limit |
|---|---|---|
| Speaker grouping | Yes | `media_player.join` / `media_player.unjoin`, the `group_members` attribute. Some users report the remaining speakers going briefly silent after an unjoin |
| Radiator Boost | Probably | A `boost` preset on newer thermostats; some users report it switching the thermostat off. Test per device |
| Holiday mode for heating | Brand-specific | Some heating integrations have their own vacation actions (a temperature until a date); not a standard Home Assistant feature |
| Robot: clean selected rooms | Depends on the integration | `vacuum.clean_area` (Home Assistant 2026.3) after mapping the robot's segments to areas once, only where the integration supports it; otherwise integration-specific commands |
| Robot: mop mode, suction, water level | Depends on the integration | Suction is usually the standard `fan_speed`; mop mode and water level are extra select entities with integration-specific names. The app shows them only where they exist |
| Login in the browser | Yes | Home Assistant's OAuth-like login identifies the app by a website URL (`client_id`) that declares the redirect address, so the project needs a small public page for it |
| Quick action switched back, each device as before | Yes | The app knows every device's state and saves it before acting. `scene.create` with `snapshot_entities` does not capture lights that are off, a reported issue |
| Assistant on Firebase AI Logic | Yes on Android | Function calling and audio input in the official SDK; no official Kotlin Multiplatform SDK, only community wrappers, so the shared code needs a small layer per platform |

Sources: [vacuum.clean_area in 2026.3](https://www.home-assistant.io/blog/2026/03/04/release-20263/),
[media_player.join](https://www.home-assistant.io/actions/media_player.join/),
[authentication API](https://developers.home-assistant.io/docs/auth_api),
[scene.create](https://www.home-assistant.io/actions/scene.create/),
[community Firebase KMP wrapper](https://github.com/corneloaie/firebase-multiplatform).

## Limits and risks

Nothing in the brief is impossible. These parts come with a limit or need a decision
(assessed on 2026-11-28).

| Part | Limit | What follows |
|---|---|---|
| iOS | The iOS app cannot be built or tested on the owner's Windows computer. It needs a Mac and an Apple developer account | Android first. Everything for iOS stays untested until a Mac is there |
| The real sun inside the rooms | The model has no roof and its walls are cut low, so a live sun shines into every room from above, not through the windows as in reality | Decide what "real" means: shadows in the right direction on an open model, or sun only through windows, which makes the rooms much darker |
| Rain and snow | The house is open on top. Rain must fall around the house, not into it | Weather is shown outside the walls and on the ground |
| Wind | Wind is only seen in things that move: grass, trees, the slant of the rain | It needs the surroundings (grass) first |
| A device seen full screen | Models and baked light were made to be seen from across a room. Very close they look coarse | Limit how close the camera goes, or raise the detail of the models |
| Weather values | They come from the weather service for the area, not from a sensor at the house | "Raining now" can be a little off |
| Automations created by the app | They use an interface of Home Assistant that is not documented | Test per Home Assistant version; the app keeps its own copy of every automation |
| "Off" for radiators and speakers | A radiator thermostat may only go to its lowest temperature, and a network speaker pauses and does not power off | Word the buttons after what really happens |
| The assistant with full control | Every action of the app has to exist as a function the assistant can call | The app needs one layer of actions from the start, used by buttons and assistant alike |
| Cloud assistant | Spoken words, names and states leave the home; no Kotlin Multiplatform SDK was found | See [assistant](/concepts/assistant.md) |
| Continuous effects | Weather and working animations make the 3D view draw all the time | Measure frame rate and battery on the phone before adding more |
| Other people's homes | The 3D model is built on a computer with Blender and Claude Code, and today it is packed into the app when the app is built | For others to use the app, it needs a way to load a house package (see below) |

## What else the app could do

**Suggestions**, not requirements. Ordered roughly by how well they fit the 3D idea.

- **Load a house package:** the app opens the artifacts of a home from a file, instead of
  having them packed in when it is built. Then one published app works for every home, and
  no build of the app contains a private home.
- **Try it without a home:** the invented example home as a demo mode, for anyone who installs
  the open-source app before connecting Home Assistant.
- **A time dial:** the round sun control also scrubs through time. Turned back, the model
  shows what was on during the last day (Home Assistant keeps the history); turned forward,
  the forecast weather.
- **Who is home:** the people Home Assistant tracks, shown discreetly, and used for the away
  mode.
- **Air in the rooms:** humidity or air quality as a hint in a room, where sensors exist.
- **Controls outside the app:** Android's device controls and quick settings, besides widgets.
- **Room temperatures in the model:** a soft color over each room from its temperature sensor.
- **Open windows and doors** shown in the model, with a hint when a radiator heats next to an
  open window.
- **Blinds and covers** that move in the model.
- **Clean one room:** tap a room and send the robot there, when the vacuum integration
  supports rooms.
- **The robot's live map in the model:** where the robot is now, the floor it has already
  cleaned, and its no-go and no-mop zones. Asked by the owner for a later version:
  [robot vacuum live map](/concepts/robot-live-map.md).
- **"What is on" at a glance:** a filter that dims everything except running devices.
- **Timers:** "off in 30 minutes" for a lamp, a speaker or a radiator boost.
- **Away mode:** one switch for lights off, heating down and presence simulation on.
- **Notifications:** robot stuck, a battery low, a window open for long.
- **Energy:** consumption per room when the devices report it.
- **Quick access outside the app:** home screen widgets and quick settings tiles for scenes.
- **Several homes, and a guest mode** with limited controls.

## Open questions for the owner

1. Where do scenes live: in the app, or in Home Assistant so its own dashboard sees them too?
2. Should whole-house actions ask before acting, or act at once with an undo?
3. Which speaker details matter in the summary: title, volume, grouping?
4. Is the microphone button on every level, or only at home level?
5. Tablet: model and panel side by side at all levels, or only in room and device level?
