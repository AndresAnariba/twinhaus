# vacuum Specification

## Purpose
Menu > Vacuum: the robot vacuum's controls (clean selected rooms, mode, suction, water level),
start, stop and dock, and cleaning schedules (pick rooms, days and a time) run by Home Assistant.

## Requirements

### Requirement: R-1 Vacuum page in the menu
The menu SHALL have a Vacuum entry that opens the Vacuum page.

#### Scenario: R-1.1 Open the Vacuum page
- **WHEN** the user picks Vacuum in the menu
- **THEN** the Vacuum page opens

### Requirement: R-2 Clean selected rooms
The Vacuum page SHALL show the 3D house and let the user clean selected rooms, picked by tapping them there. Selected rooms SHALL be highlighted; tapping a selected room again SHALL deselect it.

#### Scenario: R-2.1 Tap a room to select it
- **WHEN** the user taps a room in the 3D house on the Vacuum page
- **THEN** that room is selected for cleaning

#### Scenario: R-2.2 Start cleans only the selected rooms
- **WHEN** rooms are selected and the user taps Start
- **THEN** the app sends Home Assistant a command to clean only the selected rooms

#### Scenario: R-2.3 The page shows the 3D house
- **WHEN** the Vacuum page opens
- **THEN** the 3D house is shown on the page

#### Scenario: R-2.4 Selected rooms highlighted
- **WHEN** the user selects a room
- **THEN** that room is highlighted in the 3D house

#### Scenario: R-2.5 Tap a selected room to deselect it
- **WHEN** the user taps a room that is selected
- **THEN** that room is no longer selected and no longer highlighted

### Requirement: R-3 Vacuum/mop mode
The Vacuum page SHALL let the user choose the vacuum/mop mode, only where the vacuum offers it, offering exactly the modes the vacuum reports, with their names.

#### Scenario: R-3.1 Choose a mode
- **WHEN** the vacuum offers a mode and the user chooses mop
- **THEN** the app sends the chosen mode to Home Assistant

#### Scenario: R-3.2 Mode not offered
- **WHEN** the vacuum does not offer a mode
- **THEN** no mode control is shown

#### Scenario: R-3.3 Modes as the vacuum reports them
- **WHEN** the vacuum reports the modes vacuum, mop and both
- **THEN** exactly those three modes are offered, with those names

### Requirement: R-4 Suction level
The Vacuum page SHALL let the user set the suction level, only where the vacuum offers it, offering exactly the levels the vacuum reports, with their names.

#### Scenario: R-4.1 Set the suction level
- **WHEN** the vacuum offers suction levels and the user picks one
- **THEN** the app sends the chosen suction level to Home Assistant

#### Scenario: R-4.2 Suction level not offered
- **WHEN** the vacuum does not offer suction levels
- **THEN** no suction control is shown

#### Scenario: R-4.3 Suction levels as the vacuum reports them
- **WHEN** the vacuum reports suction levels from silent to turbo
- **THEN** exactly those levels are offered, with their names

### Requirement: R-5 Water level
The Vacuum page SHALL let the user set the water level, only where the vacuum offers it and only when the mode includes mopping, offering exactly the levels the vacuum reports, with their names.

#### Scenario: R-5.1 Set the water level
- **WHEN** the vacuum offers water levels, the mode includes mopping and the user picks a level
- **THEN** the app sends the chosen water level to Home Assistant

#### Scenario: R-5.2 Water level not offered
- **WHEN** the vacuum does not offer water levels
- **THEN** no water level control is shown

#### Scenario: R-5.3 Water levels as the vacuum reports them
- **WHEN** the vacuum reports water levels from low to high
- **THEN** exactly those levels are offered, with their names

#### Scenario: R-5.4 Hidden without mopping
- **WHEN** the vacuum offers water levels and the mode does not include mopping
- **THEN** no water level control is shown

#### Scenario: R-5.5 Shown with mopping
- **WHEN** the vacuum offers water levels and the user chooses a mode that includes mopping
- **THEN** the water level control is shown

### Requirement: R-6 Start
The Vacuum page SHALL have a Start control that starts the robot vacuum; with no room selected the robot SHALL clean the whole home.

#### Scenario: R-6.1 Start the vacuum
- **WHEN** the user taps Start
- **THEN** the app sends Home Assistant a command to start cleaning

#### Scenario: R-6.2 Start with no room selected
- **WHEN** no room is selected and the user taps Start
- **THEN** the app sends Home Assistant a command to clean the whole home

### Requirement: R-7 Stop
The Vacuum page SHALL have a Stop control that stops the robot vacuum where it is. There SHALL be no separate pause control.

#### Scenario: R-7.1 Stop the vacuum
- **WHEN** the robot vacuum is cleaning and the user taps Stop
- **THEN** the app sends Home Assistant a command to stop cleaning

#### Scenario: R-7.2 Stop does not send it home
- **WHEN** the user taps Stop
- **THEN** the app sends no command to return the robot vacuum to its dock

#### Scenario: R-7.3 No pause control
- **WHEN** the Vacuum page is shown
- **THEN** no pause control is shown

### Requirement: R-8 Dock
The Vacuum page SHALL have a Dock control that sends the robot vacuum back to its dock.

#### Scenario: R-8.1 Send the vacuum to its dock
- **WHEN** the user taps Dock
- **THEN** the app sends Home Assistant a command to return the robot vacuum to its dock

### Requirement: R-9 Change shown at once, then confirmed
Every change SHALL show at once, then be confirmed by Home Assistant.

#### Scenario: R-9.1 Shown at once
- **WHEN** the user taps Start
- **THEN** the robot vacuum is shown as cleaning before Home Assistant answers

#### Scenario: R-9.2 Confirmed by Home Assistant
- **WHEN** Home Assistant reports the robot vacuum's new state
- **THEN** the page shows the state Home Assistant reported

### Requirement: R-10 Failed command
A failed command SHALL revert the shown state and show a short message.

#### Scenario: R-10.1 Failed command reverts
- **WHEN** Home Assistant rejects a Start, Stop or Dock command
- **THEN** the page shows the robot vacuum's state from before the command

#### Scenario: R-10.2 Failed command shows a short message
- **WHEN** Home Assistant rejects a command from the Vacuum page
- **THEN** a short message says the command failed

### Requirement: R-11 Not connected
While Home Assistant cannot be reached the Vacuum page SHALL show the last known state, greyed, with controls disabled until it reconnects, including creating cleaning schedules.

#### Scenario: R-11.1 Last known state greyed
- **WHEN** the connection to Home Assistant is lost
- **THEN** the Vacuum page shows the robot vacuum's last known state, greyed

#### Scenario: R-11.2 Controls disabled
- **WHEN** the connection to Home Assistant is lost
- **THEN** Start, Stop, Dock, room selection, mode, suction and water level are disabled

#### Scenario: R-11.3 Controls enabled after reconnect
- **WHEN** the connection to Home Assistant comes back
- **THEN** the controls on the Vacuum page are enabled again

#### Scenario: R-11.4 No new cleaning schedule while not connected
- **WHEN** the connection to Home Assistant is lost
- **THEN** creating a cleaning schedule is disabled

### Requirement: R-12 Create a cleaning schedule
The Vacuum page SHALL let the user create a cleaning schedule: pick rooms, days and a time, nothing else. A schedule without days SHALL NOT be saved; a schedule without rooms SHALL clean the whole home. The robot SHALL use its current settings.

#### Scenario: R-12.1 Save a cleaning schedule
- **WHEN** the user picks rooms, days and a time and saves the cleaning schedule
- **THEN** the cleaning schedule is saved in the app with those rooms, days and time

#### Scenario: R-12.2 Only rooms, days and a time
- **WHEN** the user creates a cleaning schedule
- **THEN** the app asks for rooms, days and a time, and not for mode, suction or water level

#### Scenario: R-12.3 No days cannot be saved
- **WHEN** the user tries to save a cleaning schedule with no day picked
- **THEN** the cleaning schedule is not saved

#### Scenario: R-12.4 No rooms means the whole home
- **WHEN** the user saves a cleaning schedule with no room picked
- **THEN** the cleaning schedule cleans the whole home

### Requirement: R-13 Cleaning schedule run by Home Assistant
A cleaning schedule SHALL be defined in the app and run by Home Assistant; the app SHALL publish it to Home Assistant as an automation. If publishing fails the schedule SHALL NOT be saved and a short message SHALL say it couldn't be saved in Home Assistant.

#### Scenario: R-13.1 Published to Home Assistant
- **WHEN** the user saves a cleaning schedule
- **THEN** the app publishes it to Home Assistant as an automation

#### Scenario: R-13.2 Runs at the scheduled time (manual)
- **WHEN** one of the schedule's days comes and its time is reached
- **THEN** Home Assistant starts the robot vacuum cleaning the schedule's rooms

#### Scenario: R-13.3 Publish failed, not saved
- **WHEN** publishing a cleaning schedule to Home Assistant fails
- **THEN** the cleaning schedule is not saved in the app

#### Scenario: R-13.4 Publish failed, short message
- **WHEN** publishing a cleaning schedule to Home Assistant fails
- **THEN** a short message says it couldn't be saved in Home Assistant

### Requirement: R-14 Cleaning schedule listed in Automations
A cleaning schedule created from the Vacuum page SHALL also be listed in Automations.

#### Scenario: R-14.1 Listed in Automations
- **WHEN** the user saves a cleaning schedule on the Vacuum page and opens Automations
- **THEN** the cleaning schedule is listed there

### Requirement: R-15 Several robot vacuums
With more than one robot vacuum, the Vacuum page SHALL show one vacuum at a time with a switcher at the top, the first linked one by default.

#### Scenario: R-15.1 First linked vacuum by default
- **WHEN** two robot vacuums are linked and the user opens the Vacuum page
- **THEN** the first linked robot vacuum is shown

#### Scenario: R-15.2 Switch to another vacuum
- **WHEN** the user picks the other robot vacuum in the switcher
- **THEN** the page shows that robot vacuum and its controls

#### Scenario: R-15.3 No switcher with one vacuum
- **WHEN** only one robot vacuum is linked
- **THEN** no switcher is shown

### Requirement: R-16 No robot vacuum linked
With no robot vacuum linked, the Vacuum page SHALL show a short note that no robot vacuum is linked, with a way to Settings > Devices and model.

#### Scenario: R-16.1 Note shown
- **WHEN** no robot vacuum is linked and the user opens the Vacuum page
- **THEN** a short note says that no robot vacuum is linked

#### Scenario: R-16.2 Way to Devices and model
- **WHEN** the note is shown and the user follows its link
- **THEN** Settings > Devices and model opens

### Requirement: R-17 Room cleaning not supported
When the vacuum's integration cannot clean selected rooms, the Vacuum page SHALL hide room selection with a short note, and Start SHALL clean the whole home.

#### Scenario: R-17.1 Room selection hidden with a note
- **WHEN** the integration cannot clean selected rooms
- **THEN** room selection is hidden and a short note says why

#### Scenario: R-17.2 Start cleans the whole home
- **WHEN** the integration cannot clean selected rooms and the user taps Start
- **THEN** the app sends Home Assistant a command to clean the whole home

### Requirement: R-18 Vacuum status
The Vacuum page SHALL show what the robot is doing and its battery, plus the cleaned area and time when the vacuum reports them.

#### Scenario: R-18.1 What the robot is doing
- **WHEN** the Vacuum page is shown
- **THEN** it shows what the robot vacuum is doing

#### Scenario: R-18.2 Battery
- **WHEN** the vacuum reports its battery level
- **THEN** the page shows the battery level

#### Scenario: R-18.3 Cleaned area and time
- **WHEN** the vacuum reports the cleaned area and cleaning time
- **THEN** the page shows the cleaned area and the cleaning time

#### Scenario: R-18.4 Not reported, not shown
- **WHEN** the vacuum does not report cleaned area or cleaning time
- **THEN** the page does not show them

### Requirement: R-19 Choices kept
The room selection, mode, suction and water level SHALL be kept after leaving the Vacuum page, until the user changes them.

#### Scenario: R-19.1 Room selection kept
- **WHEN** the user selects rooms, leaves the Vacuum page and opens it again
- **THEN** the same rooms are selected

#### Scenario: R-19.2 Mode, suction and water level kept
- **WHEN** the user sets mode, suction and water level, leaves the Vacuum page and opens it again
- **THEN** the same mode, suction and water level are shown

### Requirement: R-20 Manage cleaning schedules
The Vacuum page SHALL list all cleaning schedules, including those made from the Automations template, each with edit, delete (asks first) and an on/off switch.

#### Scenario: R-20.1 All cleaning schedules listed
- **WHEN** one cleaning schedule was made on the Vacuum page and one with the Automations template
- **THEN** the Vacuum page lists both

#### Scenario: R-20.2 Edit a cleaning schedule
- **WHEN** the user edits a cleaning schedule's rooms, days or time and saves
- **THEN** the changed schedule is saved and published to Home Assistant

#### Scenario: R-20.3 Delete asks first
- **WHEN** the user deletes a cleaning schedule
- **THEN** the app asks for confirmation before deleting

#### Scenario: R-20.4 Delete confirmed
- **WHEN** the user confirms deleting a cleaning schedule
- **THEN** the schedule is removed from the app and from Home Assistant

#### Scenario: R-20.5 Delete cancelled
- **WHEN** the user cancels deleting a cleaning schedule
- **THEN** the schedule is kept

#### Scenario: R-20.6 Switch a schedule off
- **WHEN** the user switches a cleaning schedule off
- **THEN** Home Assistant no longer runs it until it is switched on again

#### Scenario: R-20.7 Switch a schedule on
- **WHEN** the user switches a cleaning schedule that is off back on
- **THEN** Home Assistant runs it again on its days and time
