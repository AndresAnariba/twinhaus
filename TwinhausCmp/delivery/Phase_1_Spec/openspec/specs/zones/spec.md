# zones Specification

## Purpose
Zones let the user "group rooms, and add scenes. Basically like a room but more than one
room": user-created zones, the built-in "Whole home" zone, and the Menu > Zones page.

## Requirements

### Requirement: R-1 Zones list
The app SHALL offer a Zones entry in the menu. Menu > Zones SHALL list all zones by name,
the built-in "Whole home" zone included.

#### Scenario: R-1.1 Open Menu > Zones
- **WHEN** the user opens Menu > Zones
- **THEN** every zone is listed with its name

#### Scenario: R-1.2 Whole home listed
- **WHEN** the user opens Menu > Zones
- **THEN** the "Whole home" zone is in the list

#### Scenario: R-1.3 No zones created yet
- **WHEN** the user opens Menu > Zones and has not created a zone
- **THEN** the list shows only the "Whole home" zone

#### Scenario: R-1.4 Order of the list
- **WHEN** the user opens Menu > Zones with zones they created
- **THEN** "Whole home" is listed first, then the user's zones in the order they were created

### Requirement: R-2 Create a zone by tapping rooms
The app SHALL let the user create a zone: "create a zone, tap its rooms in the 3D house,
name it". A saved zone SHALL then appear in Menu > Zones.

#### Scenario: R-2.1 Tap a room while creating
- **WHEN** the user is creating a zone and taps a room in the 3D house
- **THEN** that room is added to the rooms of the zone being created

#### Scenario: R-2.2 Save a named zone
- **WHEN** the user has tapped the zone's rooms, entered a name and saves
- **THEN** the zone appears in Menu > Zones under that name, containing the tapped rooms

#### Scenario: R-2.3 A tap does not open the room
- **WHEN** the user is creating a zone and taps a room in the 3D house
- **THEN** the room is not opened

#### Scenario: R-2.4 Second tap removes the room
- **WHEN** the user is creating a zone and taps a room that is already added
- **THEN** the room is removed from the rooms of the zone being created

#### Scenario: R-2.5 Picked rooms highlighted
- **WHEN** a room is added to the zone being created
- **THEN** that room is highlighted in the 3D house

#### Scenario: R-2.6 Start from Menu > Zones
- **WHEN** the user taps the "+" button in Menu > Zones
- **THEN** the 3D house opens for picking the zone's rooms

### Requirement: R-3 A zone has a name
A zone MUST be named ("name it") before it is saved.

#### Scenario: R-3.1 Save without a name
- **WHEN** the user tries to save a zone without entering a name
- **THEN** the zone is not saved

#### Scenario: R-3.2 Save disabled without a name
- **WHEN** no name has been entered for the zone being created
- **THEN** saving is disabled

### Requirement: R-4 A room in several zones
A room SHALL be able to belong to more than one zone.

#### Scenario: R-4.1 Room already in another zone
- **WHEN** the user creates a zone and taps a room that is already in another zone
- **THEN** the room is added to the new zone and stays in the other zone

### Requirement: R-5 Built-in "Whole home" zone
"Whole home" SHALL be a built-in zone: always there, contains every room, cannot be deleted.

#### Scenario: R-5.1 Always there
- **WHEN** the app has a 3D house and the user has not created any zone
- **THEN** the "Whole home" zone exists

#### Scenario: R-5.2 Contains every room
- **WHEN** the user opens the "Whole home" zone
- **THEN** it contains every room of the 3D house

#### Scenario: R-5.3 Cannot be deleted
- **WHEN** the user looks for a way to delete the "Whole home" zone
- **THEN** no delete action is offered for it

#### Scenario: R-5.4 Whole home cannot be edited
- **WHEN** the user opens the "Whole home" zone
- **THEN** no action to rename it or change its rooms is offered

### Requirement: R-6 Delete a created zone
A zone the user created SHALL be deletable; only "Whole home" "cannot be deleted".

#### Scenario: R-6.1 Delete a created zone
- **WHEN** the user deletes a zone they created
- **THEN** the zone is no longer listed in Menu > Zones

#### Scenario: R-6.2 Rooms stay after deleting a zone
- **WHEN** the user deletes a zone they created
- **THEN** its rooms stay in the 3D house and in every other zone they belong to

#### Scenario: R-6.3 Deleting asks first
- **WHEN** the user chooses to delete a zone they created
- **THEN** the app asks to confirm before the zone is deleted

#### Scenario: R-6.4 Scenes deleted with the zone
- **WHEN** the user confirms deleting a zone that has scenes
- **THEN** the zone's scenes are deleted with it

### Requirement: R-7 A zone has its own scenes
A zone SHALL appear "like a room with its own scenes": each zone manages its own scenes in
Zones. How scenes are created, edited and applied is specified by the scenes feature.

#### Scenario: R-7.1 Open a zone
- **WHEN** the user opens a zone in Menu > Zones
- **THEN** the zone's own scenes are shown

#### Scenario: R-7.2 Scenes belong to one zone
- **WHEN** the user opens a zone that has no scenes of its own while another zone has scenes
- **THEN** the other zone's scenes are not shown in it

### Requirement: R-8 At least two rooms
A zone MUST contain at least two rooms ("more than one room").

#### Scenario: R-8.1 Fewer than two rooms
- **WHEN** the zone being created or edited has fewer than two rooms
- **THEN** saving is disabled

### Requirement: R-9 Unique zone names
A zone's name MUST differ from the name of every other zone and every room.

#### Scenario: R-9.1 Name of another zone
- **WHEN** the user saves a zone with the name of another zone
- **THEN** the zone is not saved and a short message says the name is already used

#### Scenario: R-9.2 Name of a room
- **WHEN** the user saves a zone with the name of a room
- **THEN** the zone is not saved and a short message says the name is already used

### Requirement: R-10 Leave without saving
When the user leaves the creation or editing of a zone with unsaved changes, the app SHALL ask to confirm.

#### Scenario: R-10.1 Leaving asks first
- **WHEN** the user leaves the creation of a zone without saving
- **THEN** the app asks to confirm before discarding it

#### Scenario: R-10.2 Confirm discards
- **WHEN** the user confirms leaving without saving
- **THEN** no zone is saved and Menu > Zones is unchanged

### Requirement: R-11 Edit a created zone
A zone the user created SHALL be renamable, and its rooms SHALL be changeable from the zone with the same tap-rooms flow as creating.

#### Scenario: R-11.1 Rename
- **WHEN** the user renames a zone they created and saves
- **THEN** the zone is listed under the new name

#### Scenario: R-11.2 Change rooms
- **WHEN** the user taps rooms of a zone they created to add or remove them and saves
- **THEN** the zone contains the rooms as changed

### Requirement: R-12 A zone shows its rooms' devices
Like a room, a zone SHALL list its rooms' devices with their current states, controllable as in Menu > Rooms, and the 3D house SHALL highlight the zone's rooms.

#### Scenario: R-12.1 Devices with states
- **WHEN** the user opens a zone
- **THEN** the devices of its rooms are listed with their current states

#### Scenario: R-12.2 Devices controllable
- **WHEN** the user switches a device in a zone's list
- **THEN** the device is controlled as it is from Menu > Rooms

#### Scenario: R-12.3 Rooms highlighted
- **WHEN** the user opens a zone
- **THEN** the zone's rooms are highlighted in the 3D house

### Requirement: R-14 Zones without a connection
While Home Assistant is not connected, zones SHALL be shown from the phone's copy; creating, editing and deleting zones SHALL be disabled with a short note until Home Assistant is reachable again (OQ-14, decided).

#### Scenario: R-14.1 Create while not connected
- **WHEN** Home Assistant is not connected and the user opens Menu > Zones
- **THEN** creating a zone is disabled and a short note says why

#### Scenario: R-14.2 Delete while not connected
- **WHEN** Home Assistant is not connected and the user opens a zone they created
- **THEN** deleting the zone is disabled

#### Scenario: R-14.3 Zones shown from the phone's copy
- **WHEN** Home Assistant is not connected and the user opens Menu > Zones
- **THEN** the zones known from the last connection are listed

#### Scenario: R-14.4 Edit while not connected
- **WHEN** Home Assistant is not connected and the user opens a zone they created
- **THEN** renaming the zone and changing its rooms are disabled

#### Scenario: R-14.5 Enabled again after reconnecting
- **WHEN** Home Assistant becomes reachable again
- **THEN** creating, editing and deleting zones work again

### Requirement: R-15 Rooms after a rebuilt model
After the model is rebuilt, removed rooms SHALL leave every zone and new rooms SHALL join only "Whole home".

#### Scenario: R-15.1 Removed room
- **WHEN** the rebuilt model no longer has a room that was in a zone
- **THEN** that room is in no zone

#### Scenario: R-15.2 New room
- **WHEN** the rebuilt model has a new room
- **THEN** the room is in "Whole home" and in no other zone

### Requirement: R-16 Zones kept in Home Assistant
Zones SHALL be kept in Home Assistant, so that every phone connected to the same Home Assistant shares them: created data "Should be synced through all devices from this house"; "If it is doable through home assistant let's do it like that". The built-in "Whole home" zone stays built in (R-5).

#### Scenario: R-16.1 Kept after restart
- **WHEN** the user has created a zone and restarts the app
- **THEN** the zone is still listed in Menu > Zones

#### Scenario: R-16.2 A zone created on one phone is on another phone
- **WHEN** the user creates a zone on one phone
- **THEN** the zone is listed in Menu > Zones on another phone connected to the same Home Assistant

#### Scenario: R-16.3 A zone changed on one phone is changed on another phone
- **WHEN** the user renames a zone or changes its rooms on one phone
- **THEN** another phone connected to the same Home Assistant shows the zone as changed

#### Scenario: R-16.4 A zone deleted on one phone is gone on another phone
- **WHEN** the user deletes a zone on one phone
- **THEN** the zone is no longer listed on another phone connected to the same Home Assistant

### Requirement: R-17 Rooms without an area or sharing one
While creating or editing a zone, a room linked to no area SHALL NOT be added, and a tap on it SHALL show a short note why; rooms linked to the same area SHALL be added and removed together (OQ-15, decided).

#### Scenario: R-17.1 Room linked to no area
- **WHEN** the user is creating a zone and taps a room that is linked to no area
- **THEN** the room is not added and a short note says why

#### Scenario: R-17.2 Rooms sharing an area added together
- **WHEN** the user is creating a zone and taps a room whose area is linked to another room as well
- **THEN** both rooms are added to the zone

#### Scenario: R-17.3 Rooms sharing an area removed together
- **WHEN** the user is creating a zone and taps an added room whose area is linked to another added room
- **THEN** both rooms are removed from the zone

### Requirement: R-18 Users who are not administrators
A user who is not a Home Assistant administrator SHALL see and use the shared zones; creating, editing and deleting zones SHALL be disabled with a short note why (OQ-16, decided).

#### Scenario: R-18.1 Zones listed
- **WHEN** a user who is not an administrator opens Menu > Zones
- **THEN** the shared zones are listed

#### Scenario: R-18.2 Creating disabled with a note
- **WHEN** a user who is not an administrator opens Menu > Zones
- **THEN** creating a zone is disabled and a short note says why

#### Scenario: R-18.3 Editing and deleting disabled
- **WHEN** a user who is not an administrator opens a created zone
- **THEN** renaming it, changing its rooms and deleting it are disabled

### Requirement: R-19 The last saved change counts
When two phones change the same zone, the last one saved SHALL count; the other phone SHALL show it as soon as Home Assistant reports it (OQ-17, decided).

#### Scenario: R-19.1 Last save wins
- **WHEN** one phone renames Zone B and another phone then renames Zone B differently
- **THEN** both phones show Zone B with the name the second phone saved
