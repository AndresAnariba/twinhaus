## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: R-20 Order of the home panel
**Reason**: The owner changed the order on 2026-11-30: rooms first, zones at the bottom. Replaced by the ADDED R-20 below (same id).
**Migration**: None; nothing is built yet.

## ADDED Requirements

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
