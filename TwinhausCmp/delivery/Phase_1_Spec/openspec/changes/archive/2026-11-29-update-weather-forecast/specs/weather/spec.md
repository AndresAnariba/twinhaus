## REMOVED Requirements

### Requirement: R-17 Display only
**Reason**: The owner wants the hourly weather "displayed when clicking the weather text on the home view" (notes/owner-review-update.md, 2026-11-29, agreed); a tap on the weather text no longer does nothing.
**Migration**: Replaced by R-19 (tapping the weather text opens the next 24 hours). Nothing is built yet.

## MODIFIED Requirements

### Requirement: R-1 Weather at home level
At home level the app SHALL show the weather text: temperature outside and the current conditions. The next 24 hours SHALL NOT be shown in the home bottom sheet; they open when the user taps the weather text on the home view (R-19): "I think this is too much for the hourly weather. Maybe the hourly weather should be displayed when clicking the weather text on the home view" (agreed 2026-11-29).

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

### Requirement: R-6 Units from Settings
The weather SHALL show temperatures in the temperature unit and times in the time format chosen in Settings > Units, on the home view and in the next 24 hours opened from the weather text (R-19).

#### Scenario: R-6.1 Temperature in °F
- **WHEN** the user has chosen °F in Settings > Units
- **THEN** the temperature outside and the temperatures of the next 24 hours are shown in °F

#### Scenario: R-6.2 Temperature in °C
- **WHEN** the user has chosen °C in Settings > Units
- **THEN** the temperature outside and the temperatures of the next 24 hours are shown in °C

#### Scenario: R-6.3 Hours in 12-hour format
- **WHEN** the user has chosen 12-hour in Settings > Units and opens the next 24 hours from the weather text
- **THEN** the hours of the next 24 hours are shown in 12-hour format

#### Scenario: R-6.4 Hours in 24-hour format
- **WHEN** the user has chosen 24-hour in Settings > Units and opens the next 24 hours from the weather text
- **THEN** the hours of the next 24 hours are shown in 24-hour format

### Requirement: R-7 Fake weather in the mock build
The mock build SHALL use fake weather instead of a real weather service.

#### Scenario: R-7.1 Mock build shows fake weather
- **WHEN** the app is the mock build and the user is at home level
- **THEN** fake weather is shown on the home view: a temperature outside and current conditions

#### Scenario: R-7.2 Mock build shows a fake next 24 hours
- **WHEN** the app is the mock build and the user taps the weather text on the home view
- **THEN** a fake next 24 hours is shown

### Requirement: R-8 No hourly data
When the weather integration gives no hourly data, the app SHALL show the temperature and conditions only, with a short line "Hourly forecast not available" where the next 24 hours open from the weather text (R-19).

#### Scenario: R-8.1 Current weather still shown
- **WHEN** the weather integration gives no hourly data and the user is at home level
- **THEN** the temperature outside and the current conditions are shown

#### Scenario: R-8.2 Hourly forecast not available
- **WHEN** the weather integration gives no hourly data and the user taps the weather text on the home view
- **THEN** "Hourly forecast not available" is shown in place of the next 24 hours

### Requirement: R-18 Refresh of the next 24 hours
The next 24 hours, opened from the weather text (R-19), SHALL be refreshed when the app comes to the foreground and at least once an hour while it is open.

#### Scenario: R-18.1 Refresh on foreground
- **WHEN** the app comes to the foreground
- **THEN** the next 24 hours are fetched again

#### Scenario: R-18.2 Hourly refresh while open
- **WHEN** the app has been open for an hour since the next 24 hours were last fetched
- **THEN** the next 24 hours are fetched again

## ADDED Requirements

### Requirement: R-19 Tap the weather text to see the next 24 hours
Tapping the weather text on the home view SHALL open the next 24 hours (each hour with its hour, condition and temperature, R-12): "Maybe the hourly weather should be displayed when clicking the weather text on the home view" (agreed 2026-11-29: "tapping the weather text on the home view opens it").

#### Scenario: R-19.1 Tap opens the next 24 hours
- **WHEN** the user is at home level and taps the weather text on the home view
- **THEN** the next 24 hours are shown
