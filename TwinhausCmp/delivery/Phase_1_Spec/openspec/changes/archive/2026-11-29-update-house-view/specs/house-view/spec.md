## MODIFIED Requirements

### Requirement: R-11 Panel placement
On a phone the room panel SHALL be a bottom sheet that can be pulled up. On a tablet the panel SHALL be beside the model at all levels; for a tablet in portrait the designer decides, using the adaptive layout rules. On a phone the home panel SHALL be the same bottom sheet that can be pulled up; where weather and whole-house actions appear in it is the designer's choice (OQ-25, decided).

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

## ADDED Requirements

### Requirement: R-15 Zones in the home panel
At home level the panel SHALL also display the zones: "when viewing the complete home, the control panel should also display zones". The built-in "Whole home" zone SHALL NOT be listed among them; the home panel is the whole home (OQ-22, decided).

#### Scenario: R-15.1 A created zone is shown at home level
- **WHEN** the user has created Zone B and is at home level
- **THEN** the home panel shows Zone B

#### Scenario: R-15.2 A new zone appears in the home panel
- **WHEN** the user creates Zone C and then goes back to home level
- **THEN** the home panel shows Zone C

#### Scenario: R-15.3 Whole home not listed as a zone
- **WHEN** the user is at home level
- **THEN** "Whole home" is not listed among the zones of the home panel

### Requirement: R-16 Rooms in the home panel
At home level the panel SHALL list the rooms of the home, as the lamp app's home lists its rooms (screen recording handed over 2026-11-29; the owner wants "something similar").

#### Scenario: R-16.1 Every room listed at home level
- **WHEN** the user is at home level
- **THEN** the home panel lists every room of the 3D house

### Requirement: R-17 Tap a room in the home panel
A tap on a room in the home panel SHALL open that room at room level, as a tap on the room in the 3D house does (R-2.1) (OQ-20, decided).

#### Scenario: R-17.1 Room opens from the home panel
- **WHEN** the user taps Room A in the home panel
- **THEN** Room A opens at room level

### Requirement: R-18 Tap a zone in the home panel
A tap on a zone in the home panel SHALL open the zone in the panel: its scenes as tiles to apply and its rooms' devices (zones R-7, R-12). Its rooms SHALL be highlighted in the 3D house and the camera SHALL stay at home level. Back or a tap on the empty space SHALL return to the home panel (OQ-21, decided).

#### Scenario: R-18.1 The zone's scenes in the panel
- **WHEN** the user taps Zone B in the home panel
- **THEN** the panel shows Zone B's scenes as tiles to apply

#### Scenario: R-18.2 The zone's devices in the panel
- **WHEN** the user taps Zone B in the home panel
- **THEN** the panel shows the devices of Zone B's rooms

#### Scenario: R-18.3 The zone's rooms highlighted
- **WHEN** the user taps Zone B in the home panel
- **THEN** the rooms of Zone B are highlighted in the 3D house

#### Scenario: R-18.4 The camera stays at home level
- **WHEN** the user taps Zone B in the home panel
- **THEN** the camera stays at home level and no room opens

#### Scenario: R-18.5 Back returns to the home panel
- **WHEN** Zone B is open in the panel and the user goes back
- **THEN** the home panel is shown again

#### Scenario: R-18.6 Empty space returns to the home panel
- **WHEN** Zone B is open in the panel and the user taps the empty space around the house
- **THEN** the home panel is shown again

### Requirement: R-19 What a room or zone entry shows
A room or zone entry in the home panel SHALL show its name, tinted with the colours of its lamps that are on. A room entry SHALL have one switch for all its lamps, the lights room action (quick-actions R-2). No brightness bar and no icons SHALL be shown in the first version (OQ-23, decided).

#### Scenario: R-19.1 Name shown
- **WHEN** the user is at home level
- **THEN** each room and zone entry in the home panel shows its name

#### Scenario: R-19.2 Tinted with the lamps that are on
- **WHEN** lamps of Room A are on
- **THEN** Room A's entry in the home panel is tinted with the colours of those lamps

#### Scenario: R-19.3 One switch for all lamps of a room
- **WHEN** the user taps the switch of Room A's entry in the home panel
- **THEN** it acts as the lights room action of Room A

#### Scenario: R-19.4 No brightness bar and no icon
- **WHEN** the user is at home level
- **THEN** no room or zone entry in the home panel shows a brightness bar or an icon

### Requirement: R-20 Order of the home panel
The home panel SHALL list the zones first, in the order they were created (zones R-1.4), then the rooms alphabetically (rooms R-14) (OQ-24, decided).

#### Scenario: R-20.1 Zones before rooms
- **WHEN** the user has created a zone and is at home level
- **THEN** the zones are listed before the rooms in the home panel

#### Scenario: R-20.2 Zones in order of creation
- **WHEN** the user created Zone B before Zone C
- **THEN** Zone B is listed before Zone C in the home panel

#### Scenario: R-20.3 Rooms alphabetically
- **WHEN** the user is at home level
- **THEN** the rooms in the home panel are listed alphabetically by name
