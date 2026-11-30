# house-view Specification

## Purpose
The 3D house is "where the user starts, where the 3d model with control panels are": the
home, room and device levels, the gestures and camera on the model, and what the user sees
while the house loads or when it cannot be shown.

## Requirements

### Requirement: R-1 Start at home level in the default view
When a Home Assistant is connected, the app SHALL open at home level with the camera in the default view ("Default. The Tree.js already has this"), on the isometric angle, not the last view.

#### Scenario: R-1.1 App opens at home level
- **WHEN** the app starts and a Home Assistant is connected
- **THEN** the 3D house is shown at home level

#### Scenario: R-1.2 Default view at start
- **WHEN** the app starts after the user had rotated, tilted or zoomed the house in an earlier session
- **THEN** the camera shows the default isometric view, not the last view

### Requirement: R-2 Open and leave a room by tapping
The app SHALL follow the viewer's tap rules for rooms. At home level a tap selects the room under the finger and opens it; devices are not tappable there. At room level a tap on another room moves there, and a tap on the open room returns to the home view, zoomed all the way back out. A double tap inside an open room, not zoomed in, SHALL go "Back to home". Opening a room moves the camera the way the existing viewer already does ("The Tree.js already does this").

#### Scenario: R-2.1 Tap a room at home level
- **WHEN** the user taps a room in the 3D house at home level
- **THEN** that room opens at room level

#### Scenario: R-2.2 Camera moves to the room (manual)
- **WHEN** a room opens
- **THEN** the camera moves to the room as the existing viewer does

#### Scenario: R-2.3 Tap on a device at home level opens its room
- **WHEN** the user taps a device in the 3D house at home level
- **THEN** the room under the finger opens at room level and no device opens

#### Scenario: R-2.4 Tap another room at room level
- **WHEN** a room is open and the user taps another room in the 3D house
- **THEN** that other room opens at room level

#### Scenario: R-2.5 Tap the open room
- **WHEN** a room is open and the user taps the open room outside its devices
- **THEN** the app returns to home level, zoomed all the way back out

#### Scenario: R-2.6 Double tap inside the open room
- **WHEN** a room is open, the camera is not zoomed in, and the user double taps inside the room
- **THEN** the app returns to home level

### Requirement: R-3 Open a device
The app SHALL open a device at device level when the user taps a device of the open room in the 3D house or taps it in the room's panel. A tap up to 34 px beside a device still means the device. The camera SHALL come "Close-up, limited": closer to the device, limited so it does not look coarse; the closest view is set by the viewer work and checked on the phone.

#### Scenario: R-3.1 Tap a device in the model
- **WHEN** the user taps a device of the open room in the 3D house at room level
- **THEN** that device opens at device level

#### Scenario: R-3.2 Tap a device in the room panel
- **WHEN** the user taps a device in the room's panel
- **THEN** that device opens at device level

#### Scenario: R-3.3 Camera comes close to the device
- **WHEN** a device opens at device level
- **THEN** the camera zooms closer to that device

#### Scenario: R-3.4 Close-up is limited (manual)
- **WHEN** the camera is at its closest point at device level on the phone
- **THEN** the model still looks good and not coarse

#### Scenario: R-3.5 Tap beside a device
- **WHEN** at room level the user taps up to 34 px beside a device of the open room
- **THEN** that device opens at device level

### Requirement: R-4 Back one level at a time
The app SHALL go back one level at a time: device to room, room to home. Back zooms out. At home level the back button or gesture SHALL "Close menu first": if the menu or a sheet is open it closes; otherwise the app is left.

#### Scenario: R-4.1 Back from device level
- **WHEN** the user goes back at device level
- **THEN** the app shows the device's room at room level

#### Scenario: R-4.2 Back from room level
- **WHEN** the user goes back at room level
- **THEN** the app shows the house at home level

#### Scenario: R-4.3 Back zooms out (manual)
- **WHEN** the app goes back one level
- **THEN** the camera zooms out to the previous level

#### Scenario: R-4.4 Back at home level with the menu or a sheet open
- **WHEN** the menu or a sheet is open at home level and the user presses back
- **THEN** the menu or sheet closes and the app stays open at home level

#### Scenario: R-4.5 Back at home level with nothing open
- **WHEN** nothing is open over the house at home level and the user presses back
- **THEN** the app is left

### Requirement: R-5 Tap the empty space to go back
Tapping the empty space around the house SHALL go "Back one level": from device to room, from room to home. Home has no level above it.

#### Scenario: R-5.1 Empty space at device level
- **WHEN** the user taps the empty space around the house at device level
- **THEN** the app shows the device's room at room level

#### Scenario: R-5.2 Empty space at room level
- **WHEN** the user taps the empty space around the house at room level
- **THEN** the app shows the house at home level

#### Scenario: R-5.3 Empty space at home level
- **WHEN** the user taps the empty space around the house at home level
- **THEN** the app stays at home level

### Requirement: R-6 Gestures on the 3D house
The 3D house SHALL support the viewer's gestures at "Every level" (home, room, device), within the viewer's limits: one finger rotates, two fingers tilt, pinch zooms and moves the zoomed view, a double tap while zoomed in returns to the framing. Drag to rotate is "Always on", with no setting. The exact rules are in the scenarios.

#### Scenario: R-6.1 Pinch to zoom
- **WHEN** the user pinches on the 3D house
- **THEN** the camera zooms towards the point between the fingers

#### Scenario: R-6.2 Drag to rotate
- **WHEN** the user drags one finger sideways across the 3D house
- **THEN** the house rotates and keeps its size

#### Scenario: R-6.3 Two fingers tilt
- **WHEN** the user drags two fingers up or down on the 3D house
- **THEN** the camera tilts and the angle stays where the fingers stop

#### Scenario: R-6.4 Zoomed view follows the fingers
- **WHEN** the user moves the fingers during a pinch while zoomed in
- **THEN** the zoomed view moves with them

#### Scenario: R-6.5 Zoom-out limit
- **WHEN** the user pinches out past the framing of the house or the open room
- **THEN** the camera stops at that framing

#### Scenario: R-6.6 Zoom-in limit
- **WHEN** the user pinches in until about 3 m fill the shorter side of the screen
- **THEN** the camera zooms no further in

#### Scenario: R-6.7 Double tap while zoomed in
- **WHEN** the camera is zoomed in and the user double taps the 3D house
- **THEN** the camera returns to the framing and the level does not change

#### Scenario: R-6.8 Single tap while zoomed in
- **WHEN** the camera is zoomed in and the user taps once
- **THEN** the tap acts after 0.3 s

#### Scenario: R-6.9 Gestures at room and device level
- **WHEN** the app is at room or device level and the user pinches, drags or tilts
- **THEN** the camera responds as at home level

#### Scenario: R-6.10 Rotation always on
- **WHEN** the user looks for a way to switch drag to rotate off
- **THEN** there is no such setting and drag to rotate always works

### Requirement: R-7 Reset camera
The app SHALL offer a reset-camera button. It SHALL go "Back to home": it returns to home level and its default view and undoes zoom, rotation and tilt.

#### Scenario: R-7.1 Reset at home level
- **WHEN** the user has zoomed, rotated or tilted the house at home level and taps the reset-camera button
- **THEN** the camera returns to the default isometric view

#### Scenario: R-7.2 Reset at room level
- **WHEN** the user taps the reset-camera button at room level
- **THEN** the app returns to home level in its default view

#### Scenario: R-7.3 Reset at device level
- **WHEN** the user taps the reset-camera button at device level
- **THEN** the app returns to home level in its default view

### Requirement: R-8 Loading animation
While the 3D house loads, the app SHALL display an animation that is "original and creative". What the rest of the screen shows meanwhile is for the designer to decide ("Maybe a skeleton? Or i don't know, let designer decide").

#### Scenario: R-8.1 Animation while loading
- **WHEN** the app starts and the 3D house is still loading
- **THEN** the loading animation is displayed

#### Scenario: R-8.2 House replaces the animation
- **WHEN** the 3D house has finished loading
- **THEN** the animation ends and the 3D house is shown

#### Scenario: R-8.3 Animation on retry
- **WHEN** the user taps "try again" on the error screen and the 3D house loads again
- **THEN** the loading animation is displayed

### Requirement: R-9 3D house cannot be shown
When the 3D house can't be shown on a phone (graphics problem), the app SHALL show an error screen that is "Short + usable": one plain sentence ("The 3D house couldn't be shown on this device") and "try again". The menu and panels still work.

#### Scenario: R-9.1 Error screen
- **WHEN** the 3D house can't be shown because of a graphics problem
- **THEN** the sentence "The 3D house couldn't be shown on this device" and "try again" are shown

#### Scenario: R-9.2 Try again
- **WHEN** the user taps "try again" on the error screen
- **THEN** the app tries to show the 3D house again

#### Scenario: R-9.3 Menu and panels still work
- **WHEN** the error screen is shown
- **THEN** the menu and the panels can still be used

#### Scenario: R-9.4 Failing again
- **WHEN** the 3D house still can't be shown after "try again"
- **THEN** the same error screen is shown again

### Requirement: R-10 Orientation
Phones and tablets SHALL rotate freely ("Both ways"). On rotation the app SHALL "Keep both": the same room or device, the same view, re-framed for the new shape.

#### Scenario: R-10.1 Phone rotates
- **WHEN** the user turns a phone between portrait and landscape
- **THEN** the app follows the new orientation

#### Scenario: R-10.2 Tablet rotates
- **WHEN** the user turns a tablet between portrait and landscape
- **THEN** the app follows the new orientation

#### Scenario: R-10.3 Level and view are kept
- **WHEN** a room or device is open and the screen rotates
- **THEN** the same room or device stays open with the same view, re-framed for the new shape

### Requirement: R-11 Panel placement
On a phone the room panel SHALL be a bottom sheet that can be pulled up. On a tablet the panel SHALL be beside the model at all levels; for a tablet in portrait the designer decides, using the adaptive layout rules. On a phone the home panel SHALL be the same bottom sheet that can be pulled up; where whole-house actions appear in it is the designer's choice (OQ-25, decided). The home bottom sheet SHALL keep the rooms and zones and SHALL NOT have a weather page: the hourly weather is "displayed when clicking the weather text on the home view" (R-21, weather R-19; agreed 2026-11-29). On a tablet the weather text SHALL NOT be inside the control panel: "in tablet, the weather should also look like in phone. So at the top left of the screen, not inside the control panel" (owner, 2026-11-30).

#### Scenario: R-11.1 Phone room panel is a bottom sheet
- **WHEN** a room is open on a phone
- **THEN** the room panel is shown as a bottom sheet

#### Scenario: R-11.2 Phone bottom sheet pulled up
- **WHEN** the user pulls the bottom sheet up on a phone
- **THEN** the sheet grows to show more of the panel

#### Scenario: R-11.3 Tablet panel beside the model
- **WHEN** the app shows any level (home, room or device) on a tablet in landscape
- **THEN** the panel is shown beside the model

#### Scenario: R-11.4 Phone home panel is a bottom sheet
- **WHEN** the app is at home level on a phone
- **THEN** the home panel is shown as a bottom sheet that can be pulled up

#### Scenario: R-11.5 No weather page in the home bottom sheet
- **WHEN** the app is at home level on a phone and the user pulls the home bottom sheet up
- **THEN** the bottom sheet has no weather page

#### Scenario: R-11.6 Tablet weather text not in the control panel
- **WHEN** the whole house is shown on a tablet
- **THEN** the weather text is not shown inside the control panel

### Requirement: R-12 Microphone button at every level
Once the assistant is switched on, the microphone button SHALL be shown "At any level" (home, room and device). While the assistant is off it is "Hidden".

#### Scenario: R-12.1 Home level
- **WHEN** the assistant is switched on and the app is at home level
- **THEN** the microphone button is shown

#### Scenario: R-12.2 Room level
- **WHEN** the assistant is switched on and the app is at room level
- **THEN** the microphone button is shown

#### Scenario: R-12.3 Device level
- **WHEN** the assistant is switched on and the app is at device level
- **THEN** the microphone button is shown

#### Scenario: R-12.4 Hidden while the assistant is off
- **WHEN** the assistant is switched off
- **THEN** the microphone button is not shown at any level

### Requirement: R-13 Menu at every level
The menu SHALL be reachable at every level.

#### Scenario: R-13.1 Home level
- **WHEN** the app is at home level
- **THEN** the menu can be opened

#### Scenario: R-13.2 Room level
- **WHEN** the app is at room level
- **THEN** the menu can be opened

#### Scenario: R-13.3 Device level
- **WHEN** the app is at device level
- **THEN** the menu can be opened

### Requirement: R-14 Taps at device level
At device level a tap in the 3D house SHALL work "Like room level": another device of the open room opens that device; another room moves there; the open room goes home.

#### Scenario: R-14.1 Tap another device of the open room
- **WHEN** a device is open at device level and the user taps another device of the open room in the 3D house
- **THEN** that other device opens at device level

#### Scenario: R-14.2 Tap another room
- **WHEN** a device is open at device level and the user taps another room in the 3D house
- **THEN** that other room opens at room level

#### Scenario: R-14.3 Tap the open room
- **WHEN** a device is open at device level and the user taps its room outside its devices
- **THEN** the app returns to home level

### Requirement: R-15 Zones in the home panel
At home level the panel SHALL also display the zones: "when viewing the complete home, the control panel should also display zones". The built-in "Whole home" zone SHALL NOT be listed among them; the home panel is the whole home (OQ-22, decided).

#### Scenario: R-15.1 A created zone is shown at home level
- **WHEN** the user has created Zone B and is at home level
- **THEN** the home panel shows Zone B

#### Scenario: R-15.2 A new zone appears in the home panel
- **WHEN** the user creates Zone C and then goes back to home level
- **THEN** the home panel shows Zone C

#### Scenario: R-15.3 Whole home not listed as a zone
- **WHEN** the user is at home level
- **THEN** "Whole home" is not listed among the zones of the home panel

### Requirement: R-16 Rooms in the home panel
At home level the panel SHALL list the rooms of the home, as the lamp app's home lists its rooms (screen recording handed over 2026-11-29; the owner wants "something similar").

#### Scenario: R-16.1 Every room listed at home level
- **WHEN** the user is at home level
- **THEN** the home panel lists every room of the 3D house

### Requirement: R-17 Tap a room in the home panel
A tap on a room in the home panel SHALL open that room at room level, as a tap on the room in the 3D house does (R-2.1) (OQ-20, decided).

#### Scenario: R-17.1 Room opens from the home panel
- **WHEN** the user taps Room A in the home panel
- **THEN** Room A opens at room level

### Requirement: R-18 Tap a zone in the home panel
A tap on a zone in the home panel SHALL open the zone in the panel: its scenes as tiles to apply and its rooms' devices (zones R-7, R-12). Its rooms SHALL be highlighted in the 3D house and the camera SHALL stay at home level. Back or a tap on the empty space SHALL return to the home panel (OQ-21, decided).

#### Scenario: R-18.1 The zone's scenes in the panel
- **WHEN** the user taps Zone B in the home panel
- **THEN** the panel shows Zone B's scenes as tiles to apply

#### Scenario: R-18.2 The zone's devices in the panel
- **WHEN** the user taps Zone B in the home panel
- **THEN** the panel shows the devices of Zone B's rooms

#### Scenario: R-18.3 The zone's rooms highlighted
- **WHEN** the user taps Zone B in the home panel
- **THEN** the rooms of Zone B are highlighted in the 3D house

#### Scenario: R-18.4 The camera stays at home level
- **WHEN** the user taps Zone B in the home panel
- **THEN** the camera stays at home level and no room opens

#### Scenario: R-18.5 Back returns to the home panel
- **WHEN** Zone B is open in the panel and the user goes back
- **THEN** the home panel is shown again

#### Scenario: R-18.6 Empty space returns to the home panel
- **WHEN** Zone B is open in the panel and the user taps the empty space around the house
- **THEN** the home panel is shown again

### Requirement: R-19 What a room or zone entry shows
A room or zone entry in the home panel SHALL show its name, tinted with the colours of its lamps that are on. A room entry SHALL have one switch for all its lamps, the lights room action (quick-actions R-2). No brightness bar and no icons SHALL be shown in the first version (OQ-23, decided).

#### Scenario: R-19.1 Name shown
- **WHEN** the user is at home level
- **THEN** each room and zone entry in the home panel shows its name

#### Scenario: R-19.2 Tinted with the lamps that are on
- **WHEN** lamps of Room A are on
- **THEN** Room A's entry in the home panel is tinted with the colours of those lamps

#### Scenario: R-19.3 One switch for all lamps of a room
- **WHEN** the user taps the switch of Room A's entry in the home panel
- **THEN** it acts as the lights room action of Room A

#### Scenario: R-19.4 No brightness bar and no icon
- **WHEN** the user is at home level
- **THEN** no room or zone entry in the home panel shows a brightness bar or an icon

### Requirement: R-21 Weather text on the home view is tappable
The weather text SHALL be shown at the top left of the screen over the house, on a phone and on a tablet alike: "in tablet, the weather should also look like in phone. So at the top left of the screen, not inside the control panel". It SHALL be visible when the whole house is shown and SHALL be hidden when a room, a device or a zone is open: "It should be visible when watching the whole house. Disappear when watching a room or device or zone" (owner, 2026-11-30). The weather text SHALL be tappable; a tap shows the next 24 hours in the control panel (weather R-19): "When clicked it should appear the 24hrs in the control panel as it is now" (owner, 2026-11-30; first agreed 2026-11-29).

#### Scenario: R-21.1 Tap the weather text
- **WHEN** the whole house is shown and the user taps the weather text
- **THEN** the next 24 hours of the weather are shown in the control panel

#### Scenario: R-21.2 Phone weather text at the top left
- **WHEN** the whole house is shown on a phone
- **THEN** the weather text is shown at the top left of the screen over the house

#### Scenario: R-21.3 Tablet weather text at the top left
- **WHEN** the whole house is shown on a tablet
- **THEN** the weather text is shown at the top left of the screen over the house

#### Scenario: R-21.4 Hidden when a room is open
- **WHEN** the user opens a room
- **THEN** the weather text is hidden

#### Scenario: R-21.5 Hidden when a device is open
- **WHEN** the user opens a device
- **THEN** the weather text is hidden

#### Scenario: R-21.6 Hidden when a zone is open
- **WHEN** the user opens a zone
- **THEN** the weather text is hidden

#### Scenario: R-21.7 Shown again at the whole house
- **WHEN** a room is open and the user returns to the whole house
- **THEN** the weather text is shown again

### Requirement: R-20 Order of the home panel: rooms first, zones at the bottom
The home panel SHALL list the rooms first, alphabetically (rooms R-14), then the zones at the bottom, in the order they were created (zones R-1.4): "zones should be displayed at the bottom of the control panel, below rooms" (owner, 2026-11-30; replaces OQ-24).

#### Scenario: R-20.1 Rooms before zones
- **WHEN** the user has created a zone and is at home level
- **THEN** the zones are listed after the rooms, at the bottom of the home panel

#### Scenario: R-20.2 Zones in order of creation
- **WHEN** the user created Zone B before Zone C
- **THEN** Zone B is listed before Zone C in the home panel

#### Scenario: R-20.3 Rooms alphabetically
- **WHEN** the user is at home level
- **THEN** the rooms in the home panel are listed alphabetically by name
