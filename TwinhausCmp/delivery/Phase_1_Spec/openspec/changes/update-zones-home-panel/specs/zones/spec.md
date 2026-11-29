## RENAMED Requirements

- FROM: `### Requirement: R-13 Zones kept on the phone`
- TO: `### Requirement: R-13 Zones kept in Home Assistant`

## MODIFIED Requirements

### Requirement: R-13 Zones kept in Home Assistant
Zones SHALL be kept in Home Assistant, so that every phone connected to the same Home Assistant shares them: created data "Should be synced through all devices from this house"; "If it is doable through home assistant let's do it like that". The built-in "Whole home" zone stays built in (R-5).

#### Scenario: R-13.1 Kept after restart
- **WHEN** the user has created a zone and restarts the app
- **THEN** the zone is still listed in Menu > Zones

#### Scenario: R-13.3 A zone created on one phone is on another phone
- **WHEN** the user creates a zone on one phone
- **THEN** the zone is listed in Menu > Zones on another phone connected to the same Home Assistant

#### Scenario: R-13.4 A zone changed on one phone is changed on another phone
- **WHEN** the user renames a zone or changes its rooms on one phone
- **THEN** another phone connected to the same Home Assistant shows the zone as changed

#### Scenario: R-13.5 A zone deleted on one phone is gone on another phone
- **WHEN** the user deletes a zone on one phone
- **THEN** the zone is no longer listed on another phone connected to the same Home Assistant
