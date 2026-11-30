## MODIFIED Requirements

### Requirement: R-1 Weather at home level
When the whole house is shown the app SHALL show the weather text: temperature outside and the current conditions. The weather text SHALL be hidden when a room, a device or a zone is open: "It should be visible when watching the whole house. Disappear when watching a room or device or zone" (owner, 2026-11-30; where it sits: house-view R-21). The next 24 hours SHALL NOT be shown in the home bottom sheet; they open when the user taps the weather text on the home view (R-19): "I think this is too much for the hourly weather. Maybe the hourly weather should be displayed when clicking the weather text on the home view" (agreed 2026-11-29).

#### Scenario: R-1.1 Temperature outside shown
- **WHEN** the user is at home level and Home Assistant gives the weather
- **THEN** the temperature outside is shown

#### Scenario: R-1.2 Current conditions shown
- **WHEN** the user is at home level and Home Assistant gives the weather
- **THEN** the current conditions are shown

#### Scenario: R-1.3 Next 24 hours shown
- **WHEN** Home Assistant gives the weather for the next hours and the user taps the weather text on the home view
- **THEN** the weather of the next 24 hours is shown

#### Scenario: R-1.4 Next 24 hours not in the home bottom sheet
- **WHEN** the user is at home level on a phone and pulls the home bottom sheet up
- **THEN** the next 24 hours are not shown in the bottom sheet

#### Scenario: R-1.5 Hidden when a room is open
- **WHEN** Home Assistant gives the weather and the user opens a room
- **THEN** the weather text is not shown

#### Scenario: R-1.6 Hidden when a device is open
- **WHEN** Home Assistant gives the weather and the user opens a device
- **THEN** the weather text is not shown

#### Scenario: R-1.7 Hidden when a zone is open
- **WHEN** Home Assistant gives the weather and the user opens a zone
- **THEN** the weather text is not shown

### Requirement: R-19 Tap the weather text to see the next 24 hours
Tapping the weather text SHALL show the next 24 hours (each hour with its hour, condition and temperature, R-12) in the control panel: "When clicked it should appear the 24hrs in the control panel as it is now" (owner, 2026-11-30; first agreed 2026-11-29: "tapping the weather text on the home view opens it"). The weather text can be tapped only while the whole house is shown, since it is hidden otherwise (R-1).

#### Scenario: R-19.1 Tap opens the next 24 hours
- **WHEN** the whole house is shown and the user taps the weather text
- **THEN** the next 24 hours are shown

#### Scenario: R-19.2 Next 24 hours in the control panel
- **WHEN** the whole house is shown and the user taps the weather text
- **THEN** the next 24 hours are shown in the control panel
