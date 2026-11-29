# automations Specification

## Purpose
Lets the user create and manage automations in the app (heating and lighting schedules,
presence simulation, a timer, cleaning schedules, a holiday pause and blank "when... then..."
automations) that the app publishes to Home Assistant and Home Assistant runs.

## Requirements

### Requirement: R-1 Automations page
Menu > Automations SHALL be "where we manage automations": it SHALL list every automation made in the app, including heating schedules, the holiday pause, presence simulation and cleaning schedules.

#### Scenario: R-1.1 Open the Automations page
- **WHEN** the user opens Menu > Automations
- **THEN** every automation made in the app is listed

#### Scenario: R-1.2 No automations yet
- **WHEN** the user opens Menu > Automations and no automation has been made
- **THEN** the page offers to create an automation

#### Scenario: R-1.3 Cleaning schedule made on the Vacuum page
- **WHEN** the user has created a cleaning schedule on the Vacuum page
- **THEN** that cleaning schedule is listed in Menu > Automations

### Requirement: R-2 Create from a template or blank
Creating an automation SHALL offer the templates heating schedule, lighting schedule, presence simulation, timer and cleaning schedule, "filled in with rooms and times", plus a blank "when... then..." for anything else.

#### Scenario: R-2.1 Create offers the templates and blank
- **WHEN** the user starts creating an automation
- **THEN** heating schedule, lighting schedule, presence simulation, timer, cleaning schedule and a blank "when... then..." are offered

#### Scenario: R-2.2 A template asks for rooms and times
- **WHEN** the user picks a template
- **THEN** the user fills it in with rooms and times

#### Scenario: R-2.3 Blank automation
- **WHEN** the user picks the blank "when... then..."
- **THEN** the user sets what starts it ("when") and what it does ("then")

#### Scenario: R-2.4 Zones as well as rooms
- **WHEN** the user fills in a template
- **THEN** any zone, including "Whole home", can be picked where rooms can be picked

### Requirement: R-3 Published to Home Assistant
The app SHALL own the definition of each automation and keep it; Home Assistant SHALL run it. The app SHALL publish it to Home Assistant as an automation.

#### Scenario: R-3.1 Saving publishes the automation
- **WHEN** the user saves a new automation and Home Assistant is reachable
- **THEN** the automation is published to Home Assistant as an automation

#### Scenario: R-3.2 Runs without the phone (manual)
- **WHEN** a published automation is due and the phone is off or away
- **THEN** Home Assistant runs the automation

#### Scenario: R-3.3 The app keeps its own copy
- **WHEN** the app is closed and opened again
- **THEN** the definition of every saved automation is still in the app

### Requirement: R-4 One automation for several devices
An automation SHALL be written once and usable for several devices, for example one heating schedule for several radiators.

#### Scenario: R-4.1 One automation, several devices
- **WHEN** the user sets one automation for several devices
- **THEN** the automation acts on each of those devices

### Requirement: R-5 Heating schedule as a line in a chart
A heating schedule SHALL be shown as "a line in a chart where the y axis is the temperature, and the x axis the 24hrs of the day". The user SHALL be able to "change the line so that i can change the temperature at certain hours", set it, and "add that to some selected days".

#### Scenario: R-5.1 The chart
- **WHEN** the user opens a heating schedule
- **THEN** a line is shown in a chart with the temperature on the y axis and the 24 hours of the day on the x axis

#### Scenario: R-5.2 Changing the line changes the temperature at those hours
- **WHEN** the user changes the line at certain hours and saves
- **THEN** the radiators of the schedule are set to the new temperature at those hours

#### Scenario: R-5.3 A line for selected days
- **WHEN** the user sets a line and adds it to selected days
- **THEN** the line applies on those days only

#### Scenario: R-5.4 Weekend differs from the week
- **WHEN** the user adds one line to Monday to Friday and a different line to Saturday and Sunday
- **THEN** the radiators follow the first line on weekdays and the second line at the weekend

#### Scenario: R-5.5 Temperatures in the chosen unit
- **WHEN** the user has chosen °F in Settings > Units and opens a heating schedule
- **THEN** the chart shows and sets temperatures in °F

#### Scenario: R-5.6 Hours in the chosen time format
- **WHEN** the user has chosen 12-hour in Settings > Units and opens a heating schedule
- **THEN** the hours of the chart are shown in 12-hour format

#### Scenario: R-5.7 Half-hour steps
- **WHEN** the user changes the line
- **THEN** the line changes in 30-minute steps on the x axis

#### Scenario: R-5.8 Temperature steps
- **WHEN** the user changes the temperature of the line
- **THEN** the temperature changes in the same steps as the radiator controls

### Requirement: R-6 Heating schedules and radiators
Each radiator SHALL have one heating schedule that covers all 7 days. One schedule SHALL be usable by many radiators, and different radiators SHALL be able to have different schedules.

#### Scenario: R-6.1 A schedule covers all 7 days
- **WHEN** a radiator has a heating schedule
- **THEN** the schedule sets its temperature on all 7 days of the week

#### Scenario: R-6.2 One schedule per radiator
- **WHEN** the user looks at a radiator's heating schedule
- **THEN** that radiator has exactly one heating schedule

#### Scenario: R-6.3 Many radiators share one schedule
- **WHEN** the user adds several radiators to one heating schedule
- **THEN** each of those radiators follows that schedule

#### Scenario: R-6.4 Different radiators, different schedules
- **WHEN** the radiator of Room A has one schedule and the radiator of Room B another
- **THEN** each radiator follows its own schedule

#### Scenario: R-6.5 A new schedule
- **WHEN** the user creates a heating schedule
- **THEN** it starts with one line for all 7 days

#### Scenario: R-6.6 Radiator without a schedule
- **WHEN** a radiator is in no heating schedule
- **THEN** it keeps its manual temperature

#### Scenario: R-6.7 Radiator moved to another schedule
- **WHEN** the user adds a radiator that already has a schedule to another schedule
- **THEN** the app says so and the radiator moves to the new schedule

### Requirement: R-7 Holiday pause switch
Menu > Automations SHALL offer the holiday "Pause schedule": a holiday switch with a return date after today and one holiday temperature for all radiators, set with the switch; the temperature offered by default SHALL be 16 °C.

#### Scenario: R-7.1 Switching holiday on asks for a return date
- **WHEN** the user switches the holiday switch on
- **THEN** the user sets a return date

#### Scenario: R-7.2 Holiday temperature offered
- **WHEN** the user switches the holiday switch on
- **THEN** a holiday temperature of 16 °C is offered and the user can change it

#### Scenario: R-7.3 Return date must be after today
- **WHEN** the user picks a return date that is today or earlier
- **THEN** "Pick a date after today" is shown and the holiday switch stays off

#### Scenario: R-7.4 Holiday temperature within what the radiators accept
- **WHEN** the user sets a holiday temperature
- **THEN** only temperatures the radiators accept can be set, in the same steps as the radiator controls

### Requirement: R-8 Holiday pause behaviour
While the holiday switch is on, the heating schedules SHALL pause (other automations keep running) and all radiators SHALL stay at the holiday temperature; the heating schedules SHALL resume at the start of the return date, or at once when the user switches the holiday switch off earlier.

#### Scenario: R-8.1 Schedules pause
- **WHEN** the holiday switch is on and a heating schedule would change a radiator's temperature
- **THEN** the radiator's temperature is not changed by the schedule

#### Scenario: R-8.2 Radiators stay at the holiday temperature
- **WHEN** the holiday switch is switched on with a holiday temperature
- **THEN** every radiator is set to that holiday temperature

#### Scenario: R-8.3 Schedules resume at the return date
- **WHEN** the return date starts
- **THEN** the heating schedules run again

#### Scenario: R-8.4 Other automations keep running
- **WHEN** the holiday switch is on
- **THEN** lighting schedules, cleaning schedules and presence simulation keep running

#### Scenario: R-8.5 Switched off before the return date
- **WHEN** the user switches the holiday switch off before the return date
- **THEN** the heating schedules run again at once

### Requirement: R-9 Presence simulation
Presence simulation SHALL use the lights while nobody is home: the lamps of the picked rooms go on and off at random times, only when it is dark; only one runs at a time. The user SHALL start it (before leaving) and stop it (when back, or with an end date).

#### Scenario: R-9.1 Start presence simulation
- **WHEN** the user starts presence simulation
- **THEN** the presence simulation runs with the lights

#### Scenario: R-9.2 Stop presence simulation
- **WHEN** the user stops a running presence simulation
- **THEN** the presence simulation no longer switches the lights

#### Scenario: R-9.3 End date reached
- **WHEN** a running presence simulation has an end date and the end date is reached
- **THEN** the presence simulation stops

#### Scenario: R-9.4 Not started by itself
- **WHEN** the user has not started presence simulation
- **THEN** the presence simulation does not run

#### Scenario: R-9.5 Only the picked rooms
- **WHEN** presence simulation runs for Room A
- **THEN** only the lamps of Room A are switched by it

#### Scenario: R-9.6 Only when it is dark
- **WHEN** presence simulation runs and it is not dark
- **THEN** it does not switch any lamp on

#### Scenario: R-9.7 Random times (manual)
- **WHEN** presence simulation runs on two evenings
- **THEN** the lamps go on and off at different, random times

#### Scenario: R-9.8 Lamps not selected
- **WHEN** presence simulation runs and a lamp is not in a picked room
- **THEN** that lamp stays as it is

#### Scenario: R-9.9 Lamps it switched on go off on stop
- **WHEN** presence simulation stops while lamps it switched on are on
- **THEN** those lamps go off

#### Scenario: R-9.10 One at a time
- **WHEN** a presence simulation is running
- **THEN** no second presence simulation can be started

### Requirement: R-10 Lighting schedule
The lighting schedule template SHALL switch lights by schedule: rooms or zones, days, a time to switch on and a time to switch off.

#### Scenario: R-10.1 Lights follow the schedule
- **WHEN** a lighting schedule for Room A is saved and its time is reached
- **THEN** the lights of Room A are switched as the schedule says

#### Scenario: R-10.2 Switched on at the on time
- **WHEN** a lighting schedule for Room A reaches its on time on one of its days
- **THEN** the lights of Room A are switched on

#### Scenario: R-10.3 Switched off at the off time
- **WHEN** a lighting schedule for Room A reaches its off time on one of its days
- **THEN** the lights of Room A are switched off

#### Scenario: R-10.4 Not on other days
- **WHEN** the on time of a lighting schedule is reached on a day it is not set for
- **THEN** the lights are not switched

### Requirement: R-11 Timer
The timer template SHALL be a one-off "off in N minutes" for chosen lamps, speakers or radiators, removed after it has run.

#### Scenario: R-11.1 Timer saved
- **WHEN** the user fills in the timer template and saves
- **THEN** the timer is listed in Menu > Automations and published to Home Assistant

#### Scenario: R-11.2 Off after N minutes
- **WHEN** a timer "off in N minutes" for chosen lamps, speakers or radiators is saved and N minutes pass
- **THEN** those devices are switched off

#### Scenario: R-11.3 Removed after it has run
- **WHEN** a timer has run
- **THEN** it is no longer listed in Menu > Automations

### Requirement: R-12 Cleaning schedule
The cleaning schedule SHALL let the user pick rooms, days and a time. It SHALL be created with the "cleaning schedule" template in Automations or from the Vacuum page, and it is the same schedule in both places.

#### Scenario: R-12.1 The robot cleans on schedule
- **WHEN** a cleaning schedule for Room A on Monday at the chosen time is saved and that time is reached on a Monday
- **THEN** the robot vacuum cleans Room A

#### Scenario: R-12.2 Created from the template
- **WHEN** the user creates a cleaning schedule with the "cleaning schedule" template in Automations
- **THEN** the user picks rooms, days and a time

#### Scenario: R-12.3 Changed on the Vacuum page
- **WHEN** the user changes a cleaning schedule on the Vacuum page
- **THEN** the change shows in Menu > Automations

#### Scenario: R-12.4 Changed in Automations
- **WHEN** the user changes a cleaning schedule in Menu > Automations
- **THEN** the change shows on the Vacuum page

### Requirement: R-13 Change and delete
Menu > Automations SHALL let the user change and delete the automations made in the app.

#### Scenario: R-13.1 Change an automation
- **WHEN** the user changes an automation and saves while Home Assistant is reachable
- **THEN** the changed automation is published to Home Assistant

#### Scenario: R-13.2 Delete an automation
- **WHEN** the user confirms deleting an automation
- **THEN** it is no longer listed in Menu > Automations

#### Scenario: R-13.3 Delete asks first
- **WHEN** the user chooses to delete an automation
- **THEN** "Delete <name>?" is shown with Delete and Cancel

#### Scenario: R-13.4 Cancel keeps it
- **WHEN** the user taps Cancel on "Delete <name>?"
- **THEN** the automation stays

#### Scenario: R-13.5 Removed in Home Assistant too
- **WHEN** the user taps Delete on "Delete <name>?"
- **THEN** the automation is removed in the app and in Home Assistant

### Requirement: R-14 Publishing fails
When publishing an automation to Home Assistant fails, the app SHALL show "Couldn't save the automation in Home Assistant", and the previous version SHALL stay in the app and in Home Assistant.

#### Scenario: R-14.1 Home Assistant rejects the automation
- **WHEN** the user saves an automation and Home Assistant rejects it
- **THEN** a short message is shown

#### Scenario: R-14.2 The message
- **WHEN** publishing an automation fails
- **THEN** "Couldn't save the automation in Home Assistant" is shown

#### Scenario: R-14.3 Previous version stays
- **WHEN** publishing a changed automation fails
- **THEN** the previous version stays in the app and in Home Assistant

### Requirement: R-15 Not connected
While Home Assistant is not reachable, Menu > Automations SHALL show the "not connected" banner and the automations kept in the app, view only: creating, changing, deleting and the switches are disabled until it reconnects, like device controls.

#### Scenario: R-15.1 Automations while not connected
- **WHEN** the user opens Menu > Automations while Home Assistant is not reachable
- **THEN** the "not connected" banner is shown and the automations kept in the app are listed

#### Scenario: R-15.2 Editing disabled
- **WHEN** Home Assistant is not reachable
- **THEN** creating, changing and deleting automations is disabled

#### Scenario: R-15.3 Switches disabled
- **WHEN** Home Assistant is not reachable
- **THEN** the holiday switch, presence simulation start and stop, and the automation switches are disabled

#### Scenario: R-15.4 Enabled again on reconnect
- **WHEN** Home Assistant becomes reachable again
- **THEN** creating, changing, deleting and the switches are enabled again

### Requirement: R-16 Blank "when... then..."
A blank automation SHALL start ("when") at a time on chosen days, at sunrise or sunset, or when a device changes state, and SHALL do ("then") any device action the app offers or apply a scene.

#### Scenario: R-16.1 When at a time on chosen days
- **WHEN** a blank automation is set to a time on chosen days and that time is reached on one of them
- **THEN** its "then" runs

#### Scenario: R-16.2 When at sunrise or sunset
- **WHEN** a blank automation is set to sunset and the sun sets
- **THEN** its "then" runs

#### Scenario: R-16.3 When a device changes state
- **WHEN** a blank automation is set to a lamp switching on and the lamp switches on
- **THEN** its "then" runs

#### Scenario: R-16.4 Then a device action
- **WHEN** a blank automation with a device action as "then" runs
- **THEN** the device action is carried out

#### Scenario: R-16.5 Then apply a scene
- **WHEN** a blank automation with a scene as "then" runs
- **THEN** the scene is applied

### Requirement: R-17 Automation switch
Each automation in the list SHALL have a switch to switch it off without deleting it, and on again.

#### Scenario: R-17.1 Switched off
- **WHEN** the user has switched an automation off and it is due
- **THEN** it does not run

#### Scenario: R-17.2 Switched on again
- **WHEN** the user has switched the automation on again and it is due
- **THEN** it runs

### Requirement: R-18 Changed in Home Assistant
When an automation from the app is changed or deleted in Home Assistant's own editor, the app's copy SHALL win: the app SHALL mark it "changed in Home Assistant" and offer to publish its version again.

#### Scenario: R-18.1 Changed in Home Assistant
- **WHEN** an automation from the app was changed in Home Assistant's own editor
- **THEN** the app marks it "changed in Home Assistant"

#### Scenario: R-18.2 Deleted in Home Assistant
- **WHEN** an automation from the app was deleted in Home Assistant's own editor
- **THEN** the app marks it "changed in Home Assistant"

#### Scenario: R-18.3 Publish again
- **WHEN** the user chooses to publish an automation marked "changed in Home Assistant" again
- **THEN** the app's version is published to Home Assistant

### Requirement: R-19 Automation name
Each automation SHALL have a name: required, defaulting to the template and its rooms ("Heating schedule: Room A"), and editable.

#### Scenario: R-19.1 Default name
- **WHEN** the user fills in the heating schedule template for Room A
- **THEN** the name "Heating schedule: Room A" is offered

#### Scenario: R-19.2 Change the name
- **WHEN** the user changes the name of an automation and saves
- **THEN** the automation is listed with the new name

#### Scenario: R-19.3 Name is required
- **WHEN** the user tries to save an automation with an empty name
- **THEN** the automation is not saved

### Requirement: R-20 Device no longer linked
When a device of an automation is no longer linked, the automation SHALL stay, show the device as "not linked" and skip it.

#### Scenario: R-20.1 Shown as not linked
- **WHEN** a device of an automation is no longer linked
- **THEN** the automation stays and shows the device as "not linked"

#### Scenario: R-20.2 Skipped
- **WHEN** an automation with a device that is no longer linked runs
- **THEN** it acts on its other devices and skips that device
