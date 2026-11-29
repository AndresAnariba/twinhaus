## MODIFIED Requirements

### Requirement: R-11 Panel placement
On a phone the room panel SHALL be a bottom sheet that can be pulled up. On a tablet the panel SHALL be beside the model at all levels; for a tablet in portrait the designer decides, using the adaptive layout rules. On a phone the home panel SHALL be the same bottom sheet that can be pulled up; where whole-house actions appear in it is the designer's choice (OQ-25, decided). The home bottom sheet SHALL keep the rooms and zones and SHALL NOT have a weather page: the hourly weather is "displayed when clicking the weather text on the home view" (R-21, weather R-19; agreed 2026-11-29).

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

## ADDED Requirements

### Requirement: R-21 Weather text on the home view is tappable
At home level the weather text on the home view SHALL be tappable; a tap opens the next 24 hours (weather R-19): "Maybe the hourly weather should be displayed when clicking the weather text on the home view" (agreed 2026-11-29).

#### Scenario: R-21.1 Tap the weather text
- **WHEN** the app is at home level and the user taps the weather text on the home view
- **THEN** the next 24 hours of the weather are shown
