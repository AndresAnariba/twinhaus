## REMOVED Requirements

### Requirement: R-13 Zones kept on the phone
**Reason**: The owner wants created data "synced through all devices from this house", kept in Home Assistant ("If it is doable through home assistant let's do it like that", notes/shared-storage-update.md, 2026-11-29). Its scenario R-13.2 ("Not in Home Assistant") no longer holds.
**Migration**: Replaced by R-16 (zones kept in Home Assistant). Nothing is built yet, so no stored zones move.

## MODIFIED Requirements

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

## ADDED Requirements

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
