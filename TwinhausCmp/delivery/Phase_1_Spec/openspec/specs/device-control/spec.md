# device-control Specification

## Purpose
Lets the user see and control the home's devices: the room panel with a short summary per
device, the full controls by kind at device level, and every change shown live in the 3D model.

## Requirements

### Requirement: R-1 Room panel lists the room's devices
At room level the room's panel SHALL list the room's devices with a short summary each.

#### Scenario: R-1.1 Linked devices listed
- **WHEN** a room opens at room level
- **THEN** the room's panel lists every device linked in that room

#### Scenario: R-1.2 Device not in the model yet listed
- **WHEN** a room opens and a device of its area is "not in the model yet"
- **THEN** that device is listed in the room's panel

#### Scenario: R-1.3 Room without devices
- **WHEN** a room with no devices opens
- **THEN** the panel shows "No devices in this room yet" with a way to Settings > Devices and model

### Requirement: R-2 Lamp summary
In the room's panel a lamp SHALL show: on or off, color, brightness in percent.

#### Scenario: R-2.1 Lamp that is on
- **WHEN** a lamp in the open room is on
- **THEN** its summary shows that it is on, its color and its brightness in percent

#### Scenario: R-2.2 Lamp that is off
- **WHEN** a lamp in the open room is off
- **THEN** its summary shows that it is off

### Requirement: R-3 Radiator summary
In the room's panel a radiator SHALL show its temperature: the measured and the target temperature, in the temperature unit chosen in Settings.

#### Scenario: R-3.1 Radiator temperature shown
- **WHEN** a room with a radiator opens
- **THEN** the radiator's summary shows its measured temperature

#### Scenario: R-3.2 Radiator temperature in the chosen unit
- **WHEN** the user has chosen °F in Settings and a room with a radiator opens
- **THEN** the radiator's temperature is shown in °F

#### Scenario: R-3.3 Target temperature in the summary
- **WHEN** a room with a radiator opens
- **THEN** the radiator's summary shows its target temperature

### Requirement: R-4 Speaker summary
In the room's panel a speaker SHALL show: title and artist, play/pause state, volume, grouping.

#### Scenario: R-4.1 Title and artist
- **WHEN** a speaker in the open room is playing
- **THEN** its summary shows the title and the artist

#### Scenario: R-4.2 Play or pause state
- **WHEN** a speaker in the open room is playing or paused
- **THEN** its summary shows whether it is playing or paused

#### Scenario: R-4.3 Volume
- **WHEN** a room with a speaker opens
- **THEN** the speaker's summary shows its volume

#### Scenario: R-4.4 Grouping
- **WHEN** a speaker in the open room is grouped with other speakers
- **THEN** its summary shows the grouping

### Requirement: R-5 Robot vacuum summary
In the room's panel the robot vacuum SHALL show what it is doing: its state in plain words (cleaning, docked, returning, error) and its battery level.

#### Scenario: R-5.1 What the robot is doing
- **WHEN** a room with the robot vacuum opens
- **THEN** its summary shows the robot's state in plain words

#### Scenario: R-5.2 Battery level
- **WHEN** a room with the robot vacuum opens
- **THEN** its summary shows the robot's battery level

### Requirement: R-6 Device-level controls by kind
At device level the app SHALL show the full controls of the open device by kind: "on and off, color, brightness, volume, target temperature, and what else the device offers".

#### Scenario: R-6.1 Controls of the open device
- **WHEN** a device opens at device level
- **THEN** the controls for that device's kind are shown

### Requirement: R-7 Lamp controls
At device level a lamp SHALL offer on and off, brightness, color and color temperature, and only the controls the lamp supports, as its supported color modes say.

#### Scenario: R-7.1 Switch a lamp on
- **WHEN** the user switches an off lamp on at device level
- **THEN** the app asks Home Assistant to switch that lamp on

#### Scenario: R-7.2 Switch a lamp off
- **WHEN** the user switches an on lamp off at device level
- **THEN** the app asks Home Assistant to switch that lamp off

#### Scenario: R-7.3 Set brightness
- **WHEN** the user sets a lamp's brightness at device level
- **THEN** the app asks Home Assistant to set that brightness

#### Scenario: R-7.4 Set color
- **WHEN** the user picks a color for a lamp at device level
- **THEN** the app asks Home Assistant to set that color

#### Scenario: R-7.5 Set color temperature
- **WHEN** the user picks a color temperature for a lamp at device level
- **THEN** the app asks Home Assistant to set that color temperature

#### Scenario: R-7.6 Lamp without color
- **WHEN** a lamp whose supported color modes have no color opens at device level
- **THEN** no color control is shown

#### Scenario: R-7.7 Lamp without color temperature
- **WHEN** a lamp whose supported color modes have no color temperature opens at device level
- **THEN** no color temperature control is shown

### Requirement: R-8 Lamp with several bulbs is controlled as one
A lamp linked to several Home Assistant entities SHALL be controlled as one device: the app treats them as one.

#### Scenario: R-8.1 Command goes to every bulb
- **WHEN** the user switches on a lamp that is linked to several entities
- **THEN** the app asks Home Assistant to switch on every linked entity

### Requirement: R-9 Radiator controls
At device level a radiator SHALL show and set its target temperature in the unit chosen in Settings, within the radiator's own minimum, maximum and step as Home Assistant reports them. It SHALL offer off only where the device has an off mode, and no Boost (Boost stays in Menu > Heating).

#### Scenario: R-9.1 Target temperature shown
- **WHEN** a radiator opens at device level
- **THEN** its target temperature is shown

#### Scenario: R-9.2 Set target temperature
- **WHEN** the user sets a radiator's target temperature at device level
- **THEN** the app asks Home Assistant to set that target temperature

#### Scenario: R-9.3 Set in the chosen unit
- **WHEN** the user has chosen °F in Settings and sets a radiator's target temperature
- **THEN** the target temperature is set in °F

#### Scenario: R-9.4 Within the radiator's range
- **WHEN** the user tries to set a target temperature above the radiator's maximum or below its minimum
- **THEN** the target temperature stops at that maximum or minimum

#### Scenario: R-9.5 In the radiator's step
- **WHEN** the user changes a radiator's target temperature
- **THEN** it changes in the radiator's step as Home Assistant reports it

#### Scenario: R-9.6 Off where the radiator has an off mode
- **WHEN** a radiator with an off mode is open at device level and the user switches it off
- **THEN** the app asks Home Assistant to set its off mode

#### Scenario: R-9.7 No off without an off mode
- **WHEN** a radiator without an off mode opens at device level
- **THEN** no off control is shown

#### Scenario: R-9.8 No Boost at device level
- **WHEN** a radiator opens at device level
- **THEN** no Boost control is shown

### Requirement: R-10 Speaker controls
At device level a speaker SHALL show what's playing and control volume and playback, with previous and next where the speaker offers them. Its grouping SHALL be shown there and changed only in Menu > Speakers.

#### Scenario: R-10.1 What is playing
- **WHEN** a playing speaker opens at device level
- **THEN** what it is playing is shown

#### Scenario: R-10.2 Pause
- **WHEN** the user pauses a playing speaker at device level
- **THEN** the app asks Home Assistant to pause it

#### Scenario: R-10.3 Play
- **WHEN** the user plays a paused speaker at device level
- **THEN** the app asks Home Assistant to play it

#### Scenario: R-10.4 Set volume
- **WHEN** the user sets a speaker's volume at device level
- **THEN** the app asks Home Assistant to set that volume

#### Scenario: R-10.5 Next
- **WHEN** the speaker offers next and the user taps next at device level
- **THEN** the app asks Home Assistant to play the next item

#### Scenario: R-10.6 Previous
- **WHEN** the speaker offers previous and the user taps previous at device level
- **THEN** the app asks Home Assistant to play the previous item

#### Scenario: R-10.7 Previous and next not offered
- **WHEN** a speaker that does not offer previous and next opens at device level
- **THEN** no previous or next control is shown

#### Scenario: R-10.8 Grouping shown, not changed here
- **WHEN** a grouped speaker opens at device level
- **THEN** its grouping is shown and there is no control to change it

### Requirement: R-11 Robot vacuum: clean selected rooms
At device level the robot vacuum SHALL offer "clean selected rooms (picked by tapping them in the 3D house)" through a "Pick rooms" mode: the button starts it, a tap on a room then selects or unselects it, and "Done" ends it. Outside it the taps of house-view R-14 apply unchanged. Where the integration cannot clean selected rooms, "Pick rooms" is not shown and a short note says so.

#### Scenario: R-11.1 Pick a room in the 3D house
- **WHEN** "Pick rooms" is on and the user taps a room in the 3D house
- **THEN** that room is selected for cleaning

#### Scenario: R-11.2 Unpick a room
- **WHEN** "Pick rooms" is on, a room is selected for cleaning and the user taps it again
- **THEN** that room is no longer selected

#### Scenario: R-11.3 Clean the selected rooms
- **WHEN** rooms are selected and the user starts cleaning them
- **THEN** the app asks Home Assistant to clean those rooms

#### Scenario: R-11.4 Pick rooms starts the mode
- **WHEN** the robot vacuum is open at device level and the user taps "Pick rooms"
- **THEN** the "Pick rooms" mode is on

#### Scenario: R-11.5 Done ends the mode
- **WHEN** "Pick rooms" is on and the user taps "Done"
- **THEN** the "Pick rooms" mode ends

#### Scenario: R-11.6 Taps outside the mode
- **WHEN** the robot vacuum is open at device level, "Pick rooms" is off and the user taps another room
- **THEN** that room opens at room level, as house-view R-14 says, and no room is selected for cleaning

#### Scenario: R-11.7 Robot cannot clean single rooms
- **WHEN** the robot's integration cannot clean selected rooms and the robot opens at device level
- **THEN** "Pick rooms" is not shown and a short note says this robot cannot clean single rooms

### Requirement: R-12 Robot vacuum: mode, suction, water level
At device level the robot vacuum SHALL offer vacuum/mop mode (vacuum, mop, and both), suction level and water level, with the levels the robot's integration lists, in its order (for example silent to turbo, low to high). These depend on the integration; the app shows them only where they exist.

#### Scenario: R-12.1 Set the mode
- **WHEN** the user picks vacuum or mop mode for the robot vacuum
- **THEN** the app asks Home Assistant to set that mode

#### Scenario: R-12.2 Set the suction level
- **WHEN** the user picks a suction level for the robot vacuum
- **THEN** the app asks Home Assistant to set that suction level

#### Scenario: R-12.3 Set the water level
- **WHEN** the user picks a water level for the robot vacuum
- **THEN** the app asks Home Assistant to set that water level

#### Scenario: R-12.4 Control the robot does not have
- **WHEN** the robot vacuum's integration has no mop mode, suction or water level
- **THEN** the missing control is not shown

#### Scenario: R-12.5 Both
- **WHEN** the robot has a mode that vacuums and mops and the user picks both
- **THEN** the app asks Home Assistant to set that mode

#### Scenario: R-12.6 Levels as the integration lists them
- **WHEN** the suction or water level control is shown
- **THEN** it offers the levels the robot's integration lists, in its order

### Requirement: R-13 Changes show at once in the model
Every change SHALL show at once in the model (optimistic), then be confirmed by Home Assistant state. A change Home Assistant does not confirm within the time set in the plan SHALL count as a failed command.

#### Scenario: R-13.1 Optimistic change
- **WHEN** the user changes a device's state
- **THEN** the model and the panel show the new state before Home Assistant confirms it

#### Scenario: R-13.2 Confirmed by Home Assistant
- **WHEN** Home Assistant reports the device's state after a change
- **THEN** the model and the panel show the state Home Assistant reports

#### Scenario: R-13.3 Change never confirmed
- **WHEN** Home Assistant does not confirm a change within the time set in the plan
- **THEN** the model is reverted and a short message is shown, as for a failed command

### Requirement: R-14 Lamp lights up live while adjusting
The 3D lamp SHALL light up in exactly the color and brightness the user chooses, live, while adjusting. While a slider is dragged Home Assistant SHALL get the value at the rate set in the plan, and the final value on release.

#### Scenario: R-14.1 Live while adjusting (manual)
- **WHEN** the user drags a lamp's brightness or color control
- **THEN** the 3D lamp follows the color and brightness while the finger moves

#### Scenario: R-14.2 Values sent while dragging
- **WHEN** the user drags a slider of a device
- **THEN** Home Assistant gets the value while dragging, at the rate set in the plan

#### Scenario: R-14.3 Final value on release
- **WHEN** the user lifts the finger from a slider
- **THEN** Home Assistant gets the final value

### Requirement: R-15 Device states shown in the model
Device states SHALL be shown directly in the model: active lights glow, heating and playing speakers are subtly highlighted (a radiator while Home Assistant reports it heating). The states shown are those Home Assistant reports.

#### Scenario: R-15.1 Active light glows (manual)
- **WHEN** a lamp is on
- **THEN** it glows in the model

#### Scenario: R-15.2 Heating radiator highlighted (manual)
- **WHEN** Home Assistant reports a radiator heating
- **THEN** it is subtly highlighted in the model

#### Scenario: R-15.3 Playing speaker highlighted (manual)
- **WHEN** a speaker is playing
- **THEN** it is subtly highlighted in the model

#### Scenario: R-15.4 Change made outside the app
- **WHEN** Home Assistant reports that a device's state changed without the app asking for it
- **THEN** the model and the panel show the new state

### Requirement: R-16 A lamp that is on looks really on
When a lamp is turned on it SHALL look like the lamp is really on: it casts light with shadows, in the color and intensity of the light bulb. A lamp does not change the look of other lamps.

#### Scenario: R-16.1 Light and shadows in the bulb's color (manual)
- **WHEN** a lamp is on
- **THEN** it casts light with shadows in the color and intensity of its bulb

#### Scenario: R-16.2 Other lamps unchanged (manual)
- **WHEN** the user switches one lamp on or off
- **THEN** the other lamps look as they did before

### Requirement: R-17 Ceiling lamps show their light, not themselves
In the view of the whole house a ceiling lamp that is on SHALL show its light and shadows only. The lamp itself appears when its room is selected.

#### Scenario: R-17.1 Whole house view (manual)
- **WHEN** a ceiling lamp is on and the app is at home level
- **THEN** its light and shadows are shown and the lamp itself is not

#### Scenario: R-17.2 Room selected (manual)
- **WHEN** the room of a ceiling lamp is open
- **THEN** the lamp itself is shown

### Requirement: R-18 Animation for a speaker or radiator that is on
The model SHALL show "a small animation when a speaker or a radiator is on": a speaker counts as on while it is playing, a radiator while Home Assistant reports it heating.

#### Scenario: R-18.1 Speaker playing (manual)
- **WHEN** a speaker is playing
- **THEN** a small animation is shown at the speaker in the model

#### Scenario: R-18.2 Radiator heating (manual)
- **WHEN** Home Assistant reports a radiator heating
- **THEN** a small animation is shown at the radiator in the model

#### Scenario: R-18.3 No animation when not on (manual)
- **WHEN** a speaker is not playing or a radiator is not heating
- **THEN** no animation is shown at it

### Requirement: R-19 Tapping a lamp in the model opens it
A tap on a lamp in the 3D house SHALL open it at device level (house-view R-3); on and off is in its controls.

#### Scenario: R-19.1 Tap opens, state unchanged
- **WHEN** at room level the user taps a lamp in the 3D house
- **THEN** the lamp opens at device level and its on or off state does not change

### Requirement: R-20 Unavailable device
A device Home Assistant reports as unavailable SHALL show "Unreachable" in its summary, and its controls SHALL be disabled.

#### Scenario: R-20.1 Unreachable in the summary
- **WHEN** Home Assistant reports a device of the open room as unavailable
- **THEN** its summary shows "Unreachable"

#### Scenario: R-20.2 Controls disabled
- **WHEN** an unavailable device is open at device level
- **THEN** its controls are disabled

### Requirement: R-21 Robot vacuum: stop and dock
At device level the robot vacuum SHALL offer stop and dock next to "clean selected rooms", as on the Vacuum page.

#### Scenario: R-21.1 Stop
- **WHEN** the robot is cleaning and the user taps stop at device level
- **THEN** the app asks Home Assistant to stop the robot

#### Scenario: R-21.2 Dock
- **WHEN** the user taps dock at device level
- **THEN** the app asks Home Assistant to send the robot back to its dock

### Requirement: R-22 Opening a device that is not in the model yet
A "not in the model yet" device opened from the panel SHALL show its controls as at device level, without a camera move.

#### Scenario: R-22.1 Controls without a camera move
- **WHEN** the user opens a "not in the model yet" device from the room's panel
- **THEN** its controls are shown and the camera does not move

### Requirement: R-23 Lamp shown in its current colour
In the room's panel each lamp SHALL be shown in its current colour, an off lamp grey (lamp app recording; owner: "how the lamps color are being displayed inside the room?"). A lamp on without colour SHALL be shown in its current white temperature where it reports one, otherwise warm white (OQ-20, decided).

#### Scenario: R-23.1 Lamp that is on shows its colour
- **WHEN** a lamp of the open room is on with a colour
- **THEN** its entry in the room's panel is shown in that colour

#### Scenario: R-23.2 Colour follows a change
- **WHEN** Home Assistant reports a new colour for a lamp of the open room
- **THEN** its entry in the room's panel is shown in the new colour

#### Scenario: R-23.3 Lamp that is off is grey
- **WHEN** a lamp of the open room is off
- **THEN** its entry in the room's panel is shown grey

#### Scenario: R-23.4 White lamp in its white temperature
- **WHEN** a lamp of the open room is on without colour and reports a white temperature
- **THEN** its entry in the room's panel is shown in that white temperature

#### Scenario: R-23.5 White lamp without a temperature
- **WHEN** a lamp of the open room is on without colour and reports no white temperature
- **THEN** its entry in the room's panel is shown warm white

### Requirement: R-24 Room panel header tinted
The room panel's header SHALL be tinted with the colours of the room's lamps that are on, as in the lamp app's recording; with no lamp on it SHALL keep its normal look (OQ-21, decided).

#### Scenario: R-24.1 Header tinted
- **WHEN** lamps of the open room are on
- **THEN** the room panel's header is tinted with the colours of those lamps

#### Scenario: R-24.2 No lamp on
- **WHEN** no lamp of the open room is on
- **THEN** the room panel's header keeps its normal look

### Requirement: R-25 A switch on each lamp in the room panel
Each lamp in the room's panel SHALL have its own on/off switch that acts at once (R-13); a tap elsewhere on the lamp SHALL open it at device level (house-view R-3.2) (OQ-22, decided).

#### Scenario: R-25.1 Switch a lamp from the panel
- **WHEN** the user switches an off lamp on with its switch in the room's panel
- **THEN** the app asks Home Assistant to switch that lamp on

#### Scenario: R-25.2 Shown at once
- **WHEN** the user switches a lamp with its switch in the room's panel
- **THEN** the panel and the model show the new state before Home Assistant confirms it

#### Scenario: R-25.3 Tap elsewhere opens the lamp
- **WHEN** the user taps a lamp in the room's panel outside its switch
- **THEN** the lamp opens at device level
