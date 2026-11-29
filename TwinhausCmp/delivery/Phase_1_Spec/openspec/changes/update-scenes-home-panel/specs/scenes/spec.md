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

## ADDED Requirements

### Requirement: R-32 Apply a zone's scenes from inside the zone
Inside a zone in Menu > Zones, tapping one of its scenes SHALL apply it, as a room's scenes do in Menu > Rooms: "Inside zones, and rooms, i should also be able to see the scenes from this room/zone, so that i can enable them directly from there".

#### Scenario: R-32.1 Tapping a zone's scene applies it
- **WHEN** the user opens Zone B in Menu > Zones and taps its scene "Evening"
- **THEN** the "Evening" scene is applied
