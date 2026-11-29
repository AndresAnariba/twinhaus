## RENAMED Requirements

- FROM: `### Requirement: R-1 Scenes are stored in the app`
- TO: `### Requirement: R-1 Scenes are kept in Home Assistant`

## MODIFIED Requirements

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

## ADDED Requirements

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
