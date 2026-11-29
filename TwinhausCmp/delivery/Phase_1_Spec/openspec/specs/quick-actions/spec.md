# quick-actions Specification

## Purpose
Lets the user switch the lights, radiators, speakers and robot vacuum of the whole house,
or of one room, down with one tap, and switch them back to how they were, like a switch.

## Requirements

### Requirement: R-1 Whole-house actions
At home level the app SHALL offer whole-house actions, one tap each: all lights off, all radiators off, all speakers off, robot vacuum back to its dock.

#### Scenario: R-1.1 Four actions at home level
- **WHEN** the user is at home level
- **THEN** the four whole-house actions (lights, radiators, speakers, robot vacuum) are offered

#### Scenario: R-1.2 Whole house in scope
- **WHEN** the user taps a whole-house action
- **THEN** it acts on the devices of that kind in every room of the house

### Requirement: R-2 Room actions
In a room's panel the app SHALL offer room actions, one tap each: the same four as for the whole house, for this room only.

#### Scenario: R-2.1 Four actions in the room panel
- **WHEN** the user opens a room
- **THEN** the room's panel offers the four room actions (lights, radiators, speakers, robot vacuum)

#### Scenario: R-2.2 Only this room
- **WHEN** the user taps a room action in Room A
- **THEN** only devices of that kind in Room A are changed and devices in other rooms keep their state

### Requirement: R-3 Act at once
A quick action SHALL act at once ("Act at once, and just be able to turn them back on, like a switch"), without asking first.

#### Scenario: R-3.1 No confirmation
- **WHEN** the user taps a quick action
- **THEN** the commands are sent to Home Assistant without a confirmation step

### Requirement: R-4 Lights off
The lights action SHALL turn off every lamp in its scope.

#### Scenario: R-4.1 Lamps turned off
- **WHEN** the user taps the lights action while lamps in its scope are on
- **THEN** every lamp in its scope is turned off

### Requirement: R-5 Radiators off or lowest temperature
The radiators action SHALL use Home Assistant's off mode if the device has it, else its lowest temperature.

#### Scenario: R-5.1 Radiator with off mode
- **WHEN** the user taps the radiators action and a radiator in its scope has an off mode
- **THEN** that radiator is set to its off mode

#### Scenario: R-5.2 Radiator without off mode
- **WHEN** the user taps the radiators action and a radiator in its scope has no off mode
- **THEN** that radiator is set to its lowest temperature

### Requirement: R-6 Speakers pause
The speakers action SHALL pause the speakers in its scope ("all speakers off" pauses).

#### Scenario: R-6.1 Playing speaker paused
- **WHEN** the user taps the speakers action while a speaker in its scope is playing
- **THEN** that speaker is paused

### Requirement: R-7 Robot vacuum back to its dock
The robot vacuum action SHALL send the robot vacuum back to its dock.

#### Scenario: R-7.1 Vacuum sent to the dock
- **WHEN** the user taps the robot vacuum action
- **THEN** the robot vacuum is sent back to its dock

### Requirement: R-8 Worded after what happens
Quick action buttons SHALL be worded after what happens (for example "Pause all speakers").

#### Scenario: R-8.1 Speakers button says pause
- **WHEN** the whole-house speakers action is shown
- **THEN** its wording says the speakers are paused, for example "Pause all speakers", not "off"

#### Scenario: R-8.2 Radiators without off mode
- **WHEN** the radiators action is shown and no radiator in its scope has an off mode
- **THEN** its wording says the radiators go to their lowest temperature, not "off"

### Requirement: R-9 Works like a switch
After a quick action has acted, the app SHALL show it as switched, and tapping it again SHALL switch it back.

#### Scenario: R-9.1 Shown as switched
- **WHEN** a quick action has acted
- **THEN** the action is shown as switched

#### Scenario: R-9.2 Tap again switches back
- **WHEN** the user taps a quick action that is shown as switched
- **THEN** the action is switched back and is no longer shown as switched

### Requirement: R-10 State saved before acting
Before a quick action acts, the app SHALL save the state of every device in its scope, so that switching back can bring each device back as before.

#### Scenario: R-10.1 States saved first
- **WHEN** the user taps a quick action
- **THEN** the state of every device in its scope is saved before any command is sent

### Requirement: R-11 Switching back restores each device as before
Switching a quick action back SHALL bring back each device as before: only the devices that were on, each with its previous colour, brightness, temperature or playback.

#### Scenario: R-11.1 Lamp back with colour and brightness
- **WHEN** a lamp was on with a colour and brightness before the lights action and the user switches the action back
- **THEN** the lamp is turned on with that colour and brightness

#### Scenario: R-11.2 Device that was off stays off
- **WHEN** a lamp was off before the lights action and the user switches the action back
- **THEN** the lamp stays off

#### Scenario: R-11.3 Radiator back to its temperature
- **WHEN** a radiator was heating before the radiators action and the user switches the action back
- **THEN** the radiator gets back its previous temperature

#### Scenario: R-11.4 Speaker playback resumed
- **WHEN** a speaker was playing before the speakers action and the user switches the action back
- **THEN** the speaker plays again

#### Scenario: R-11.5 Paused speaker stays paused
- **WHEN** a speaker was not playing before the speakers action and the user switches the action back
- **THEN** the speaker is not started

### Requirement: R-12 Shown in the model at once
The 3D model SHALL show the new states of the affected devices at once (optimistic) and then the states confirmed by Home Assistant.

#### Scenario: R-12.1 Optimistic state in the model
- **WHEN** the user taps a quick action
- **THEN** the model shows the affected devices in their new state before Home Assistant confirms

#### Scenario: R-12.2 Confirmed state in the model
- **WHEN** Home Assistant reports the state of an affected device
- **THEN** the model shows that confirmed state

### Requirement: R-13 Failed command
When a command of a quick action fails, the app SHALL revert the model for that device and show a short message (as `ha-connection` R-13).

#### Scenario: R-13.1 Device reverted in the model
- **WHEN** a command of a quick action fails for one device
- **THEN** the model shows that device in its state before the command

#### Scenario: R-13.2 Short message
- **WHEN** a command of a quick action fails
- **THEN** a short message is shown

### Requirement: R-14 Disabled without a connection
While Home Assistant is not connected, quick actions SHALL be disabled, like every control (as `ha-connection` R-11).

#### Scenario: R-14.1 Disabled when the connection is lost
- **WHEN** the connection to Home Assistant is lost
- **THEN** the quick actions are disabled

#### Scenario: R-14.2 Enabled again after reconnect
- **WHEN** the app reconnects to Home Assistant
- **THEN** the quick actions are enabled again

### Requirement: R-15 Whole-house actions beside the model on a tablet
On a tablet at home level, the panel beside the model SHALL show the whole-house actions.

#### Scenario: R-15.1 Tablet home panel
- **WHEN** the app runs on a tablet at home level
- **THEN** the panel beside the model shows the whole-house actions

### Requirement: R-16 Robot vacuum switched back
Switching the robot vacuum action back SHALL start cleaning again if the vacuum was cleaning before; if it was docked or idle, nothing SHALL happen (OQ-1, decided).

#### Scenario: R-16.1 Was cleaning
- **WHEN** the vacuum was cleaning before the robot vacuum action and the user switches the action back
- **THEN** the vacuum starts cleaning again

#### Scenario: R-16.2 Was docked or idle
- **WHEN** the vacuum was docked or idle before the robot vacuum action and the user switches the action back
- **THEN** no command is sent to the vacuum

### Requirement: R-17 Robot vacuum action in a room
The room's robot vacuum action SHALL be shown only in a room where the robot vacuum is placed in the model or is cleaning at that moment (OQ-2, decided).

#### Scenario: R-17.1 Vacuum placed in the room
- **WHEN** the user opens Room A, where the robot vacuum is placed in the model
- **THEN** the robot vacuum action is shown in Room A's panel

#### Scenario: R-17.2 Vacuum cleaning the room
- **WHEN** the user opens Room B while the robot vacuum is cleaning it and is not placed there
- **THEN** the robot vacuum action is shown in Room B's panel

#### Scenario: R-17.3 Vacuum neither placed nor cleaning
- **WHEN** the user opens a room where the robot vacuum is neither placed nor cleaning
- **THEN** no robot vacuum action is shown in that room's panel

### Requirement: R-18 Hidden without devices of the kind
An action SHALL be hidden when its scope has no device of that kind (OQ-3, decided).

#### Scenario: R-18.1 No speaker in the room
- **WHEN** the user opens Room A, which has no speaker
- **THEN** no speakers action is shown in Room A's panel

### Requirement: R-19 Nothing on
When the user taps an action and nothing in its scope is on, the action SHALL be shown as switched anyway and switching back SHALL change nothing (OQ-4, decided).

#### Scenario: R-19.1 Shown as switched
- **WHEN** the user taps the lights action while every lamp in its scope is off
- **THEN** the action is shown as switched

#### Scenario: R-19.2 Switching back changes nothing
- **WHEN** the user switches back an action that found nothing on
- **THEN** no device is changed

### Requirement: R-20 Devices changed in between
Switching back SHALL leave a device that was changed after the action (in the app, by an automation or elsewhere) as it is now, and SHALL restore only the devices that are still in the state the action set (OQ-5, decided).

#### Scenario: R-20.1 Changed device left as it is
- **WHEN** a lamp turned off by the lights action was turned on again elsewhere and the user switches the action back
- **THEN** that lamp keeps its current state

#### Scenario: R-20.2 Unchanged device restored
- **WHEN** a lamp is still in the state the lights action set and the user switches the action back
- **THEN** that lamp is restored as before

### Requirement: R-21 How long an action stays switched
An action SHALL stay switched until the user switches it back or every device in its scope has been changed by other means, and SHALL stay switched across app restarts (OQ-6, decided).

#### Scenario: R-21.1 All devices changed elsewhere
- **WHEN** every device in a switched action's scope has been changed by other means
- **THEN** the action is no longer shown as switched

#### Scenario: R-21.2 Kept across a restart
- **WHEN** the app is restarted while an action is switched
- **THEN** the action is still shown as switched and can be switched back

### Requirement: R-22 Room and whole-house actions of the same kind
A room action and a whole-house action of the same kind SHALL each restore only the devices they changed themselves, from their own saved states; a device already off when the second one acted SHALL stay with the first (OQ-7, decided).

#### Scenario: R-22.1 Whole-house switched back after a room action
- **WHEN** the lights action of Room A, then the whole-house lights action were switched, and the user switches the whole-house action back
- **THEN** the lamps of Room A turned off by the room action stay off

#### Scenario: R-22.2 Room action switched back afterwards
- **WHEN** the user then switches the lights action of Room A back
- **THEN** the lamps of Room A it turned off are restored as before

### Requirement: R-23 Radiator wording
The radiators action SHALL be worded "All radiators off" when every radiator in its scope has an off mode, "All radiators to lowest" when none has, and "Turn radiators down" when mixed; room actions SHALL drop "All" (OQ-8, decided).

#### Scenario: R-23.1 All with off mode
- **WHEN** every radiator in the whole house has an off mode
- **THEN** the whole-house radiators action reads "All radiators off"

#### Scenario: R-23.2 None with off mode
- **WHEN** no radiator in the whole house has an off mode
- **THEN** the whole-house radiators action reads "All radiators to lowest"

#### Scenario: R-23.3 Mixed
- **WHEN** some radiators in the whole house have an off mode and some do not
- **THEN** the whole-house radiators action reads "Turn radiators down"

#### Scenario: R-23.4 Room wording without All
- **WHEN** every radiator in Room A has an off mode
- **THEN** Room A's radiators action reads "Radiators off"

### Requirement: R-24 Some commands fail
When some commands of an action fail, the action SHALL still be shown as switched, one short message SHALL say how many devices could not be changed, and switching back SHALL restore the devices that did change (OQ-9, decided).

#### Scenario: R-24.1 Still shown as switched
- **WHEN** some commands of an action fail and others succeed
- **THEN** the action is shown as switched

#### Scenario: R-24.2 One message with the count
- **WHEN** commands fail for 2 devices of one action
- **THEN** one short message says that 2 devices could not be changed

#### Scenario: R-24.3 Switching back restores the changed devices
- **WHEN** the user switches back an action in which some commands failed
- **THEN** only the devices that did change are restored

### Requirement: R-25 Devices not in the model yet
Whole-house actions SHALL cover every linked device of the kind, including devices "not in the model yet"; room actions SHALL cover only the devices of that room (OQ-10, decided).

#### Scenario: R-25.1 Whole house includes unplaced devices
- **WHEN** a lamp is "not in the model yet" and the user taps the whole-house lights action
- **THEN** that lamp is turned off too

#### Scenario: R-25.2 Room excludes unplaced devices
- **WHEN** a lamp is "not in the model yet" and the user taps a room's lights action
- **THEN** that lamp is not changed

### Requirement: R-26 No quick actions for zones
In the first version zones SHALL have no quick actions (scenes only); "Whole home" SHALL use the whole-house actions (OQ-11, decided).

#### Scenario: R-26.1 Zone without quick actions
- **WHEN** the user opens a zone
- **THEN** no quick actions are offered for it

### Requirement: R-27 Radiator mode restored
Switching back SHALL give a radiator its previous mode as well as its temperature, so a schedule that was running runs again (OQ-12, decided).

#### Scenario: R-27.1 Previous mode restored
- **WHEN** a radiator was in a mode before the radiators action and the user switches the action back
- **THEN** the radiator gets back that mode and its previous temperature
