# weather Specification

## Purpose
TBD - created by archiving change weather. Update Purpose after archive.

## Requirements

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

### Requirement: R-2 Weather from Home Assistant
The weather values SHALL come from Home Assistant: they are the weather service's value for the area, not a sensor at the house.

#### Scenario: R-2.1 New temperature from Home Assistant
- **WHEN** Home Assistant reports a new temperature outside
- **THEN** the weather at home level shows the new temperature

#### Scenario: R-2.2 New conditions from Home Assistant
- **WHEN** Home Assistant reports new current conditions
- **THEN** the weather at home level shows the new conditions

### Requirement: R-3 Text only, not in the 3D house
The weather SHALL be shown as text only and MUST NOT be shown in the 3D house: "It will just not be in the 3d house render". No grass, rain, snow, clouds or wind are drawn in the model.

#### Scenario: R-3.1 Rain not drawn in the model
- **WHEN** the current conditions are rainy
- **THEN** the 3D house shows no rain

#### Scenario: R-3.2 Snow not drawn in the model
- **WHEN** the current conditions are snowy
- **THEN** the 3D house shows no snow

#### Scenario: R-3.3 Clouds not drawn in the model
- **WHEN** the current conditions are cloudy
- **THEN** the 3D house shows no clouds

#### Scenario: R-3.4 Wind not drawn in the model
- **WHEN** the current conditions are windy
- **THEN** the 3D house shows nothing moved by wind

### Requirement: R-4 No manual weather controls
The app MUST NOT offer manual weather controls ("Manual weather controls: drop them").

#### Scenario: R-4.1 No control to set the weather
- **WHEN** the user is at home level
- **THEN** there is no control to set the weather or the sun by hand

### Requirement: R-5 Weather on a tablet as on the phone
On a tablet, the weather text SHALL sit at the top left of the screen over the house, as on the phone, and SHALL NOT be shown inside the control panel beside the model. The owner's words: "Weather: in tablet, the weather should also look like in phone. So at the top left of the screen, not inside the control panel."

#### Scenario: R-5.1 Tablet at home level
- **WHEN** the app runs on a tablet and the user is at home level
- **THEN** the weather text is shown at the top left of the screen over the house, not in the panel beside the model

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

### Requirement: R-9 More than one weather entity
When Home Assistant has more than one weather entity, the app SHALL use the first one Home Assistant lists; there is no choice in the first version.

#### Scenario: R-9.1 First weather entity used
- **WHEN** Home Assistant has two weather entities
- **THEN** the weather of the first one Home Assistant lists is shown

#### Scenario: R-9.2 No choice offered
- **WHEN** Home Assistant has two weather entities
- **THEN** the app offers no choice of weather entity

### Requirement: R-10 No weather in Home Assistant
When Home Assistant has no weather entity at all, the app SHALL show a short line "No weather in Home Assistant" in place of the weather.

#### Scenario: R-10.1 No weather entity
- **WHEN** Home Assistant has no weather entity and the user is at home level
- **THEN** "No weather in Home Assistant" is shown in place of the weather

### Requirement: R-11 Weather while not connected
While Home Assistant is not connected, the weather SHALL show the last known weather, greyed, like other states (ha-connection R-11).

#### Scenario: R-11.1 Last known weather greyed
- **WHEN** the connection to Home Assistant is lost and the user is at home level
- **THEN** the last known weather is shown, greyed

### Requirement: R-12 Each hour of the next 24 hours
Each hour of the next 24 hours SHALL show the hour, the condition and the temperature.

#### Scenario: R-12.1 Hour shown
- **WHEN** the next 24 hours are shown
- **THEN** each hour shows its hour

#### Scenario: R-12.2 Condition shown
- **WHEN** the next 24 hours are shown
- **THEN** each hour shows its condition

#### Scenario: R-12.3 Temperature shown
- **WHEN** the next 24 hours are shown
- **THEN** each hour shows its temperature

### Requirement: R-13 Wind speed
The weather SHALL show the current wind speed, in the wind speed unit chosen in Settings > Units.

#### Scenario: R-13.1 Wind speed shown
- **WHEN** Home Assistant gives a wind speed and the user is at home level
- **THEN** the current wind speed is shown

#### Scenario: R-13.2 Wind speed in the chosen unit
- **WHEN** the user has chosen mph in Settings > Units
- **THEN** the current wind speed is shown in mph

### Requirement: R-14 How a condition is shown
A condition SHALL be shown as an icon (drawn by the designer) plus a short English word such as "Rainy".

#### Scenario: R-14.1 Icon shown
- **WHEN** a condition is shown
- **THEN** an icon for the condition is shown

#### Scenario: R-14.2 Word shown
- **WHEN** the current condition is rainy
- **THEN** the word "Rainy" is shown with the icon

### Requirement: R-15 Before the first values
Before the first weather values arrive, the app SHALL show a placeholder in the designer's loading style, with no text.

#### Scenario: R-15.1 Placeholder without text
- **WHEN** the user is at home level and no weather values have arrived yet
- **THEN** a placeholder without text is shown in place of the weather

### Requirement: R-16 Home level only
The weather SHALL be shown at home level only, not at room or device level.

#### Scenario: R-16.1 Not at room level
- **WHEN** the user opens a room
- **THEN** the weather is not shown

#### Scenario: R-16.2 Not at device level
- **WHEN** the user opens a device
- **THEN** the weather is not shown

### Requirement: R-18 Refresh of the next 24 hours
The next 24 hours, opened from the weather text (R-19), SHALL be refreshed when the app comes to the foreground and at least once an hour while it is open.

#### Scenario: R-18.1 Refresh on foreground
- **WHEN** the app comes to the foreground
- **THEN** the next 24 hours are fetched again

#### Scenario: R-18.2 Hourly refresh while open
- **WHEN** the app has been open for an hour since the next 24 hours were last fetched
- **THEN** the next 24 hours are fetched again

### Requirement: R-19 Tap the weather text to see the next 24 hours
Tapping the weather text SHALL show the next 24 hours (each hour with its hour, condition and temperature, R-12) in the control panel: "When clicked it should appear the 24hrs in the control panel as it is now" (owner, 2026-11-30; first agreed 2026-11-29: "tapping the weather text on the home view opens it"). The weather text can be tapped only while the whole house is shown, since it is hidden otherwise (R-1).

#### Scenario: R-19.1 Tap opens the next 24 hours
- **WHEN** the whole house is shown and the user taps the weather text
- **THEN** the next 24 hours are shown

#### Scenario: R-19.2 Next 24 hours in the control panel
- **WHEN** the whole house is shown and the user taps the weather text
- **THEN** the next 24 hours are shown in the control panel
