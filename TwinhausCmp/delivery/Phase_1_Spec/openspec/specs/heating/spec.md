# heating Specification

## Purpose
TBD - created by archiving change heating. Update Purpose after archive.

## Requirements

### Requirement: R-1 Heating entry in the menu
The menu SHALL contain a "Heating" entry that opens the Heating page. Its place in the menu list is not stated and is left to the designer.

#### Scenario: R-1.1 Heating entry opens the Heating page
- **WHEN** the user opens the menu and taps "Heating"
- **THEN** the Heating page opens

#### Scenario: R-1.2 Heating entry reachable at every level
- **WHEN** the user opens the menu at home, room or device level
- **THEN** the "Heating" entry is offered

### Requirement: R-2 All radiators with measured and target temperature
The Heating page SHALL show "all radiators with measured and target temperature", in a device list grouped by room, like the radiator app.

#### Scenario: R-2.1 Every radiator is listed
- **WHEN** the user opens the Heating page
- **THEN** every radiator is listed

#### Scenario: R-2.2 Radiators grouped by room
- **WHEN** the Heating page lists radiators of more than one room
- **THEN** the radiators are grouped by their room

#### Scenario: R-2.3 Measured temperature shown
- **WHEN** a radiator is listed
- **THEN** its measured temperature is shown

#### Scenario: R-2.4 Target temperature shown
- **WHEN** a radiator is listed
- **THEN** its target temperature is shown

#### Scenario: R-2.5 List follows the confirmed state
- **WHEN** Home Assistant reports a new measured or target temperature for a radiator
- **THEN** the Heating page shows the new value

### Requirement: R-3 A dial per room
The Heating page SHALL offer, per room, a large round dial for the target temperature, with the measured temperature below it and the active mode above it (a weekly schedule profile or "manually"), like the radiator app.

#### Scenario: R-3.1 Opening a room shows its dial
- **WHEN** the user picks a room on the Heating page
- **THEN** that room's dial for the target temperature is shown

#### Scenario: R-3.2 Dial shows the target temperature
- **WHEN** a room's dial is shown
- **THEN** the dial shows the room's target temperature

#### Scenario: R-3.3 Measured temperature below the dial
- **WHEN** a room's dial is shown
- **THEN** the measured temperature is shown below the dial

#### Scenario: R-3.4 Schedule shown as the active mode
- **WHEN** a room's dial is shown and the room's radiator follows a heating schedule
- **THEN** the name of that schedule is shown above the dial as the active mode

#### Scenario: R-3.5 "manually" shown as the active mode
- **WHEN** a room's dial is shown and the room's radiator follows no heating schedule
- **THEN** "manually" is shown above the dial as the active mode

### Requirement: R-4 Setting the target temperature
Turning a room's dial SHALL set the target temperature in Home Assistant. The change MUST show at once (optimistic) and then be confirmed by the Home Assistant state.

#### Scenario: R-4.1 Dial sends the new target temperature
- **WHEN** the user sets a new target temperature with a room's dial
- **THEN** the new target temperature is sent to Home Assistant

#### Scenario: R-4.2 New target shown at once
- **WHEN** the user sets a new target temperature with a room's dial
- **THEN** the new target temperature is shown at once, before Home Assistant confirms it

#### Scenario: R-4.3 Confirmed by Home Assistant
- **WHEN** Home Assistant reports the radiator's new target temperature
- **THEN** the shown target temperature is the one Home Assistant reports

#### Scenario: R-4.4 Failed command reverts
- **WHEN** Home Assistant rejects or fails the new target temperature
- **THEN** the previous target temperature is shown again and a short message is shown

### Requirement: R-5 Boost per room
Each room's dial SHALL have a "Boost" button in its centre. Tapping it MUST start the radiator's boost in Home Assistant. "Boost" MUST be hidden where unsupported.

#### Scenario: R-5.1 Boost button in the centre of the dial
- **WHEN** a room's dial is shown
- **THEN** a "Boost" button is shown in the centre of the dial

#### Scenario: R-5.2 Tapping Boost starts the boost
- **WHEN** the user taps "Boost" on a room's dial
- **THEN** the boost is started for that room's radiator in Home Assistant

#### Scenario: R-5.3 Failed boost reverts
- **WHEN** Home Assistant rejects or fails the boost
- **THEN** the dial shows the state from before the tap again and a short message is shown

#### Scenario: R-5.4 Boost hidden where unsupported
- **WHEN** a room's radiators have no boost in Home Assistant
- **THEN** no "Boost" button is shown on that room's dial

### Requirement: R-6 Temperatures in the chosen unit
The Heating page SHALL show and set every temperature in the temperature unit chosen in Settings (°C or °F).

#### Scenario: R-6.1 Shown in °F
- **WHEN** the user has chosen °F in Settings and opens the Heating page
- **THEN** measured and target temperatures are shown in °F

#### Scenario: R-6.2 Set in °F
- **WHEN** the user has chosen °F in Settings and sets a target temperature with a dial
- **THEN** the dial sets the temperature in °F

### Requirement: R-7 Not connected
When Home Assistant cannot be reached, the Heating page SHALL show the last known states, greyed, with a "not connected" banner, and its controls MUST be disabled until it reconnects.

#### Scenario: R-7.1 Last known states, greyed
- **WHEN** Home Assistant cannot be reached and the user opens the Heating page
- **THEN** the last known measured and target temperatures are shown, greyed

#### Scenario: R-7.2 "not connected" banner
- **WHEN** Home Assistant cannot be reached and the Heating page is shown
- **THEN** a "not connected" banner is shown

#### Scenario: R-7.3 Dial and Boost disabled
- **WHEN** Home Assistant cannot be reached and a room's dial is shown
- **THEN** the dial and the "Boost" button cannot be used

#### Scenario: R-7.4 Controls enabled again after reconnecting
- **WHEN** Home Assistant can be reached again
- **THEN** the dial and the "Boost" button can be used again and the current states are shown

### Requirement: R-8 Several radiators in a room act together
In a room with more than one radiator, the room's dial and "Boost" SHALL act on all of the room's radiators together; the dial MUST show their common target, and the list MUST still show each radiator's own measured temperature.

#### Scenario: R-8.1 Dial sets every radiator of the room
- **WHEN** the user sets a new target temperature on the dial of a room with several radiators
- **THEN** the new target temperature is sent to every radiator of that room

#### Scenario: R-8.2 Boost acts on every radiator of the room
- **WHEN** the user taps "Boost" on the dial of a room with several radiators
- **THEN** the boost is started for every radiator of that room

#### Scenario: R-8.3 Dial shows the common target
- **WHEN** the dial of a room with several radiators is shown
- **THEN** the dial shows the radiators' common target temperature

#### Scenario: R-8.4 List shows each radiator's measured temperature
- **WHEN** the Heating page lists a room with several radiators
- **THEN** each radiator's own measured temperature is shown

### Requirement: R-9 How a boost ends
A boost SHALL end as the radiator's own boost ends; the app MUST NOT set a duration. While it runs, the dial MUST show "Boost" as active, and tapping "Boost" again MUST stop it.

#### Scenario: R-9.1 Boost shown as active
- **WHEN** a boost runs for a room's radiators
- **THEN** the room's dial shows "Boost" as active

#### Scenario: R-9.2 Tapping Boost again stops it
- **WHEN** a boost runs and the user taps "Boost" again
- **THEN** the boost is stopped in Home Assistant

#### Scenario: R-9.3 Boost ends on the radiator's own timer
- **WHEN** Home Assistant reports that the radiator's boost has ended
- **THEN** the dial no longer shows "Boost" as active

### Requirement: R-10 Dial range and step
The dial's range and step SHALL be the minimum, maximum and step that Home Assistant reports for the radiator.

#### Scenario: R-10.1 Range from Home Assistant
- **WHEN** the user turns a room's dial
- **THEN** the target temperature stays between the minimum and maximum that Home Assistant reports for the radiator

#### Scenario: R-10.2 Step from Home Assistant
- **WHEN** the user turns a room's dial
- **THEN** the target temperature changes by the step that Home Assistant reports for the radiator

### Requirement: R-11 Manual change while a schedule is active
A target temperature set with the dial while a heating schedule is active SHALL hold until the schedule's next change, and the active mode MUST show "manually" until then.

#### Scenario: R-11.1 Manual change holds until the next schedule change
- **WHEN** the user sets a target temperature with the dial while the room's radiator follows a heating schedule
- **THEN** that target temperature holds until the schedule's next change

#### Scenario: R-11.2 Mode shows "manually" until the next schedule change
- **WHEN** the user has set a target temperature with the dial while a heating schedule is active
- **THEN** the active mode shows "manually" until the schedule's next change

#### Scenario: R-11.3 Schedule takes over at its next change
- **WHEN** the schedule's next change is reached after a manual change
- **THEN** the schedule's temperature applies and the active mode shows the schedule's name

### Requirement: R-12 No radiators
When no radiator is linked, the Heating page SHALL show a short empty message with a way to "Devices and model" in Settings.

#### Scenario: R-12.1 Empty message
- **WHEN** no radiator is linked and the user opens the Heating page
- **THEN** a short empty message is shown

#### Scenario: R-12.2 Way to Devices and model
- **WHEN** the empty message is shown and the user follows its way to "Devices and model"
- **THEN** the "Devices and model" page in Settings opens

### Requirement: R-13 Unreachable radiator
A radiator that Home Assistant reports as unavailable SHALL show "Unreachable", and its dial and "Boost" MUST be disabled.

#### Scenario: R-13.1 "Unreachable" shown
- **WHEN** Home Assistant reports a radiator as unavailable
- **THEN** the Heating page shows "Unreachable" for that radiator

#### Scenario: R-13.2 Controls disabled
- **WHEN** Home Assistant reports a room's radiator as unavailable and the room's dial is shown
- **THEN** the dial and the "Boost" button cannot be used for that radiator

### Requirement: R-14 Radiators not in the model yet
Radiators "not in the model yet" SHALL be listed on the Heating page in their room, marked "not in the model yet".

#### Scenario: R-14.1 Listed and marked
- **WHEN** Home Assistant has a radiator that is not in the model yet
- **THEN** the Heating page lists it in its room, marked "not in the model yet"

### Requirement: R-15 Heating mark
The Heating page SHALL show a small "heating" mark on a radiator when Home Assistant reports that it is heating.

#### Scenario: R-15.1 Mark shown while heating
- **WHEN** Home Assistant reports that a radiator is heating
- **THEN** a small "heating" mark is shown on that radiator

#### Scenario: R-15.2 No mark when not heating
- **WHEN** Home Assistant reports that a radiator is not heating
- **THEN** no "heating" mark is shown on that radiator

### Requirement: R-16 Active mode during the holiday pause
While the holiday "Pause schedule" is on, the active mode above the dial SHALL show "Holiday until <return date>".

#### Scenario: R-16.1 Holiday shown as the active mode
- **WHEN** the holiday "Pause schedule" is on and a room's dial is shown
- **THEN** the active mode shows "Holiday until <return date>" with the holiday's return date

### Requirement: R-17 The 3D model stays where it is
The Heating page SHALL NOT move the 3D model.

#### Scenario: R-17.1 Opening a room does not move the model
- **WHEN** the user picks a room on the Heating page
- **THEN** the 3D model's camera does not move
