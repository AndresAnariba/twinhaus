## RENAMED Requirements

- FROM: `### Requirement: R-3 Link table kept per phone`
- TO: `### Requirement: R-3 Links kept in Home Assistant`

## MODIFIED Requirements

### Requirement: R-3 Links kept in Home Assistant
The links "model device -> Home Assistant entity" SHALL be kept in Home Assistant, so that every phone connected to the same Home Assistant shares them: "All created scenes, automations, linking, etc. Should be synced through all devices from this house"; "If it is doable through home assistant let's do it like that".

#### Scenario: R-3.1 A confirmed link is kept on the phone
- **WHEN** the user confirms a link and the app is restarted
- **THEN** the link is still there

#### Scenario: R-3.3 A second phone has the links of the first
- **WHEN** the app on a second phone connects to the same Home Assistant after links were confirmed on the first phone
- **THEN** the second phone has those links without linking again

#### Scenario: R-3.4 A link changed on one phone is changed on another phone
- **WHEN** the user relinks or unlinks a device on one phone
- **THEN** another phone connected to the same Home Assistant shows the device with the changed link

## ADDED Requirements

### Requirement: R-23 Placed markers are shared
A placed marker SHALL be kept in Home Assistant, so that every phone connected to the same Home Assistant shows it at the same spot (notes/shared-storage-update.md: "placed markers ... so markers are shared too").

#### Scenario: R-23.1 A marker placed on one phone is on another phone
- **WHEN** the user places a marker on one phone
- **THEN** another phone connected to the same Home Assistant shows the marker at the same spot

#### Scenario: R-23.2 A marker moved on one phone moves on another phone
- **WHEN** the user moves a placed marker on one phone
- **THEN** another phone connected to the same Home Assistant shows the marker at its new spot

#### Scenario: R-23.3 A marker removed on one phone is gone on another phone
- **WHEN** the user removes a placed marker on one phone
- **THEN** another phone connected to the same Home Assistant no longer shows the marker
