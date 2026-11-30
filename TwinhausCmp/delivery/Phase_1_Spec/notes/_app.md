---
topic: app
updated: 2026-11-28
---

# The app

## Said
- (2026-11-28) Phone and tablet, Android first; iOS is skipped until I have a Mac.
- (2026-11-28) Most of what the app should do is already written down in the wiki.
- (2026-11-28) Anything marked "Suggestion" or "proposal" in the wiki is undecided until I answer.
- (2026-11-28) Whole-house and room actions: "Act at once, and just be able to turn them back
  on, like a switch."
- (2026-11-28) Microphone button: "At any level" (home, room and device).
- (2026-11-28) Room panel: "Yes as you said" to: on a phone a bottom sheet that can be pulled
  up, on a tablet beside the model.
- (2026-11-28) Assistant: "I need logic and ai into it, so i can chat with it, so i guess only
  firebase can achieve this, no?"
- (2026-11-28) Device linking: "Yes" to the proposal of ../wiki/concepts/device-linking.md as it
  stands (link table in the app, rooms first then devices, visual confirmation with a flashing
  lamp, new devices shown as "not in the model yet").
- (2026-11-28) Assistant: Firebase only: cloud chat with full app control; words, names and
  states go to Google; off until the user switches it on. (Chosen in a form.)
- (2026-11-28) Voice: record, then answer: speak, see the transcript, get a written answer.
  (Chosen in a form.)
- (2026-11-28) Device link table: per phone, in the phone's private storage; a second phone
  links again. (Chosen in a form.)
- (2026-11-28) Tablet: model and panel side by side at all levels; at home level the panel
  shows weather and whole-house actions. (Chosen in a form.)
- (2026-11-28) Speaker summary in the room panel: title and artist, play/pause state, volume,
  grouping. (Chosen in a form.)
- (2026-11-28) Scene editing: the 3D model previews the scene; a separate button tries it on the
  real lamps. (Chosen in a form.)
- (2026-11-28) Weather, asked what belongs in the first version: "What are the manual controls
  for? I should see the weather conditions, and see this reflected in the 3d home view".
- (2026-11-28) Extras from "What else the app could do": no preference given; none chosen, so
  they stay out for now.
- (2026-11-28) Manual weather controls: drop them. The 3D look always follows the real sun and
  weather from Home Assistant; the mock build uses fake weather. (Chosen in a form.)
- (2026-11-28) Real sun: shadows fall from where the sun really stands onto the open model;
  rooms stay bright. (Chosen in a form.)
- (2026-11-28) Sunrise and sunset: the light follows the sun continuously with its height, with
  a short twilight. (Chosen in a form.)
- (2026-11-28) Creating a scene: all four ways: custom (name it, set colour and brightness per
  lamp while the 3D model shows it), save the current lights, a ready-made gallery to pick and
  adapt, and from the assistant by describing it. (Chosen in a form.)
- (2026-11-28) Zones: create a zone, tap its rooms in the 3D house, name it; it then appears
  like a room with its own scenes. (Chosen in a form.)
- (2026-11-28) Where scenes are applied: in each room's panel (a row of scene tiles) and at home
  level (whole-home and zone scenes). "Menu > Scenes" was offered and not chosen. (Chosen in a form.)
- (2026-11-28) Creating an automation: templates (heating schedule, lighting schedule, presence
  simulation, timer) filled in with rooms and times, plus a blank "when... then..." for
  anything else. (Chosen in a form.)
- (2026-11-28) Menu > Scenes: keep it for managing; applying happens in the panels, the menu
  entry lists all scenes to edit, rename or delete. (Chosen in a form.)
- (2026-11-28) Automation templates: heating schedule, lighting schedule, presence simulation,
  timer. (Chosen in a form.)
- (2026-11-28) Coming home / leaving home automations: not now. (Chosen in a form.)
- (2026-11-28) Scene contents: lamp colour and brightness, and a radiator temperature when
  wanted. (Chosen in a form.)
- (2026-11-28) Visible weather: full effect, real-looking rain, snow and wind, always moving.
  (Chosen in a form.)
- (2026-11-28) Day/Night button: remove it; the model always shows the real time of day.
  (Chosen in a form.)
- (2026-11-28) Who the app is for: "Anyone with home assistant. It's an open source project,
  but I'll be testing it in my home".
- (2026-11-28) Device level close-up: limit the zoom where the model still looks good; the
  controls carry the detail. (Chosen in a form.)
- (2026-11-28) Night darkness: "As it is now".
- (2026-11-28) Other homes' 3D models: for now everyone builds the app with their own home's
  files; a house package loader comes later. (Chosen in a form.)
- (2026-11-28) Demo mode with the example home for new installs: no; the app starts with the
  Home Assistant setup. (Chosen in a form.)

- (2026-11-28) The burger menu should have:
  "Home: where the user starts, where the 3d model with control panels are.
  Rooms: there you can see all rooms, see their devices with their current states, and scenes.
  You can also add scenes which would be specific for this room. (Like in philips hue app i
  sent you).
  Zones: you can group rooms, and add scenes. Basically like a room but more than one room.
  Vacuum: don't know exactly what should happen here. Maybe like the vacuum app, pick rooms
  and start stop.
  Speakers: see their state, group, start stop etc.
  Automations: where we manage automations.
  Chat: where we talk with the ai.
  Settings."
  Asked: "Seems good? Something that I'm missing?"

## Handed over

Copied from the wiki on 2026-11-28. Rooms and devices are generic here. Items the pages mark as
"Suggestion" or "proposal" are listed separately at the end and are NOT decided.

### From ../wiki/concepts/product-vision.md (owner's own requirements, stable)
- One app that controls the whole smart home: radiator thermostats, color lamps, network
  speakers, a robot vacuum. It has a classic dashboard AND a 3D view.
- The 3D view is an interactive 3D dollhouse of the real house: recognizable and accurate, with
  walls, room layout, doors, windows, all smart devices and the important furniture only.
- Tapping a lamp turns it on/off. A menu/sheet opens to adjust it precisely: brightness, color,
  color temperature. The 3D lamp lights up in exactly that color and brightness, live, while
  adjusting.
- Radiators show and set temperature. Speakers show what's playing and control volume and playback.
- Design: simple and minimalist; it should feel like a (super) premium smart-home app, not a 3D game.
- (2026-11-27) A lamp that is on looks really on: casts light with shadows in the bulb's color
  and intensity. A lamp does not change the look of other lamps.
- (2026-11-27) A small animation when a speaker or a radiator is on.
- (2026-11-27) Tapping the room that is open zooms all the way back out to the whole house.
- (2026-11-27) Tilt with two fingers, freely between straight above and parallel to the floor;
  it stays where the fingers stop. The app starts on the isometric angle.
- (2026-11-27) Pinch to zoom with limits: never further out than the start view, a cap when
  zooming in. A double tap while zoomed in returns to the starting zoom.
- (2026-11-27) Ceiling lamps that are on show only their light and shadows in the whole-house
  view; the lamp itself appears when its room is selected.
- (2026-11-27) A button for day and night.
- (2026-11-27) Day and night with the real sun: parked until the app is connected to Home Assistant.
- (2026-11-27) Later: grass around the house and the real weather visible (wind, sun, rain, snow);
  parked until Home Assistant is connected.
- Home view: all rooms at once, fixed isometric camera (orthographic, 45 deg azimuth, ~35 deg
  elevation), walls cut at ~1 m. Device states shown in the model: active lights glow, heating
  and playing speakers are subtly highlighted. Tapping a room opens it.
- Room view: the camera moves/zooms into the room, camera-facing walls fade, other rooms dim.
  The room has its own temperature, lighting and media controls; devices are interactive.
- Device controls: tapping a device opens its controls (sheet/menu). Changes show immediately
  in the model (optimistic), then are confirmed by Home Assistant state.
- Optional drag-to-rotate around the vertical axis, with a reset-camera button back to the
  default isometric view.
- All text and controls are native UI over the 3D scene, never text inside 3D.
- Scope: one floor, Android and iOS.

### From ../wiki/concepts/app-design.md (owner's design brief, 2026-11-28)
- Principles: modern, minimalist, premium; phones and tablets; the app opens in the 3D home
  view; the model is the main way in, lists are second; every change shows at once in the model,
  then is confirmed by Home Assistant.
- Three levels: home, room, device. Going in zooms in, back zooms out, one level at a time.
  A room opens by tapping it in the model. A device opens by tapping it in the model or in the
  room's panel. Back goes device -> room -> home.
- Home level: the 3D house; weather (outside temperature, current conditions, next 24 hours);
  whole-house one-tap actions: all lights off, all radiators off, all speakers off, robot vacuum
  back to its dock; a floating microphone button for the assistant; a menu button.
- Room level: a panel listing the room's devices with a short summary each (lamp: on/off,
  color, brightness %; radiator: temperature; speaker: a small summary of what it does; robot
  vacuum: what it is doing). Room one-tap actions: the same four, for this room only.
- Device level: the camera zooms until the device is seen large; full controls by kind (on/off,
  color, brightness, volume, target temperature, and what else the device offers). The viewer
  needs a new bridge call to zoom to one device.
- Weather shown in the house: shadows from where the sun really stands; daylight by day, darker
  as the sun goes down, night at night; sunny/cloudy looks so; rain, snow, wind visible. The owner
  wants to build this soon, with manual controls first (a round dial for the sun, buttons for the
  weather), and Home Assistant driving the same controls later.
- Menu: Scenes (create and apply), Automations (create and manage), Devices and rooms (all
  devices in a list, rename devices and rooms, link them to the model), Assistant (the chat),
  Settings (light and dark mode, the connection to Home Assistant, later backgrounds for the
  house such as grass or a beach).
- Scenes: set color and brightness per lamp, and a temperature when wanted; a scene belongs to
  one room or to a zone (several rooms); while editing, the 3D view shows how it will look.
- Agreed (2026-11-28): scenes are stored in the app. Applying one sends the lamp colors,
  brightness and temperatures to Home Assistant at that moment.
- Automations: radiators and lights by schedule; presence simulation with the lights while
  nobody is home; one automation is written once and used for several devices (for example one
  heating schedule for several radiators).
- Agreed (2026-11-28): the app owns and keeps the definition of each automation; Home Assistant
  runs it. The app publishes it to Home Assistant as an automation.
- Devices and rooms: a list of all devices where names can be changed, the same for rooms; this
  is also where Home Assistant devices are linked to the devices of the 3D model.
- Limits recorded on the page: iOS untested until a Mac is there; rain and snow fall around the
  open house, not into it; wind needs surroundings (grass) first; very close device views look
  coarse (limit the camera or raise detail); weather values come from the area's weather service;
  app-created automations use an undocumented Home Assistant interface (test per version, the app
  keeps its own copy); "off" for radiators and speakers may mean lowest temperature / pause, so
  word the buttons after what really happens; the assistant needs one layer of actions used by
  buttons and assistant alike; continuous effects cost frame rate and battery; other people's
  homes need a way to load a house package.

### From ../wiki/concepts/assistant.md (owner's wishes; the rest of the page is a proposal)
- A chat where the owner can ask for anything the app can do ("turn all lights off", "create an
  automation", "make a scene that looks like a sunset"). The assistant has full control of the app.
- A floating microphone button on the home screen: the owner speaks, sees the transcript, gets
  an answer.
- Built with Firebase AI Logic.

### From ../wiki/concepts/day-night-lighting.md (owner's wishes; the rest is an idea)
- A day look and a night look. By day the shadows fall away from where the sun really stands.
  Night at the real sundown, day at the real sunrise.
- Today: the app has a manual Day/Night button that fades the house and the background.
- Eventually: automatic day/night with real shadows, grass around the house, the weather of the
  moment visible (wind, sunshine, rain, snow).

### From ../wiki/concepts/device-linking.md
- The owner's question (2026-11-28): how do the devices of Home Assistant become the devices of
  the 3D model, and what if more devices are added? The whole answer on the page is a proposal.

### Screen recordings of the apps the owner uses today (2026-11-28)
The owner said: "i still don't know how to set scenes and zones, automations in the most ux
friendly way. I can send you some videos of the apps i currently use for lights, speakers,
radiators and robot". Three recordings were shared in the conversation (not stored in the repo).
What they show, described generically:
- Radiator app: one screen per room with a large round dial for the target temperature, a
  "Boost" button in its centre, the measured temperature below, and the active mode above
  (a weekly schedule profile or "manually"). A device list grouped by room with each
  thermostat's measured temperature. A holiday mode in the menu.
- Speaker app: one card per room speaker with what is playing (cover, title, artist), a
  play/pause button and a volume slider. Grouping is a sheet "All speakers" with a check per
  speaker and its own volume, confirmed with "Apply"; grouped speakers then share one card.
  A full-screen now-playing view with progress, shuffle, previous/next, repeat and volume.
- Robot vacuum app: status line (for example charging completed), cleaned area, time and
  battery; the vacuum's room map where rooms are tapped to select them for cleaning; Start;
  a mode panel: vacuum, mop, or both; suction from silent to turbo; water level low to high.
- Lamp app (two recordings, shared later the same day): a home screen with one card per room
  (and a zone "All"), each with an on/off switch and a brightness slider, coloured by the room's
  current light. Inside a room or zone: a header with on/off and brightness, a row of scene
  tiles ("My scenes", each a round colour picture with a name), a row of lamp tiles with a
  switch each (a lamp that cannot be reached says "Unreachable"), and the automations that use
  the room. A "+" offers: add scene, add lights, add automation. "Add a scene" offers a gallery
  of ready-made scenes, a custom scene, "save current settings", an all-day scene, a colour
  palette from a photo, and scenes from other rooms. A new scene has a name, an overall scene
  brightness and the room's lamps to set; leaving without saving asks to confirm. Automation
  templates: coming home, leaving home, mimic presence, timer, lighting schedule. Editing
  "mimic presence" shows the selected rooms, what happens to lights not selected, "when" (for
  example only when it is dark), "end with", and a delete button.

### Undecided (Suggestion / proposal in the wiki; ask before it becomes a requirement)
- app-design: on a phone the room panel is a bottom sheet that can be pulled up; on a tablet it
  stands beside the model.
- app-design: the scene preview is shown in the model only, without switching the real lamps;
  a second button tries it on the real lamps.
- app-design: the list "What else the app could do" (house package, demo mode with the example
  home, time dial, who is home, air in rooms, Android device controls and quick settings, room
  temperatures in the model, open windows and doors, blinds, clean one room, "what is on"
  filter, timers, away mode, notifications, energy, widgets, several homes and guest mode).
- device-linking: the link table lives in the app; setup matches rooms to areas first, then
  devices room by room with proposals by kind and name; confirming is visual (zoom to the device,
  flash the real lamp); leftovers shown on both sides; one model device may link several
  entities; new devices show as "not in the model yet" and can be controlled from the list;
  links kept by registry id; removed devices show as "not linked"; a placed marker for new devices.
- assistant: the app's actions offered as tools; voice through the model or the Live API; the 3D
  view follows the assistant; off by default, switched on by the owner; Home Assistant Assist as
  a local alternative; hard-to-undo actions ask first; every action listed in the chat with undo.
- day-night-lighting: approach B (baked base plus a live sun) as the starting point; the house
  orientation as a new value in the house file; a new bridge call for the sun position.

## Answers
- OQ-1: When Home Assistant can't be reached or a command fails: show the last known states, greyed, with a "not connected" banner; controls are disabled until it reconnects. A failed command reverts the model and shows a short message. (Chosen in a form, 2026-11-28)
- OQ-2: Without a connection the app shows the last known states (see OQ-1). (Chosen in a form, 2026-11-28)
- OQ-4: The room and home panels and the device list in the menu are the classic dashboard; no separate screen. (Chosen in a form, 2026-11-28)
- OQ-5: Setup: enter the URL, log in on Home Assistant's own page; the app gets and refreshes its token. (Chosen in a form, 2026-11-28)
- OQ-9: Robot vacuum controls in the first version: clean selected rooms (picked by tapping them in the 3D house), vacuum/mop mode, suction level, water level. (Chosen in a form, 2026-11-28)
- OQ-12: "All radiators off" uses Home Assistant's off mode if the device has it, else its lowest temperature; "all speakers off" pauses. Buttons are worded after what happens (for example "Pause all speakers"). (Chosen in a form, 2026-11-28)
- OQ-13: Switching a quick action back brings back each device as before: only the devices that were on, each with its previous colour, brightness, temperature or playback. (Chosen in a form, 2026-11-28)
- OQ-15: Yes, grass around the house in the first version, swaying with the real wind. (Chosen in a form, 2026-11-28)
- OQ-18: Presence simulation: the user starts it (before leaving) and stops it (when back, or with an end date). (Chosen in a form, 2026-11-28)
- OQ-19: Yes, the assistant asks first before actions that are hard to undo (delete an automation or scene, rename devices or rooms): it shows what it is about to do and waits for OK. (Chosen in a form, 2026-11-28)
- Menu (follow-up to the burger menu list): linking Home Assistant devices to the 3D model and renaming devices and rooms go to a "Devices and model" page in Settings (setup flow, all devices, links, renaming); renaming a room is also possible inside Rooms. (Chosen in a form, 2026-11-28)
- Menu: add a "Heating" entry: all radiators with measured and target temperature, a dial and Boost per room, like the radiator app; schedules stay in Automations. (Chosen in a form, 2026-11-28)
- Menu: no separate Scenes entry; each room or zone manages its own scenes, like the lamp app. This replaces the earlier choice to keep "Menu > Scenes". (Chosen in a form, 2026-11-28)
- Menu navigation: "Burger menu seems good for me. But designer can propose something else. I think that burger menu is better because we have many features". (2026-11-28)
- Change to the first version (2026-11-28): "In the first version of the app there wont be grass or rain or whatever. There'll still be the weather being displayed as written in the home screen. It will just not be in the 3d house render". This replaces OQ-15 (grass) and the earlier choices "Visible weather: full effect" and "The 3D look always follows the real ... weather".
- Sun and light in the 3D house for the first version: "Day/night only": day and night lighting stays, but the sun is not drawn at its real position on the model. (Chosen in a form, 2026-11-28; options offered: keep the real sun, drop it too, day/night only.)
- Dropped effects (grass, 3D weather): not listed as "later" in the feature map; just drop them. (Chosen in a form, 2026-11-28)
- OQ-26: "Gradual": with day/night only, the house slowly gets darker towards sunset and lighter after sunrise, with a short twilight; still no sun drawn on the model. (Chosen in a form, 2026-11-28; the other option was a switch with a short fade at sunrise and sunset.)
- OQ-3: English, German and Spanish in the first version. (Chosen in a form, 2026-11-28)
- OQ-6: One address that works at home and away. (Chosen in a form, 2026-11-28)
- OQ-7: Yes, drag to rotate the house, plus a reset-camera button, in the first version. (Chosen in a form, 2026-11-28)
- OQ-8: Yes, now: linking lets the user place a marker for a device the model does not have yet. (Chosen in a form, 2026-11-28)
- OQ-10, asked whether the brand-specific holiday mode is in: "What is holiday mode? For me an automation would be ok". (2026-11-28)
- OQ-10 follow-up, heating schedule (owner's words, 2026-11-28): "Maybe show a line in a chart where the y axis is the temperature, and the x axis the 24hrs of the day. I can change the line so that i can change the temperature at certain hours. I set it, and i add that to some selected days. In an automation i should be able to set this up. And for the 7 days. I can have many automations, one automation can be used by many radiators. All radiator can have different automations. Think about how the heating of the living room is not the same as the bedroom, or bathroom. But all of those will probably be the same during the week, but maybe change a bit during the weekend."
- Heating schedules per radiator: one schedule per radiator that covers all 7 days. (Chosen in a form, 2026-11-28; the other option was several schedules per radiator.)
- Holiday: "Pause schedule": a holiday switch with a return date; schedules pause, radiators stay low, then the schedules resume. (Chosen in a form, 2026-11-28)
- OQ-11: Yes, the user can change speaker grouping in the app. (Chosen in a form, 2026-11-28)
- OQ-14: The designer decides where weather and whole-house actions appear on a phone at home level. (Chosen in a form, 2026-11-28)
- OQ-16: Yes, a room can belong to more than one zone. (Chosen in a form, 2026-11-28)
- OQ-17: Yes, "Whole home" is a built-in zone: always there, contains every room, cannot be deleted. (Chosen in a form, 2026-11-28)
- OQ-20: Yes, every action the assistant takes is listed in the chat with an undo button. (Chosen in a form, 2026-11-28)
- OQ-21: Yes, the 3D view moves to the room or device the assistant changes. (Chosen in a form, 2026-11-28)
- OQ-22: "Own project", each builder brings their own Firebase project; with the question "Does firebase accept audio as input? Could i send the audio, and it interprets it, and answers. Or how does it work? If this is not the case, then I want to do it with the claude api". (2026-11-28) Told: Firebase AI Logic (Gemini) accepts recorded audio, and the Live API gives a real-time spoken conversation; both can call app functions; the Claude API needs the phone's speech-to-text first.
- Assistant provider: "Actually lets do both. Firebase and/or Claude API. The user decides." (2026-11-28) This replaces "Firebase only".
- Assistant voice mode: "In home use live mode. In chat, the user decides which it does in the chat screen. It has those two buttons available when no text has been written in the input field." (2026-11-28)
- OQ-23: Vacuum page: the device-level controls plus start, stop and dock; the owner added "Maybe also create automations?"; follow-up chosen: a cleaning schedule (pick rooms, days and a time; also listed in Automations). (Chosen in a form, 2026-11-28)
- OQ-24: Yes, devices listed in Menu > Rooms can be controlled there. (Chosen in a form, 2026-11-28)
- OQ-25: The menu is reachable at every level. (Chosen in a form, 2026-11-28)
- OQ-27: Each user brings their own Claude API key, pasted in Settings and kept in the phone's keystore. (Chosen in a form, 2026-11-28)
- OQ-28: Live voice at every level (home, room, device), knowing which room or device the user is looking at. (Chosen in a form, 2026-11-28)
- OQ-29: With only the Claude API: speech becomes text on the phone, Claude answers, the phone reads the answer aloud. (Chosen in a form, 2026-11-28)
- OQ-30, where the holiday switch is: "I feel this is an automation so maybe there?" (2026-11-28)
- OQ-31: One holiday temperature for all radiators, set with the switch (default offered: 16 °C). (Chosen in a form, 2026-11-28)
- OQ-32: Cleaning schedules can be created in both places: a "cleaning schedule" template in Automations and from the Vacuum page. (Chosen in a form, 2026-11-28)
- OQ-33: With both providers set up, the user picks a default provider in Settings. (Chosen in a form, 2026-11-28)
- Languages (2026-11-29): "Actually, only do English". This replaces OQ-3 (English, German and Spanish). Asked how to update the approved feature map: "Reopen the map". (Chosen in a form)
- Delegation (2026-11-29), the owner's words: "Im tired of answering questions. You decide what's better. You already know my vision. Do it. Approve everything, and start with the design. That's the most important for me. Decide what's better for the app, and then do the design of the app (all of it). Tomorrow I'll check the design if i like it". From here on, answers marked "Decided by the orchestrator (owner delegated)" are the orchestrator's choices, made against product-vision.md and the owner's earlier answers, not the owner's words.
- (2026-11-30) "Do the design system step and approve it since i will not really check it. After that dk the feature mapping and approve it. After that do the technical plans. Before step 3, build i will approve, so for now do everything aytomated until the technical plans are done." Also: "If any agent needs fable, use opus for now since i reached the fable limit."
- Decided by the orchestrator (owner delegated, 2026-11-30), for the open questions of `_system_Draft.md`:
  - OQ-1: the architect decides where the shared domain components live in the foundation plan (rule of two; an ADR if a new core module); not blocking the design system.
  - OQ-2: `ly-home-mixed-night-a`: sheet, panel and floating buttons follow the app theme, as the foundation spec already says.
  - OQ-3: `dc-room-colour-night-b` (the reviewer's recommendation); `dy-home-turn-a` and `dy-home-turned-night-a` (the designer's recommendation).
  - OQ-4: keep SkeletonRows as a base component. OQ-5: the architect decides with navigation. OQ-6: no Stepper; minus and plus icon buttons. OQ-7: accepted as stated (4.79:1).
- Decided by the orchestrator (owner delegated, 2026-11-30): device-control "Pick rooms" keeps the approved spec's wording, R-11.5 "Done"; the boards change back from "Cancel" to "Done". No spec change.
- Decided by the orchestrator (owner delegated, 2026-11-30): renaming a room is the rooms page (`rm-rename-*`) everywhere, also from Devices and model (foundation spec 11.7); the list dot of a room shows its brightest lamp, as drawn.
- Decided by the orchestrator (owner delegated, 2026-11-30), foundation plan AQ-1: follow the architect's recommendation. Each owning feature plans its shared types (Zone, Scene, Weather, QuickAction, Daylight) in core:domain/core:data; a consumer such as house-view plans the tasks that show them after the owner's core tasks, and names that order in its plan. AQ-5 (the house-file copy tool outside the app) stays for the owner.
- Decided by the orchestrator (owner delegated, 2026-11-30), house-view plan AQ-1: follow the architect's recommendation; device-control's room and device panels, which house-view shows, are planned in core:ui, with their use cases in core:domain. House-view AQ-2 (renderer bridge changes) and AQ-6 (what a room without a lamp shows instead of its switch) stay for the owner.
- Decided by the orchestrator (owner delegated, 2026-11-30), rooms plan AQ-1 (tablet list beside the room): follow the architect's recommendation in the rooms plan, which stays within architecture section 07; other features with a tablet list beside a detail (heating) use the same pattern.
- Decided by the orchestrator (owner delegated, 2026-11-30), scenes plan AQ-2: gallery scenes and a new "Custom scene" start at 100 % brightness (the architect's proposal); scenes AQ-1 (a label per scene holding its owner and contents, beside the Home Assistant scene, so non-administrators can see and apply scenes) is accepted.
