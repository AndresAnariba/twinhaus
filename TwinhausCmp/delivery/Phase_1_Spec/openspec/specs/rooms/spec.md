# rooms Specification

## Purpose
Menu > Rooms lists all rooms of the home with their devices and current states, lets the user control those devices and see and add the room's own scenes, and lets an administrator rename a room.

## Requirements

### Requirement: R-1 Rooms entry lists all rooms
Menu > Rooms SHALL list all rooms ("there you can see all rooms").

#### Scenario: R-1.1 All rooms listed
- **WHEN** the user opens Menu > Rooms
- **THEN** every room of the home is listed

### Requirement: R-2 Devices with their current states
Each room in Menu > Rooms SHALL show its devices with their current states.

#### Scenario: R-2.1 A room's devices listed
- **WHEN** the user looks at a room in Menu > Rooms
- **THEN** the devices of that room are shown

#### Scenario: R-2.2 Current state shown
- **WHEN** a device of the room is shown in Menu > Rooms
- **THEN** its current state from Home Assistant is shown with it

#### Scenario: R-2.3 State changed in Home Assistant
- **WHEN** a shown device's state changes in Home Assistant while Menu > Rooms is open
- **THEN** the shown state changes to the new state

### Requirement: R-3 Devices controllable in Rooms
Devices listed in Menu > Rooms SHALL be controllable there. Every change SHALL show at once, then be confirmed by Home Assistant.

#### Scenario: R-3.1 Control a device from Rooms
- **WHEN** the user changes a device listed in Menu > Rooms
- **THEN** the command is sent to Home Assistant

#### Scenario: R-3.2 Change shown at once
- **WHEN** the user changes a device listed in Menu > Rooms
- **THEN** the new state is shown at once, before Home Assistant confirms it

#### Scenario: R-3.3 Change confirmed by Home Assistant
- **WHEN** Home Assistant reports the device's new state after the command
- **THEN** the shown state is the state Home Assistant reported

### Requirement: R-4 Failed command in Rooms
When a command sent from Menu > Rooms fails, the app SHALL revert the shown state and show a short message.

#### Scenario: R-4.1 State reverted
- **WHEN** a command sent from Menu > Rooms fails
- **THEN** the device shows the state it had before the command

#### Scenario: R-4.2 Short message
- **WHEN** a command sent from Menu > Rooms fails
- **THEN** a short message is shown

### Requirement: R-5 Device added later in Home Assistant
A device added later in Home Assistant SHALL appear at once in its room's list in Menu > Rooms as "not in the model yet" and SHALL be controllable from the list.

#### Scenario: R-5.1 New device appears in its room
- **WHEN** a device of a linkable kind is added in Home Assistant in an area linked to a room
- **THEN** it appears in that room's list in Menu > Rooms marked "not in the model yet"

#### Scenario: R-5.2 New device controllable
- **WHEN** the user changes a device marked "not in the model yet" in Menu > Rooms
- **THEN** the command is sent to Home Assistant

### Requirement: R-6 The room's scenes
Each room in Menu > Rooms SHALL show its scenes, the scenes that belong to that room.

#### Scenario: R-6.1 Scenes of the room shown
- **WHEN** the user looks at a room in Menu > Rooms
- **THEN** the scenes that belong to that room are shown

#### Scenario: R-6.2 Scenes of other rooms not shown
- **WHEN** the user looks at a room in Menu > Rooms
- **THEN** scenes that belong to another room or to a zone are not shown in it

### Requirement: R-7 Add a scene for this room
Each room in Menu > Rooms SHALL offer adding a scene "which would be specific for this room".

#### Scenario: R-7.1 Add a scene from a room
- **WHEN** the user chooses to add a scene in a room in Menu > Rooms
- **THEN** creating a scene starts for that room

#### Scenario: R-7.2 New scene belongs to the room
- **WHEN** a scene added from a room in Menu > Rooms is saved
- **THEN** it belongs to that room and is shown among its scenes

### Requirement: R-8 Rename a room in Rooms
Renaming a room SHALL also be possible inside Menu > Rooms, and SHALL change the real name "In Home Assistant" (needs an administrator).

#### Scenario: R-8.1 Administrator renames a room
- **WHEN** an administrator renames a room in Menu > Rooms
- **THEN** the name of the room's linked area is changed in Home Assistant

#### Scenario: R-8.2 New name shown
- **WHEN** renaming a room in Menu > Rooms succeeds
- **THEN** the room is listed with its new name

### Requirement: R-9 Renaming disabled for a non-administrator
For a user who is not an administrator, renaming a room in Menu > Rooms SHALL be disabled with a short note why.

#### Scenario: R-9.1 Renaming disabled
- **WHEN** a user who is not an administrator looks at a room in Menu > Rooms
- **THEN** renaming the room is disabled

#### Scenario: R-9.2 Note why
- **WHEN** a user who is not an administrator looks at a room in Menu > Rooms
- **THEN** a short note says why renaming is disabled

### Requirement: R-10 Failed rename
When renaming a room fails, the app SHALL keep the old name and show a short message.

#### Scenario: R-10.1 Old name kept
- **WHEN** Home Assistant rejects renaming a room
- **THEN** the room keeps its old name

#### Scenario: R-10.2 Short message
- **WHEN** Home Assistant rejects renaming a room
- **THEN** a short message is shown

### Requirement: R-11 Home Assistant names
Menu > Rooms SHALL show the Home Assistant names of rooms and devices.

#### Scenario: R-11.1 Room shows its area's name
- **WHEN** a room linked to a Home Assistant area is listed in Menu > Rooms
- **THEN** it is shown with the area's name from Home Assistant

#### Scenario: R-11.2 Device shows its Home Assistant name
- **WHEN** a linked device is listed in Menu > Rooms
- **THEN** it is shown with its name from Home Assistant

### Requirement: R-12 Rooms without a connection
When Home Assistant cannot be reached, Menu > Rooms SHALL show the last known states, greyed, and SHALL disable controls until it reconnects.

#### Scenario: R-12.1 Last known states greyed
- **WHEN** the connection is lost while Menu > Rooms is shown
- **THEN** each device shows its last known state, greyed

#### Scenario: R-12.2 Device controls disabled
- **WHEN** the connection is lost while Menu > Rooms is shown
- **THEN** the device controls are disabled

#### Scenario: R-12.3 Renaming disabled
- **WHEN** the connection is lost while Menu > Rooms is shown
- **THEN** renaming a room is disabled

#### Scenario: R-12.4 Controls back after reconnecting
- **WHEN** the app reconnects to Home Assistant while Menu > Rooms is shown
- **THEN** the device controls are enabled again

### Requirement: R-13 Which rooms are listed
Menu > Rooms SHALL list the rooms of the 3D model. A room linked to no area SHALL be listed with its model name. Devices without a room SHALL stay under "Other devices" in Devices and model only.

#### Scenario: R-13.1 Model rooms listed
- **WHEN** the user opens Menu > Rooms
- **THEN** the rooms listed are the rooms of the 3D model

#### Scenario: R-13.2 Room linked to no area
- **WHEN** a room of the model is linked to no area
- **THEN** it is listed in Menu > Rooms with its model name

#### Scenario: R-13.3 Devices without a room not in Rooms
- **WHEN** a device has no room
- **THEN** it is not listed in Menu > Rooms

### Requirement: R-14 Rooms in alphabetical order
Menu > Rooms SHALL list the rooms alphabetically by name.

#### Scenario: R-14.1 Alphabetical order
- **WHEN** the user opens Menu > Rooms
- **THEN** the rooms are listed alphabetically by name

### Requirement: R-15 Same device summary as the room panel
Each device in Menu > Rooms SHALL show the same short summary as in the room panel.

#### Scenario: R-15.1 Same summary
- **WHEN** a device is listed in Menu > Rooms
- **THEN** it shows the same short summary as in the room panel

#### Scenario: R-15.2 Lamp in its current colour
- **WHEN** a lamp listed in Menu > Rooms is on with a colour
- **THEN** it is shown in that colour, as in the room panel

### Requirement: R-16 Device controls on top of Rooms
Tapping a device in Menu > Rooms SHALL open the same device controls as the room panel, on top of Rooms, without leaving it.

#### Scenario: R-16.1 Controls open
- **WHEN** the user taps a device in Menu > Rooms
- **THEN** the same device controls as in the room panel open

#### Scenario: R-16.2 Rooms stays open
- **WHEN** the user closes device controls opened from Menu > Rooms
- **THEN** Menu > Rooms is shown as before

### Requirement: R-17 The 3D model follows changes made in Rooms
A change made in Menu > Rooms SHALL also show in the 3D model.

#### Scenario: R-17.1 Model shows the new state
- **WHEN** the user changes a device in Menu > Rooms and then goes back to Home
- **THEN** the 3D model shows the device's new state

### Requirement: R-18 Apply a scene from Rooms
Tapping a scene of a room in Menu > Rooms SHALL apply it, as in the room panel.

#### Scenario: R-18.1 Scene applied
- **WHEN** the user taps a scene of a room in Menu > Rooms
- **THEN** the scene is applied

### Requirement: R-19 Manage the room's scenes in Rooms
Each room in Menu > Rooms SHALL let the user edit, rename and delete its own scenes.

#### Scenario: R-19.1 Edit a scene
- **WHEN** the user chooses to edit a scene of a room in Menu > Rooms
- **THEN** editing that scene starts

#### Scenario: R-19.2 Rename a scene
- **WHEN** the user renames a scene of a room in Menu > Rooms
- **THEN** the scene is shown with its new name

#### Scenario: R-19.3 Delete a scene
- **WHEN** the user deletes a scene of a room in Menu > Rooms
- **THEN** the scene is no longer shown among the room's scenes

### Requirement: R-20 Empty room
A room with no devices SHALL show "No devices in this room yet"; a room with no scenes SHALL show "No scenes yet" next to adding a scene.

#### Scenario: R-20.1 No devices
- **WHEN** the user looks at a room without devices in Menu > Rooms
- **THEN** "No devices in this room yet" is shown

#### Scenario: R-20.2 No scenes
- **WHEN** the user looks at a room without scenes in Menu > Rooms
- **THEN** "No scenes yet" is shown next to adding a scene

### Requirement: R-21 Names refused when renaming
Renaming a room SHALL refuse an empty name and a name another area already has, with a short message.

#### Scenario: R-21.1 Empty name refused
- **WHEN** the user tries to save an empty name for a room
- **THEN** the name is not saved and a short message is shown

#### Scenario: R-21.2 Name already used refused
- **WHEN** the user tries to save a name that another area already has
- **THEN** the name is not saved and a short message is shown

### Requirement: R-22 Renaming a shared area
When two rooms are linked to the same area, renaming one SHALL rename the area, and the rename screen SHALL say so before saving.

#### Scenario: R-22.1 Warning before saving
- **WHEN** the user renames a room whose area is linked to another room as well
- **THEN** the rename screen says that both rooms get the new name before saving

#### Scenario: R-22.2 Both rooms renamed
- **WHEN** renaming a room whose area is linked to another room succeeds
- **THEN** both rooms are shown with the new name

### Requirement: R-23 Unreachable device
A device that Home Assistant reports as unavailable SHALL show "Unreachable", with its control disabled.

#### Scenario: R-23.1 Unreachable shown
- **WHEN** Home Assistant reports a device listed in Menu > Rooms as unavailable
- **THEN** the device shows "Unreachable"

#### Scenario: R-23.2 Control disabled
- **WHEN** Home Assistant reports a device listed in Menu > Rooms as unavailable
- **THEN** the device's control is disabled

### Requirement: R-24 Show in the house
Each room in Menu > Rooms SHALL offer "Show in the house", which opens Home at that room's level.

#### Scenario: R-24.1 Open the room in the 3D house
- **WHEN** the user chooses "Show in the house" for a room in Menu > Rooms
- **THEN** Home opens at that room's level

### Requirement: R-25 Connection banner in Rooms
When Home Assistant cannot be reached, Menu > Rooms SHALL show the same connection banner as everywhere else in the app.

#### Scenario: R-25.1 Banner shown
- **WHEN** the connection is lost while Menu > Rooms is shown
- **THEN** the same connection banner as elsewhere in the app is shown

### Requirement: R-26 Room header tinted in Rooms
A room in Menu > Rooms SHALL have a header tinted with the colours of the room's lamps that are on, as the room panel (device-control R-24); with no lamp on it SHALL keep its normal look. There is still no room on/off switch or brightness slider (OQ-12) (OQ-15, decided).

#### Scenario: R-26.1 Header tinted
- **WHEN** lamps of Room A are on and the user looks at Room A in Menu > Rooms
- **THEN** its header is tinted with the colours of those lamps

#### Scenario: R-26.2 No lamp on
- **WHEN** no lamp of Room A is on and the user looks at Room A in Menu > Rooms
- **THEN** its header keeps its normal look
