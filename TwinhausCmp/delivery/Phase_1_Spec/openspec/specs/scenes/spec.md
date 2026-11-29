# scenes Specification

## Purpose
Lets the user create, preview, apply and manage scenes: lamp colour and brightness, and a
radiator temperature when wanted, for one room or one zone, stored in the app.

## Requirements

### Requirement: R-1 Scenes are kept in Home Assistant
Scenes SHALL be kept in Home Assistant, so that every phone connected to the same Home Assistant shares them: "All created scenes ... Should be synced through all devices from this house"; "If it is doable through home assistant let's do it like that".

#### Scenario: R-1.1 A saved scene is kept after a restart
- **WHEN** the user saves a scene and the app is restarted
- **THEN** the scene is still there

#### Scenario: R-1.2 A scene saved on one phone is on another phone
- **WHEN** the user saves a scene on one phone
- **THEN** the scene is listed on another phone connected to the same Home Assistant

#### Scenario: R-1.3 A scene changed on one phone is changed on another phone
- **WHEN** the user edits or renames a scene on one phone
- **THEN** another phone connected to the same Home Assistant shows the scene as changed

#### Scenario: R-1.4 A scene deleted on one phone is gone on another phone
- **WHEN** the user deletes a scene on one phone
- **THEN** the scene is no longer listed on another phone connected to the same Home Assistant

#### Scenario: R-1.5 The scene's room or zone is shared
- **WHEN** the user saves a scene for Room A on one phone
- **THEN** another phone connected to the same Home Assistant shows the scene as belonging to Room A

### Requirement: R-2 A scene belongs to one room or one zone
A scene SHALL belong to one room or to a zone (several rooms).

#### Scenario: R-2.1 A scene created for a room belongs to that room
- **WHEN** the user creates a scene for Room A
- **THEN** the scene belongs to Room A

#### Scenario: R-2.2 A scene created for a zone belongs to that zone
- **WHEN** the user creates a scene for Zone B
- **THEN** the scene belongs to Zone B

#### Scenario: R-2.3 A scene can belong to the built-in "Whole home" zone
- **WHEN** the user creates a scene for the "Whole home" zone
- **THEN** the scene belongs to "Whole home"

### Requirement: R-3 Lamp colour and brightness in a scene
A scene SHALL set colour and brightness per lamp. Every lamp of the room or zone SHALL be in the scene, each with on/off, colour and brightness; the user SHALL be able to set a lamp to off.

#### Scenario: R-3.1 Colour per lamp
- **WHEN** the user sets a colour for a lamp in a scene and saves it
- **THEN** the scene holds that colour for that lamp

#### Scenario: R-3.2 Brightness per lamp
- **WHEN** the user sets a brightness for a lamp in a scene and saves it
- **THEN** the scene holds that brightness for that lamp

#### Scenario: R-3.3 Every lamp of the room is in the scene
- **WHEN** Room A has three lamps and the user creates a scene for Room A
- **THEN** the scene holds on/off, colour and brightness for all three lamps

#### Scenario: R-3.4 A lamp set to off
- **WHEN** the user sets a lamp to off in a scene and saves it
- **THEN** the scene holds that lamp as off

### Requirement: R-4 Radiator temperature when wanted
A scene SHALL be able to hold a radiator temperature "when wanted", per radiator and optional; a scene without a radiator temperature is valid. When the scene is applied, radiators without a temperature SHALL be left as they are.

#### Scenario: R-4.1 Temperature included
- **WHEN** the user sets a temperature for a radiator in a scene and saves it
- **THEN** the scene holds that temperature for that radiator

#### Scenario: R-4.2 Temperature left out
- **WHEN** the user saves a scene without setting any radiator temperature
- **THEN** the scene is saved and holds no radiator temperature

#### Scenario: R-4.3 Radiator without a temperature is left as it is
- **WHEN** the user applies a scene that holds no temperature for a radiator of its room
- **THEN** no temperature is sent to Home Assistant for that radiator

### Requirement: R-5 Create a custom scene
The user SHALL be able to create a custom scene: name it, set colour and brightness per lamp while the 3D model shows it.

#### Scenario: R-5.1 Custom scene saved with its name
- **WHEN** the user creates a custom scene named "Evening", sets its lamps and saves it
- **THEN** a scene named "Evening" is added to its room or zone

### Requirement: R-6 Save the current lights as a scene
The user SHALL be able to create a scene by saving the current lights of the room or zone. Only the lamps are saved; the user SHALL be able to add a radiator temperature in the editor before saving.

#### Scenario: R-6.1 Current colours and brightness become the scene
- **WHEN** the user chooses "save the current lights" in Room A and saves
- **THEN** the new scene holds each lamp's current colour and brightness in Room A

#### Scenario: R-6.2 Radiator temperatures are not saved
- **WHEN** the user chooses "save the current lights" in Room A and saves without changes
- **THEN** the new scene holds no radiator temperature

#### Scenario: R-6.3 A radiator temperature is added before saving
- **WHEN** the user chooses "save the current lights", sets a radiator temperature in the editor and saves
- **THEN** the new scene holds that radiator temperature

### Requirement: R-7 Create a scene from a ready-made gallery
The app SHALL offer a ready-made gallery of scenes to pick and adapt: a small set chosen by the designer, each a set of colours and brightness spread over the room's or zone's lamps, opened in the editor to adapt.

#### Scenario: R-7.1 A gallery scene is picked and adapted
- **WHEN** the user picks a scene from the gallery, changes a lamp's colour and saves
- **THEN** the new scene holds the changed colour for that lamp

#### Scenario: R-7.2 A picked gallery scene opens in the editor
- **WHEN** the user picks a scene from the gallery in Room A
- **THEN** the scene editor opens with its colours and brightness spread over Room A's lamps

### Requirement: R-8 Create a scene from the assistant
The user SHALL be able to create a scene from the assistant by describing it. The scene SHALL be saved at once, previewed in the 3D view, and listed in the chat with undo.

#### Scenario: R-8.1 A described scene is created
- **WHEN** the user asks the assistant to "make a scene that looks like a sunset" for Room A
- **THEN** a new scene for Room A is created from that description

#### Scenario: R-8.2 The described scene is saved at once
- **WHEN** the assistant creates a scene
- **THEN** the scene is saved without the user confirming it

#### Scenario: R-8.3 The described scene is previewed in the 3D view
- **WHEN** the assistant creates a scene
- **THEN** the 3D view shows the scene

#### Scenario: R-8.4 The described scene is listed in the chat with undo
- **WHEN** the assistant creates a scene
- **THEN** the chat lists that action with an undo button

### Requirement: R-9 Preview in the 3D model while editing
While editing, the 3D model SHALL preview the scene, without switching the real lamps.

#### Scenario: R-9.1 The model shows the edited colour
- **WHEN** the user changes a lamp's colour in the scene editor
- **THEN** the 3D model shows that lamp in the new colour

#### Scenario: R-9.2 The real lamp is not switched by the preview
- **WHEN** the user changes a lamp's colour in the scene editor
- **THEN** no command is sent to Home Assistant for that lamp

### Requirement: R-10 Try the scene on the real lamps
The scene editor SHALL have a separate button that tries the scene on the real lamps.

#### Scenario: R-10.1 Trying sends the scene to the real lamps
- **WHEN** the user taps the button that tries the scene on the real lamps
- **THEN** the scene's lamp colours and brightness are sent to Home Assistant

### Requirement: R-11 Apply a scene in the room panel
Each room's panel SHALL show a row of scene tiles, one per scene of that room; tapping a tile SHALL apply the scene.

#### Scenario: R-11.1 The room panel shows the room's scenes
- **WHEN** Room A has the scenes "Evening" and "Read" and the user opens Room A
- **THEN** the panel shows a scene tile for "Evening" and one for "Read"

#### Scenario: R-11.2 Tapping a tile applies the scene
- **WHEN** the user taps the "Evening" tile in Room A's panel
- **THEN** the "Evening" scene is applied

### Requirement: R-12 Apply whole-home and zone scenes at home level
At home level the app SHALL offer the whole-home and zone scenes to apply: the "Whole home" scenes first, then each zone's scenes grouped under the zone's name. Room scenes SHALL NOT be shown at home level.

#### Scenario: R-12.1 A whole-home scene is applied at home level
- **WHEN** the user applies a "Whole home" scene at home level
- **THEN** that scene is applied

#### Scenario: R-12.2 A zone scene is applied at home level
- **WHEN** the user applies a scene of Zone B at home level
- **THEN** that scene is applied

#### Scenario: R-12.3 Whole home first, then each zone under its name
- **WHEN** "Whole home" and Zone B have scenes and the user is at home level
- **THEN** the "Whole home" scenes are shown first, then Zone B's scenes grouped under "Zone B"

#### Scenario: R-12.4 Room scenes are not shown at home level
- **WHEN** Room A has a scene and the user is at home level
- **THEN** Room A's scene is not shown at home level

### Requirement: R-13 Applying sends the scene to Home Assistant at that moment
Applying a scene SHALL send the lamp colors, brightness and temperatures of the scene to Home Assistant at that moment.

#### Scenario: R-13.1 Lamp colours and brightness are sent
- **WHEN** the user applies a scene
- **THEN** each lamp's colour and brightness from the scene is sent to Home Assistant

#### Scenario: R-13.2 Radiator temperatures are sent
- **WHEN** the user applies a scene that holds a radiator temperature
- **THEN** that temperature is sent to Home Assistant for that radiator

### Requirement: R-14 Live feedback when a scene is applied
When a scene is applied, every change SHALL show at once in the model, then be confirmed by Home Assistant.

#### Scenario: R-14.1 The model shows the scene at once
- **WHEN** the user applies a scene
- **THEN** the 3D model shows the scene's lamp states before Home Assistant confirms them

### Requirement: R-15 A failed command reverts the model
When a command sent while applying a scene fails, the app SHALL revert the model and show a short message. When it fails for some devices only, the others SHALL be applied; only the failed device reverts in the model and the short message names it.

#### Scenario: R-15.1 Failure reverts the model
- **WHEN** Home Assistant rejects a command sent for a scene
- **THEN** the 3D model returns to the device's previous state

#### Scenario: R-15.2 Failure shows a short message
- **WHEN** Home Assistant rejects a command sent for a scene
- **THEN** a short message is shown

#### Scenario: R-15.3 The other devices are applied on a partial failure
- **WHEN** one lamp of a scene is unreachable while the scene is applied
- **THEN** the other lamps of the scene are applied and keep their new state in the model

#### Scenario: R-15.4 The message names the failed device
- **WHEN** one lamp of a scene is unreachable while the scene is applied
- **THEN** the short message names that lamp

### Requirement: R-16 No applying while not connected
While Home Assistant is unreachable, the scene controls SHALL be disabled until it reconnects.

#### Scenario: R-16.1 Scene tiles disabled without a connection
- **WHEN** Home Assistant is unreachable
- **THEN** the scene tiles cannot be tapped to apply a scene

#### Scenario: R-16.2 Scene tiles enabled again after reconnecting
- **WHEN** Home Assistant becomes reachable again
- **THEN** the scene tiles can be tapped to apply a scene again

### Requirement: R-17 Scenes managed inside Rooms and Zones
Each room or zone SHALL manage its own scenes inside Rooms and Zones; there SHALL be no separate Scenes entry in the menu.

#### Scenario: R-17.1 A room's scenes are listed in Rooms
- **WHEN** the user opens Room A in Menu > Rooms
- **THEN** the scenes of Room A are listed there

#### Scenario: R-17.2 A zone's scenes are listed in Zones
- **WHEN** the user opens Zone B in Menu > Zones
- **THEN** the scenes of Zone B are listed there

#### Scenario: R-17.3 No Scenes entry in the menu
- **WHEN** the user opens the menu
- **THEN** there is no Scenes entry

### Requirement: R-18 Edit a scene
The user SHALL be able to edit a scene of a room or zone in Rooms and Zones.

#### Scenario: R-18.1 An edited scene is saved
- **WHEN** the user changes a lamp's brightness in the "Evening" scene and saves
- **THEN** "Evening" holds the new brightness for that lamp

### Requirement: R-19 Rename a scene
The user SHALL be able to rename a scene of a room or zone in Rooms and Zones.

#### Scenario: R-19.1 A renamed scene shows its new name
- **WHEN** the user renames "Evening" to "Dinner"
- **THEN** the scene is listed and shown as a tile as "Dinner"

### Requirement: R-20 Delete a scene
The user SHALL be able to delete a scene of a room or zone in Rooms and Zones, after one confirmation naming the scene.

#### Scenario: R-20.1 A deleted scene is gone
- **WHEN** the user deletes the "Evening" scene of Room A
- **THEN** "Evening" is no longer listed in Rooms and no longer shown as a tile in Room A's panel

#### Scenario: R-20.2 Deleting asks to confirm
- **WHEN** the user deletes the "Evening" scene
- **THEN** one confirmation naming "Evening" is shown before the scene is deleted

### Requirement: R-21 Lamps that cannot show colour
For a lamp that cannot show colour (white only or dimmable only), a scene SHALL hold only what the lamp supports (brightness, and white temperature where the lamp has it); the editor SHALL hide the colour control for it.

#### Scenario: R-21.1 White-only lamp
- **WHEN** the scene editor shows a lamp that has white temperature but no colour
- **THEN** it offers brightness and white temperature and no colour control

#### Scenario: R-21.2 Dimmable-only lamp
- **WHEN** the scene editor shows a lamp that has only brightness
- **THEN** it offers brightness and no colour control

### Requirement: R-22 Scene name rules
A scene's name SHALL be required, at most 30 characters, and unique within its room or zone. An empty or duplicate name SHALL show an inline message and the scene SHALL NOT be saved.

#### Scenario: R-22.1 Empty name
- **WHEN** the user saves a scene without a name
- **THEN** an inline message is shown and the scene is not saved

#### Scenario: R-22.2 Name longer than 30 characters
- **WHEN** the user types a 31st character into a scene's name
- **THEN** the name stays at 30 characters

#### Scenario: R-22.3 Duplicate name in the same room
- **WHEN** Room A has a scene "Evening" and the user saves another scene "Evening" for Room A
- **THEN** an inline message is shown and the scene is not saved

#### Scenario: R-22.4 Same name in another room
- **WHEN** Room A has a scene "Evening" and the user saves a scene "Evening" for Room C
- **THEN** the scene is saved

### Requirement: R-23 Overall scene brightness
The scene editor SHALL have one overall brightness slider that scales all lamps of the scene.

#### Scenario: R-23.1 The overall slider scales every lamp
- **WHEN** the user lowers the overall brightness of a scene
- **THEN** the brightness of every lamp in the scene is lowered in proportion

### Requirement: R-24 Editing while not connected
While Home Assistant is unreachable, the user SHALL be able to create and edit scenes with the 3D preview; saving, "try on the real lamps" and "save the current lights" SHALL be disabled until it reconnects, saving with a short note why (OQ-19, decided).

#### Scenario: R-24.1 Editing works without a connection
- **WHEN** Home Assistant is unreachable and the user changes a lamp's colour in the scene editor
- **THEN** the 3D model shows the new colour

#### Scenario: R-24.2 Trying on the real lamps is disabled
- **WHEN** Home Assistant is unreachable
- **THEN** the button that tries the scene on the real lamps cannot be tapped

#### Scenario: R-24.3 Saving the current lights is disabled
- **WHEN** Home Assistant is unreachable
- **THEN** "save the current lights" cannot be chosen

#### Scenario: R-24.4 Saving is disabled with a note
- **WHEN** Home Assistant is unreachable and the user is in the scene editor
- **THEN** saving the scene is disabled and a short note says why

#### Scenario: R-24.5 Saving enabled after reconnecting
- **WHEN** Home Assistant becomes reachable again while the user is in the scene editor
- **THEN** the scene can be saved again

### Requirement: R-25 Leaving the editor without saving
When the user leaves the scene editor without saving, the app SHALL ask to confirm. After leaving, the model SHALL show the real states again and lamps changed by "try on the real lamps" SHALL go back to how they were before.

#### Scenario: R-25.1 Leaving asks to confirm
- **WHEN** the user leaves the scene editor with unsaved changes
- **THEN** the app asks to confirm

#### Scenario: R-25.2 The model shows the real states again
- **WHEN** the user confirms leaving the scene editor without saving
- **THEN** the 3D model shows the devices' real states

#### Scenario: R-25.3 Tried lamps go back
- **WHEN** the user tried the scene on the real lamps and then confirms leaving without saving
- **THEN** those lamps are sent back to the states they had before the try

### Requirement: R-26 Last applied scene shown as active
The tile of the last applied scene SHALL be highlighted until any device of the scene is changed.

#### Scenario: R-26.1 Applied scene is highlighted
- **WHEN** the user applies the "Evening" scene of Room A
- **THEN** the "Evening" tile is highlighted

#### Scenario: R-26.2 Highlight ends when a device changes
- **WHEN** "Evening" is highlighted and a lamp of the scene is changed
- **THEN** the "Evening" tile is no longer highlighted

### Requirement: R-27 Room or zone without scenes
When a room or zone has no scenes, its tile row SHALL show only an "Add scene" tile.

#### Scenario: R-27.1 Empty row shows only "Add scene"
- **WHEN** Room A has no scenes and the user opens Room A
- **THEN** the scene row shows only an "Add scene" tile

### Requirement: R-28 Scenes are created only in Rooms and Zones
Scenes SHALL be created only in Rooms and Zones; the panel's "Add scene" tile SHALL lead there.

#### Scenario: R-28.1 "Add scene" in a room panel leads to Rooms
- **WHEN** the user taps "Add scene" in Room A's panel
- **THEN** Room A opens in Menu > Rooms

#### Scenario: R-28.2 "Add scene" for a zone leads to Zones
- **WHEN** the user taps "Add scene" for Zone B at home level
- **THEN** Zone B opens in Menu > Zones

### Requirement: R-29 Scenes of a deleted zone
When a zone is deleted, its scenes SHALL be deleted with it, and the zone's delete confirmation SHALL say so.

#### Scenario: R-29.1 The confirmation mentions the scenes
- **WHEN** the user deletes Zone B, which has scenes
- **THEN** the delete confirmation says that Zone B's scenes are deleted too

#### Scenario: R-29.2 The scenes are deleted with the zone
- **WHEN** the user confirms deleting Zone B
- **THEN** Zone B's scenes are gone

### Requirement: R-30 A lamp that is no longer there
A lamp in a scene that was removed or is no longer linked SHALL be skipped when the scene is applied and dropped from the scene at the next save.

#### Scenario: R-30.1 Skipped when applying
- **WHEN** a scene holds a lamp that is no longer linked and the user applies the scene
- **THEN** no command is sent for that lamp and the other devices are applied

#### Scenario: R-30.2 Dropped at the next save
- **WHEN** the user edits and saves a scene that holds a lamp that is no longer linked
- **THEN** the saved scene no longer holds that lamp

### Requirement: R-31 Number and order of scenes
There SHALL be no limit on scenes per room or zone. Tiles SHALL be shown in the order the scenes were created, with no reordering in the first version.

#### Scenario: R-31.1 Many scenes can be saved
- **WHEN** Room A has 50 scenes and the user saves another one
- **THEN** the scene is saved

#### Scenario: R-31.2 Tiles in order of creation
- **WHEN** the user created "Evening" before "Read" in Room A
- **THEN** the "Evening" tile is shown before the "Read" tile

### Requirement: R-32 Apply a zone's scenes from inside the zone
Inside a zone in Menu > Zones, tapping one of its scenes SHALL apply it, as a room's scenes do in Menu > Rooms: "Inside zones, and rooms, i should also be able to see the scenes from this room/zone, so that i can enable them directly from there".

#### Scenario: R-32.1 Tapping a zone's scene applies it
- **WHEN** the user opens Zone B in Menu > Zones and taps its scene "Evening"
- **THEN** the "Evening" scene is applied

### Requirement: R-33 Users who are not administrators
A user who is not a Home Assistant administrator SHALL see and apply the shared scenes; creating, editing, renaming and deleting scenes SHALL be disabled with a short note why, as for renaming rooms (OQ-20, decided).

#### Scenario: R-33.1 A non-administrator applies a scene
- **WHEN** a user who is not an administrator taps a scene tile
- **THEN** the scene is applied

#### Scenario: R-33.2 Creating disabled with a note
- **WHEN** a user who is not an administrator opens a room's scenes in Menu > Rooms
- **THEN** adding a scene is disabled and a short note says why

#### Scenario: R-33.3 Editing, renaming and deleting disabled
- **WHEN** a user who is not an administrator opens a scene of a room or zone
- **THEN** editing, renaming and deleting it are disabled

### Requirement: R-34 Only scenes made in the app
The app SHALL show only the scenes made in the app, which belong to a room or zone; scenes made in Home Assistant itself SHALL NOT be shown (OQ-21, decided).

#### Scenario: R-34.1 A scene made in Home Assistant is not shown
- **WHEN** Home Assistant has a scene that was not made in the app
- **THEN** that scene is not shown in any room, zone or panel

### Requirement: R-35 The last saved change counts
When two phones change the same scene, the last one saved SHALL count (OQ-22, decided).

#### Scenario: R-35.1 Last save wins
- **WHEN** one phone saves a change to "Evening" and another phone then saves a different change to "Evening"
- **THEN** both phones show "Evening" as the second phone saved it

### Requirement: R-36 Changes from another phone show at once
A scene change made on another phone SHALL show at once while connected, as device states do; otherwise at the next connection (OQ-23, decided).

#### Scenario: R-36.1 Shown at once while connected
- **WHEN** a phone is connected and another phone saves a new scene
- **THEN** the first phone shows the new scene without being restarted

#### Scenario: R-36.2 Shown at the next connection
- **WHEN** a phone was not connected while another phone saved a new scene and then connects
- **THEN** the first phone shows the new scene

### Requirement: R-37 Scene tile
A scene tile SHALL show a swatch of the scene's lamp colours and its name, as in the lamp app's recording; the active tile (R-26) is marked so (OQ-25, decided).

#### Scenario: R-37.1 Swatch and name
- **WHEN** a scene tile is shown
- **THEN** it shows a swatch of the scene's lamp colours and the scene's name
